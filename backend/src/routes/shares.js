/**
 * Share Routes
 * Trip sharing functionality
 */
const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');

const db = require('../config/database');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { sendEmail } = require('../services/emailService');

/**
 * POST /api/shares/trip/:tripId
 * Share a trip with someone
 */
router.post('/trip/:tripId',
    authenticate,
    [
        body('email').optional().isEmail(),
        body('permission_level').isIn(['view', 'comment', 'edit']),
        body('message').optional().isLength({ max: 500 })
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

            const tripId = req.params.tripId;
            const { email, permission_level, message, expires_days } = req.body;

            // Verify ownership
            const trip = await db.findOne(
                'SELECT id, name FROM trips WHERE id = ? AND user_id = ?',
                [tripId, req.user.userId]
            );

            if (!trip) {
                return res.status(404).json({
                    success: false,
                    message: 'Trip not found'
                });
            }

            // Generate share token
            const shareToken = uuidv4();

            // Calculate expiry
            let expiresAt = null;
            if (expires_days) {
                expiresAt = new Date();
                expiresAt.setDate(expiresAt.getDate() + parseInt(expires_days));
            }

            // Check if user exists
            let sharedWithUserId = null;
            if (email) {
                const existingUser = await db.findOne(
                    'SELECT id FROM users WHERE email = ?',
                    [email]
                );
                sharedWithUserId = existingUser?.id || null;

                // Check if already shared with this email
                const existingShare = await db.findOne(
                    `SELECT id FROM shared_trips 
                     WHERE trip_id = ? AND (shared_with_email = ? OR shared_with_user_id = ?)`,
                    [tripId, email, sharedWithUserId]
                );

                if (existingShare) {
                    return res.status(409).json({
                        success: false,
                        message: 'Trip already shared with this person'
                    });
                }
            }

            // Create share
            const shareId = await db.insert(
                `INSERT INTO shared_trips 
                 (trip_id, shared_by_user_id, shared_with_user_id, shared_with_email,
                  permission_level, share_token, message, expires_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [tripId, req.user.userId, sharedWithUserId, email,
                    permission_level, shareToken, message, expiresAt]
            );

            // Get sharer name
            const sharer = await db.findOne(
                'SELECT full_name FROM users WHERE id = ?',
                [req.user.userId]
            );

            // Create share link
            const shareLink = `${process.env.FRONTEND_URL}/shared/${shareToken}`;

            // Send email if email provided
            if (email) {
                sendEmail({
                    to: email,
                    subject: `${sharer.full_name} shared a trip with you on GlobeTrotter`,
                    html: `
                        <h2>${sharer.full_name} shared a trip with you!</h2>
                        <p><strong>Trip:</strong> ${trip.name}</p>
                        ${message ? `<p><strong>Message:</strong> ${message}</p>` : ''}
                        <p><a href="${shareLink}">View Trip</a></p>
                        <p>Permission: ${permission_level}</p>
                    `
                }).catch(err => console.error('Share email error:', err));

                // Create notification if user exists
                if (sharedWithUserId) {
                    await db.insert(
                        `INSERT INTO notifications (user_id, type, title, message, data)
                         VALUES (?, 'share_invite', ?, ?, ?)`,
                        [
                            sharedWithUserId,
                            'Trip Shared With You',
                            `${sharer.full_name} shared "${trip.name}" with you`,
                            JSON.stringify({ tripId, shareId, shareToken })
                        ]
                    );
                }
            }

            res.status(201).json({
                success: true,
                message: email ? `Trip shared with ${email}` : 'Share link created',
                data: {
                    shareId,
                    shareToken,
                    shareLink,
                    expiresAt
                }
            });

        } catch (error) {
            next(error);
        }
    }
);

/**
 * GET /api/shares/trip/:tripId
 * Get all shares for a trip
 */
router.get('/trip/:tripId', authenticate, async (req, res, next) => {
    try {
        const tripId = req.params.tripId;

        // Verify ownership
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

        const shares = await db.query(
            `SELECT st.*, u.full_name as shared_with_name, u.email as user_email
             FROM shared_trips st
             LEFT JOIN users u ON st.shared_with_user_id = u.id
             WHERE st.trip_id = ?
             ORDER BY st.created_at DESC`,
            [tripId]
        );

        res.json({
            success: true,
            data: shares
        });

    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/shares/token/:token
 * Get shared trip by token (public access)
 */
router.get('/token/:token', optionalAuth, async (req, res, next) => {
    try {
        const token = req.params.token;

        const share = await db.findOne(
            `SELECT st.*, t.*, u.full_name as owner_name
             FROM shared_trips st
             JOIN trips t ON st.trip_id = t.id
             JOIN users u ON t.user_id = u.id
             WHERE st.share_token = ? 
             AND (st.expires_at IS NULL OR st.expires_at > NOW())`,
            [token]
        );

        if (!share) {
            return res.status(404).json({
                success: false,
                message: 'Share link not found or expired'
            });
        }

        // Get trip stops
        const stops = await db.query(
            `SELECT ts.*, c.name as city_name, c.image_url,
                    co.name as country_name
             FROM trip_stops ts
             JOIN cities c ON ts.city_id = c.id
             JOIN countries co ON c.country_id = co.id
             WHERE ts.trip_id = ?
             ORDER BY ts.order_index`,
            [share.trip_id]
        );

        // Get activities for each stop
        for (const stop of stops) {
            stop.activities = await db.query(
                `SELECT ta.*, a.name as activity_name, a.image_url,
                        ac.name as category_name
                 FROM trip_activities ta
                 LEFT JOIN activities a ON ta.activity_id = a.id
                 LEFT JOIN activity_categories ac ON a.category_id = ac.id
                 WHERE ta.trip_stop_id = ?
                 ORDER BY ta.scheduled_date, ta.order_index`,
                [stop.id]
            );
        }

        res.json({
            success: true,
            data: {
                trip: {
                    id: share.trip_id,
                    name: share.name,
                    description: share.description,
                    start_date: share.start_date,
                    end_date: share.end_date,
                    cover_image_url: share.cover_image_url,
                    owner_name: share.owner_name
                },
                stops,
                permission: share.permission_level,
                message: share.message
            }
        });

    } catch (error) {
        next(error);
    }
});

/**
 * PUT /api/shares/:id
 * Update share permissions
 */
router.put('/:id',
    authenticate,
    [
        body('permission_level').optional().isIn(['view', 'comment', 'edit'])
    ],
    async (req, res, next) => {
        try {
            const shareId = req.params.id;
            const { permission_level, expires_days } = req.body;

            // Verify ownership through trip
            const share = await db.findOne(
                `SELECT st.id FROM shared_trips st
                 JOIN trips t ON st.trip_id = t.id
                 WHERE st.id = ? AND t.user_id = ?`,
                [shareId, req.user.userId]
            );

            if (!share) {
                return res.status(404).json({
                    success: false,
                    message: 'Share not found'
                });
            }

            let expiresAt = null;
            if (expires_days) {
                expiresAt = new Date();
                expiresAt.setDate(expiresAt.getDate() + parseInt(expires_days));
            }

            await db.update(
                `UPDATE shared_trips SET
                    permission_level = COALESCE(?, permission_level),
                    expires_at = COALESCE(?, expires_at)
                 WHERE id = ?`,
                [permission_level, expiresAt, shareId]
            );

            res.json({
                success: true,
                message: 'Share updated'
            });

        } catch (error) {
            next(error);
        }
    }
);

/**
 * DELETE /api/shares/:id
 * Revoke a share
 */
router.delete('/:id', authenticate, async (req, res, next) => {
    try {
        const shareId = req.params.id;

        const result = await db.update(
            `DELETE st FROM shared_trips st
             JOIN trips t ON st.trip_id = t.id
             WHERE st.id = ? AND t.user_id = ?`,
            [shareId, req.user.userId]
        );

        if (result === 0) {
            return res.status(404).json({
                success: false,
                message: 'Share not found'
            });
        }

        res.json({
            success: true,
            message: 'Share revoked'
        });

    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/shares/:id/accept
 * Accept a share invitation
 */
router.post('/:id/accept', authenticate, async (req, res, next) => {
    try {
        const shareId = req.params.id;

        const share = await db.findOne(
            'SELECT * FROM shared_trips WHERE id = ? AND shared_with_user_id = ?',
            [shareId, req.user.userId]
        );

        if (!share) {
            return res.status(404).json({
                success: false,
                message: 'Share invitation not found'
            });
        }

        await db.update(
            'UPDATE shared_trips SET is_accepted = TRUE WHERE id = ?',
            [shareId]
        );

        // Notify the sharer
        await db.insert(
            `INSERT INTO notifications (user_id, type, title, message, data)
             VALUES (?, 'share_accepted', ?, ?, ?)`,
            [
                share.shared_by_user_id,
                'Share Accepted',
                'Your trip share invitation was accepted',
                JSON.stringify({ tripId: share.trip_id, shareId })
            ]
        );

        res.json({
            success: true,
            message: 'Share accepted'
        });

    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/shares/shared-with-me
 * Get trips shared with current user
 */
router.get('/shared-with-me', authenticate, async (req, res, next) => {
    try {
        const shares = await db.query(
            `SELECT st.*, t.name as trip_name, t.start_date, t.end_date,
                    t.cover_image_url, u.full_name as owner_name
             FROM shared_trips st
             JOIN trips t ON st.trip_id = t.id
             JOIN users u ON st.shared_by_user_id = u.id
             WHERE st.shared_with_user_id = ?
             AND (st.expires_at IS NULL OR st.expires_at > NOW())
             ORDER BY st.created_at DESC`,
            [req.user.userId]
        );

        res.json({
            success: true,
            data: shares
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
