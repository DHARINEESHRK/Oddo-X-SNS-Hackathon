/**
 * Activities Routes
 * Search and manage activities
 */
const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');

const db = require('../config/database');
const { authenticate, optionalAuth } = require('../middleware/auth');

/**
 * GET /api/activities
 * Search all activities
 */
router.get('/', optionalAuth, async (req, res, next) => {
    try {
        const {
            search,
            city_id,
            category,
            min_rating,
            max_cost,
            is_must_see,
            sort = 'rating_average',
            order = 'DESC',
            page = 1,
            limit = 20
        } = req.query;

        const offset = (page - 1) * limit;
        let whereConditions = ['a.is_active = TRUE'];
        const params = [];

        // Search
        if (search) {
            whereConditions.push('(a.name LIKE ? OR a.description LIKE ?)');
            params.push(`%${search}%`, `%${search}%`);
        }

        // City filter
        if (city_id) {
            whereConditions.push('a.city_id = ?');
            params.push(parseInt(city_id));
        }

        // Category filter
        if (category) {
            whereConditions.push('ac.name = ?');
            params.push(category);
        }

        // Rating filter
        if (min_rating) {
            whereConditions.push('a.rating_average >= ?');
            params.push(parseFloat(min_rating));
        }

        // Cost filter
        if (max_cost) {
            whereConditions.push('a.cost_range_max <= ?');
            params.push(parseFloat(max_cost));
        }

        // Must see filter
        if (is_must_see === 'true') {
            whereConditions.push('a.is_must_see = TRUE');
        }

        const whereClause = 'WHERE ' + whereConditions.join(' AND ');

        // Allowed sort columns
        const allowedSorts = ['rating_average', 'review_count', 'cost_range_min', 'name', 'duration_minutes'];
        const sortColumn = allowedSorts.includes(sort) ? sort : 'rating_average';
        const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

        const activities = await db.query(
            `SELECT 
                a.*,
                c.name as city_name, c.image_url as city_image,
                co.code as country_code,
                ac.name as category_name, ac.icon as category_icon, ac.color as category_color
             FROM activities a
             JOIN cities c ON a.city_id = c.id
             JOIN countries co ON c.country_id = co.id
             JOIN activity_categories ac ON a.category_id = ac.id
             ${whereClause}
             ORDER BY a.${sortColumn} ${sortOrder}
             LIMIT ? OFFSET ?`,
            [...params, parseInt(limit), parseInt(offset)]
        );

        const countResult = await db.findOne(
            `SELECT COUNT(*) as total 
             FROM activities a
             JOIN activity_categories ac ON a.category_id = ac.id
             ${whereClause}`,
            params
        );

        res.json({
            success: true,
            data: {
                activities,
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
 * GET /api/activities/categories
 * Get all activity categories
 */
router.get('/categories', async (req, res, next) => {
    try {
        const categories = await db.query(
            `SELECT ac.*, COUNT(a.id) as activity_count
             FROM activity_categories ac
             LEFT JOIN activities a ON ac.id = a.category_id AND a.is_active = TRUE
             GROUP BY ac.id
             ORDER BY activity_count DESC`
        );

        res.json({
            success: true,
            data: categories
        });

    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/activities/:id
 * Get activity details
 */
router.get('/:id', optionalAuth, async (req, res, next) => {
    try {
        const activityId = req.params.id;

        const activity = await db.findOne(
            `SELECT 
                a.*,
                c.name as city_name, c.image_url as city_image,
                co.code as country_code, co.name as country_name,
                ac.name as category_name, ac.icon as category_icon, ac.color as category_color
             FROM activities a
             JOIN cities c ON a.city_id = c.id
             JOIN countries co ON c.country_id = co.id
             JOIN activity_categories ac ON a.category_id = ac.id
             WHERE a.id = ? AND a.is_active = TRUE`,
            [activityId]
        );

        if (!activity) {
            return res.status(404).json({
                success: false,
                message: 'Activity not found'
            });
        }

        // Get reviews
        const reviews = await db.query(
            `SELECT r.*, u.full_name, u.profile_picture_url
             FROM reviews r
             JOIN users u ON r.user_id = u.id
             WHERE r.activity_id = ? AND r.is_active = TRUE
             ORDER BY r.created_at DESC
             LIMIT 10`,
            [activityId]
        );

        // Check if user has favorited
        let isFavorite = false;
        if (req.user) {
            const favorite = await db.findOne(
                'SELECT id FROM user_favorites WHERE user_id = ? AND activity_id = ?',
                [req.user.userId, activityId]
            );
            isFavorite = !!favorite;
        }

        // Get similar activities
        const similar = await db.query(
            `SELECT a.id, a.name, a.image_url, a.rating_average, a.cost_range_min, a.cost_range_max
             FROM activities a
             WHERE a.city_id = ? AND a.category_id = ? AND a.id != ? AND a.is_active = TRUE
             ORDER BY a.rating_average DESC
             LIMIT 4`,
            [activity.city_id, activity.category_id, activityId]
        );

        res.json({
            success: true,
            data: {
                ...activity,
                reviews,
                similar,
                isFavorite
            }
        });

    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/activities/:id/favorite
 * Toggle favorite status for an activity
 */
router.post('/:id/favorite', authenticate, async (req, res, next) => {
    try {
        const activityId = req.params.id;

        const existing = await db.findOne(
            'SELECT id FROM user_favorites WHERE user_id = ? AND activity_id = ?',
            [req.user.userId, activityId]
        );

        if (existing) {
            // Remove favorite
            await db.update(
                'DELETE FROM user_favorites WHERE id = ?',
                [existing.id]
            );
            res.json({
                success: true,
                message: 'Removed from favorites',
                data: { isFavorite: false }
            });
        } else {
            // Add favorite
            await db.insert(
                'INSERT INTO user_favorites (user_id, activity_id) VALUES (?, ?)',
                [req.user.userId, activityId]
            );
            res.json({
                success: true,
                message: 'Added to favorites',
                data: { isFavorite: true }
            });
        }

    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/activities/:id/review
 * Add a review for an activity
 */
router.post('/:id/review',
    authenticate,
    [
        body('rating').isInt({ min: 1, max: 5 }),
        body('content').optional().isLength({ max: 2000 })
    ],
    async (req, res, next) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    errors: errors.array()
                });
            }

            const activityId = req.params.id;
            const { rating, title, content, visit_date } = req.body;

            // Check if user already reviewed
            const existing = await db.findOne(
                'SELECT id FROM reviews WHERE user_id = ? AND activity_id = ?',
                [req.user.userId, activityId]
            );

            if (existing) {
                return res.status(409).json({
                    success: false,
                    message: 'You have already reviewed this activity'
                });
            }

            const reviewId = await db.insert(
                `INSERT INTO reviews (user_id, activity_id, rating, title, content, visit_date)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [req.user.userId, activityId, rating, title, content, visit_date]
            );

            const review = await db.findOne(
                `SELECT r.*, u.full_name
                 FROM reviews r
                 JOIN users u ON r.user_id = u.id
                 WHERE r.id = ?`,
                [reviewId]
            );

            res.status(201).json({
                success: true,
                message: 'Review added successfully',
                data: review
            });

        } catch (error) {
            next(error);
        }
    }
);

module.exports = router;
