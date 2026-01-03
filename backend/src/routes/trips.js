/**
 * Trips Routes
 * Complete CRUD operations for trip management
 */
const express = require('express');
const router = express.Router();
const { body, query, param, validationResult } = require('express-validator');

const db = require('../config/database');
const { authenticate } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// ===================
// VALIDATION RULES
// ===================

const tripValidation = [
    body('name')
        .trim()
        .isLength({ min: 2, max: 200 })
        .withMessage('Trip name must be 2-200 characters'),
    body('start_date')
        .optional()
        .isISO8601()
        .withMessage('Invalid start date'),
    body('end_date')
        .optional()
        .isISO8601()
        .withMessage('Invalid end date'),
    body('total_budget')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Budget must be a positive number'),
    body('traveler_count')
        .optional()
        .isInt({ min: 1, max: 50 })
        .withMessage('Traveler count must be 1-50')
];

// ===================
// ROUTES
// ===================

/**
 * GET /api/trips
 * Get all trips for the authenticated user
 */
router.get('/', async (req, res, next) => {
    try {
        const { status, sort = 'created_at', order = 'DESC', page = 1, limit = 10 } = req.query;
        const offset = (page - 1) * limit;

        let whereClause = 'WHERE t.user_id = ?';
        const params = [req.user.userId];

        if (status) {
            whereClause += ' AND t.status = ?';
            params.push(status);
        }

        // Allowed sort columns
        const allowedSorts = ['created_at', 'start_date', 'name', 'status'];
        const sortColumn = allowedSorts.includes(sort) ? sort : 'created_at';
        const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

        const trips = await db.query(
            `SELECT 
                t.id, t.name, t.description, t.start_date, t.end_date,
                t.total_budget, t.currency_code, t.is_public, t.cover_image_url,
                t.status, t.traveler_count, t.created_at, t.updated_at,
                DATEDIFF(t.end_date, t.start_date) + 1 AS duration_days,
                COUNT(DISTINCT ts.id) AS stop_count,
                (SELECT name FROM cities c JOIN trip_stops ts2 ON c.id = ts2.city_id 
                 WHERE ts2.trip_id = t.id ORDER BY ts2.order_index LIMIT 1) AS first_destination
             FROM trips t
             LEFT JOIN trip_stops ts ON t.id = ts.trip_id
             ${whereClause}
             GROUP BY t.id
             ORDER BY t.${sortColumn} ${sortOrder}
             LIMIT ? OFFSET ?`,
            [...params, parseInt(limit), parseInt(offset)]
        );

        // Get total count
        const countResult = await db.findOne(
            `SELECT COUNT(*) as total FROM trips t ${whereClause}`,
            params.slice(0, status ? 2 : 1)
        );

        res.json({
            success: true,
            data: {
                trips,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: countResult.total,
                    totalPages: Math.ceil(countResult.total / limit)
                }
            }
        });

    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/trips
 * Create a new trip
 */
router.post('/', tripValidation, async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const {
            name, description, start_date, end_date,
            total_budget, currency_code, is_public, traveler_count
        } = req.body;

        const tripId = await db.insert(
            `INSERT INTO trips 
             (user_id, name, description, start_date, end_date, total_budget, 
              currency_code, is_public, traveler_count, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft')`,
            [
                req.user.userId,
                name,
                description || null,
                start_date || null,
                end_date || null,
                total_budget || 0,
                currency_code || 'USD',
                is_public || false,
                traveler_count || 1
            ]
        );

        // Create default budget categories
        const categories = ['transport', 'accommodation', 'food', 'activities', 'shopping', 'misc'];
        for (const category of categories) {
            await db.insert(
                'INSERT INTO budgets (trip_id, category, currency_code) VALUES (?, ?, ?)',
                [tripId, category, currency_code || 'USD']
            );
        }

        const trip = await db.findOne('SELECT * FROM trips WHERE id = ?', [tripId]);

        res.status(201).json({
            success: true,
            message: 'Trip created successfully',
            data: trip
        });

    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/trips/:id
 * Get a single trip with full details
 */
router.get('/:id', async (req, res, next) => {
    try {
        const tripId = req.params.id;

        // Get trip
        const trip = await db.findOne(
            `SELECT t.*, u.full_name as owner_name
             FROM trips t
             JOIN users u ON t.user_id = u.id
             WHERE t.id = ? AND (t.user_id = ? OR t.is_public = TRUE)`,
            [tripId, req.user.userId]
        );

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: 'Trip not found'
            });
        }

        // Get trip stops with cities
        const stops = await db.query(
            `SELECT ts.*, c.name as city_name, c.image_url as city_image,
                    co.name as country_name, co.code as country_code
             FROM trip_stops ts
             JOIN cities c ON ts.city_id = c.id
             JOIN countries co ON c.country_id = co.id
             WHERE ts.trip_id = ?
             ORDER BY ts.order_index`,
            [tripId]
        );

        // Get activities for each stop
        for (const stop of stops) {
            stop.activities = await db.query(
                `SELECT ta.*, a.name as activity_name, a.image_url as activity_image,
                        a.duration_minutes as default_duration, ac.name as category_name
                 FROM trip_activities ta
                 LEFT JOIN activities a ON ta.activity_id = a.id
                 LEFT JOIN activity_categories ac ON a.category_id = ac.id
                 WHERE ta.trip_stop_id = ?
                 ORDER BY ta.scheduled_date, ta.scheduled_time, ta.order_index`,
                [stop.id]
            );
        }

        // Get budgets
        const budgets = await db.query(
            'SELECT * FROM budgets WHERE trip_id = ?',
            [tripId]
        );

        // Get shared users
        const sharedWith = await db.query(
            `SELECT st.*, u.full_name, u.email
             FROM shared_trips st
             LEFT JOIN users u ON st.shared_with_user_id = u.id
             WHERE st.trip_id = ?`,
            [tripId]
        );

        res.json({
            success: true,
            data: {
                ...trip,
                stops,
                budgets,
                sharedWith
            }
        });

    } catch (error) {
        next(error);
    }
});

/**
 * PUT /api/trips/:id
 * Update a trip
 */
router.put('/:id', tripValidation, async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const tripId = req.params.id;

        // Check ownership
        const trip = await db.findOne(
            'SELECT id FROM trips WHERE id = ? AND user_id = ?',
            [tripId, req.user.userId]
        );

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: 'Trip not found'
            });
        }

        const {
            name, description, start_date, end_date,
            total_budget, currency_code, is_public, status, traveler_count, cover_image_url
        } = req.body;

        await db.update(
            `UPDATE trips SET
                name = COALESCE(?, name),
                description = COALESCE(?, description),
                start_date = COALESCE(?, start_date),
                end_date = COALESCE(?, end_date),
                total_budget = COALESCE(?, total_budget),
                currency_code = COALESCE(?, currency_code),
                is_public = COALESCE(?, is_public),
                status = COALESCE(?, status),
                traveler_count = COALESCE(?, traveler_count),
                cover_image_url = COALESCE(?, cover_image_url)
             WHERE id = ?`,
            [name, description, start_date, end_date, total_budget,
                currency_code, is_public, status, traveler_count, cover_image_url, tripId]
        );

        const updatedTrip = await db.findOne('SELECT * FROM trips WHERE id = ?', [tripId]);

        res.json({
            success: true,
            message: 'Trip updated successfully',
            data: updatedTrip
        });

    } catch (error) {
        next(error);
    }
});

/**
 * DELETE /api/trips/:id
 * Delete a trip
 */
router.delete('/:id', async (req, res, next) => {
    try {
        const tripId = req.params.id;

        const result = await db.update(
            'DELETE FROM trips WHERE id = ? AND user_id = ?',
            [tripId, req.user.userId]
        );

        if (result === 0) {
            return res.status(404).json({
                success: false,
                message: 'Trip not found'
            });
        }

        res.json({
            success: true,
            message: 'Trip deleted successfully'
        });

    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/trips/:id/duplicate
 * Duplicate a trip
 */
router.post('/:id/duplicate', async (req, res, next) => {
    try {
        const tripId = req.params.id;

        // Get original trip
        const original = await db.findOne(
            'SELECT * FROM trips WHERE id = ? AND (user_id = ? OR is_public = TRUE)',
            [tripId, req.user.userId]
        );

        if (!original) {
            return res.status(404).json({
                success: false,
                message: 'Trip not found'
            });
        }

        // Create new trip
        const newTripId = await db.insert(
            `INSERT INTO trips 
             (user_id, name, description, total_budget, currency_code, traveler_count, status)
             VALUES (?, ?, ?, ?, ?, ?, 'draft')`,
            [
                req.user.userId,
                `${original.name} (Copy)`,
                original.description,
                original.total_budget,
                original.currency_code,
                original.traveler_count
            ]
        );

        // Copy stops
        const stops = await db.query(
            'SELECT * FROM trip_stops WHERE trip_id = ?',
            [tripId]
        );

        for (const stop of stops) {
            const newStopId = await db.insert(
                `INSERT INTO trip_stops 
                 (trip_id, city_id, order_index, accommodation_budget, transport_budget, notes)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [newTripId, stop.city_id, stop.order_index,
                    stop.accommodation_budget, stop.transport_budget, stop.notes]
            );

            // Copy activities
            const activities = await db.query(
                'SELECT * FROM trip_activities WHERE trip_stop_id = ?',
                [stop.id]
            );

            for (const activity of activities) {
                await db.insert(
                    `INSERT INTO trip_activities 
                     (trip_stop_id, activity_id, custom_activity_name, duration_minutes, 
                      estimated_cost, order_index, notes, status)
                     VALUES (?, ?, ?, ?, ?, ?, ?, 'planned')`,
                    [newStopId, activity.activity_id, activity.custom_activity_name,
                        activity.duration_minutes, activity.estimated_cost,
                        activity.order_index, activity.notes]
                );
            }
        }

        // Copy budgets
        const budgets = await db.query(
            'SELECT * FROM budgets WHERE trip_id = ?',
            [tripId]
        );

        for (const budget of budgets) {
            await db.insert(
                `INSERT INTO budgets (trip_id, category, allocated_amount, currency_code)
                 VALUES (?, ?, ?, ?)`,
                [newTripId, budget.category, budget.allocated_amount, budget.currency_code]
            );
        }

        const newTrip = await db.findOne('SELECT * FROM trips WHERE id = ?', [newTripId]);

        res.status(201).json({
            success: true,
            message: 'Trip duplicated successfully',
            data: newTrip
        });

    } catch (error) {
        next(error);
    }
});

// ===================
// TRIP STOPS ROUTES
// ===================

/**
 * POST /api/trips/:id/stops
 * Add a city to the trip
 */
router.post('/:id/stops', async (req, res, next) => {
    try {
        const tripId = req.params.id;
        const { city_id, arrival_date, departure_date, accommodation_budget, notes } = req.body;

        // Check trip ownership
        const trip = await db.findOne(
            'SELECT id FROM trips WHERE id = ? AND user_id = ?',
            [tripId, req.user.userId]
        );

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: 'Trip not found'
            });
        }

        // Get next order index
        const lastStop = await db.findOne(
            'SELECT MAX(order_index) as max_order FROM trip_stops WHERE trip_id = ?',
            [tripId]
        );
        const orderIndex = (lastStop?.max_order || 0) + 1;

        const stopId = await db.insert(
            `INSERT INTO trip_stops 
             (trip_id, city_id, arrival_date, departure_date, order_index, accommodation_budget, notes)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [tripId, city_id, arrival_date, departure_date, orderIndex, accommodation_budget || 0, notes]
        );

        const stop = await db.findOne(
            `SELECT ts.*, c.name as city_name, c.image_url
             FROM trip_stops ts
             JOIN cities c ON ts.city_id = c.id
             WHERE ts.id = ?`,
            [stopId]
        );

        res.status(201).json({
            success: true,
            message: 'City added to trip',
            data: stop
        });

    } catch (error) {
        next(error);
    }
});

/**
 * PUT /api/trips/:id/stops/:stopId
 * Update a trip stop
 */
router.put('/:id/stops/:stopId', async (req, res, next) => {
    try {
        const { id: tripId, stopId } = req.params;
        const { arrival_date, departure_date, accommodation_name,
            accommodation_address, accommodation_budget, transport_mode,
            transport_budget, notes } = req.body;

        // Check ownership
        const stop = await db.findOne(
            `SELECT ts.id FROM trip_stops ts
             JOIN trips t ON ts.trip_id = t.id
             WHERE ts.id = ? AND t.id = ? AND t.user_id = ?`,
            [stopId, tripId, req.user.userId]
        );

        if (!stop) {
            return res.status(404).json({
                success: false,
                message: 'Stop not found'
            });
        }

        await db.update(
            `UPDATE trip_stops SET
                arrival_date = COALESCE(?, arrival_date),
                departure_date = COALESCE(?, departure_date),
                accommodation_name = COALESCE(?, accommodation_name),
                accommodation_address = COALESCE(?, accommodation_address),
                accommodation_budget = COALESCE(?, accommodation_budget),
                transport_mode = COALESCE(?, transport_mode),
                transport_budget = COALESCE(?, transport_budget),
                notes = COALESCE(?, notes)
             WHERE id = ?`,
            [arrival_date, departure_date, accommodation_name, accommodation_address,
                accommodation_budget, transport_mode, transport_budget, notes, stopId]
        );

        const updated = await db.findOne('SELECT * FROM trip_stops WHERE id = ?', [stopId]);

        res.json({
            success: true,
            message: 'Stop updated',
            data: updated
        });

    } catch (error) {
        next(error);
    }
});

/**
 * DELETE /api/trips/:id/stops/:stopId
 * Remove a city from the trip
 */
router.delete('/:id/stops/:stopId', async (req, res, next) => {
    try {
        const { id: tripId, stopId } = req.params;

        const result = await db.update(
            `DELETE ts FROM trip_stops ts
             JOIN trips t ON ts.trip_id = t.id
             WHERE ts.id = ? AND t.id = ? AND t.user_id = ?`,
            [stopId, tripId, req.user.userId]
        );

        if (result === 0) {
            return res.status(404).json({
                success: false,
                message: 'Stop not found'
            });
        }

        res.json({
            success: true,
            message: 'City removed from trip'
        });

    } catch (error) {
        next(error);
    }
});

/**
 * PUT /api/trips/:id/stops/reorder
 * Reorder trip stops
 */
router.put('/:id/stops/reorder', async (req, res, next) => {
    try {
        const tripId = req.params.id;
        const { order } = req.body; // Array of { stopId, orderIndex }

        // Check ownership
        const trip = await db.findOne(
            'SELECT id FROM trips WHERE id = ? AND user_id = ?',
            [tripId, req.user.userId]
        );

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: 'Trip not found'
            });
        }

        // Update order for each stop
        for (const item of order) {
            await db.update(
                'UPDATE trip_stops SET order_index = ? WHERE id = ? AND trip_id = ?',
                [item.orderIndex, item.stopId, tripId]
            );
        }

        res.json({
            success: true,
            message: 'Stops reordered'
        });

    } catch (error) {
        next(error);
    }
});

// ===================
// TRIP ACTIVITIES
// ===================

/**
 * POST /api/trips/:id/stops/:stopId/activities
 * Add an activity to a trip stop
 */
router.post('/:id/stops/:stopId/activities', async (req, res, next) => {
    try {
        const { id: tripId, stopId } = req.params;
        const { activity_id, custom_activity_name, scheduled_date, scheduled_time,
            duration_minutes, estimated_cost, notes } = req.body;

        // Check ownership
        const stop = await db.findOne(
            `SELECT ts.id FROM trip_stops ts
             JOIN trips t ON ts.trip_id = t.id
             WHERE ts.id = ? AND t.id = ? AND t.user_id = ?`,
            [stopId, tripId, req.user.userId]
        );

        if (!stop) {
            return res.status(404).json({
                success: false,
                message: 'Stop not found'
            });
        }

        // Get next order
        const lastActivity = await db.findOne(
            'SELECT MAX(order_index) as max_order FROM trip_activities WHERE trip_stop_id = ?',
            [stopId]
        );
        const orderIndex = (lastActivity?.max_order || 0) + 1;

        const activityDbId = await db.insert(
            `INSERT INTO trip_activities 
             (trip_stop_id, activity_id, custom_activity_name, scheduled_date, scheduled_time,
              duration_minutes, estimated_cost, order_index, notes, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'planned')`,
            [stopId, activity_id || null, custom_activity_name || null,
                scheduled_date, scheduled_time || null, duration_minutes || 60,
                estimated_cost || 0, orderIndex, notes]
        );

        const activity = await db.findOne(
            `SELECT ta.*, a.name as activity_name, a.image_url
             FROM trip_activities ta
             LEFT JOIN activities a ON ta.activity_id = a.id
             WHERE ta.id = ?`,
            [activityDbId]
        );

        res.status(201).json({
            success: true,
            message: 'Activity added',
            data: activity
        });

    } catch (error) {
        next(error);
    }
});

/**
 * PUT /api/trips/:id/activities/:activityId
 * Update a trip activity
 */
router.put('/:id/activities/:activityId', async (req, res, next) => {
    try {
        const { id: tripId, activityId } = req.params;
        const updates = req.body;

        // Check ownership through joins
        const activity = await db.findOne(
            `SELECT ta.id FROM trip_activities ta
             JOIN trip_stops ts ON ta.trip_stop_id = ts.id
             JOIN trips t ON ts.trip_id = t.id
             WHERE ta.id = ? AND t.id = ? AND t.user_id = ?`,
            [activityId, tripId, req.user.userId]
        );

        if (!activity) {
            return res.status(404).json({
                success: false,
                message: 'Activity not found'
            });
        }

        await db.update(
            `UPDATE trip_activities SET
                scheduled_date = COALESCE(?, scheduled_date),
                scheduled_time = COALESCE(?, scheduled_time),
                duration_minutes = COALESCE(?, duration_minutes),
                estimated_cost = COALESCE(?, estimated_cost),
                actual_cost = COALESCE(?, actual_cost),
                notes = COALESCE(?, notes),
                status = COALESCE(?, status),
                booking_reference = COALESCE(?, booking_reference)
             WHERE id = ?`,
            [updates.scheduled_date, updates.scheduled_time, updates.duration_minutes,
            updates.estimated_cost, updates.actual_cost, updates.notes,
            updates.status, updates.booking_reference, activityId]
        );

        const updated = await db.findOne('SELECT * FROM trip_activities WHERE id = ?', [activityId]);

        res.json({
            success: true,
            message: 'Activity updated',
            data: updated
        });

    } catch (error) {
        next(error);
    }
});

/**
 * DELETE /api/trips/:id/activities/:activityId
 * Remove an activity from a trip
 */
router.delete('/:id/activities/:activityId', async (req, res, next) => {
    try {
        const { id: tripId, activityId } = req.params;

        const result = await db.update(
            `DELETE ta FROM trip_activities ta
             JOIN trip_stops ts ON ta.trip_stop_id = ts.id
             JOIN trips t ON ts.trip_id = t.id
             WHERE ta.id = ? AND t.id = ? AND t.user_id = ?`,
            [activityId, tripId, req.user.userId]
        );

        if (result === 0) {
            return res.status(404).json({
                success: false,
                message: 'Activity not found'
            });
        }

        res.json({
            success: true,
            message: 'Activity removed'
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
