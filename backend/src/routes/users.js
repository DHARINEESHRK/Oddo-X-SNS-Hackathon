/**
 * Users Routes
 * User profile management
 */
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { body, validationResult } = require('express-validator');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const db = require('../config/database');
const { authenticate } = require('../middleware/auth');

// Configure multer for profile picture uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../../uploads/profiles'));
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `${uuidv4()}${ext}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only JPEG, PNG, and WebP are allowed.'));
        }
    }
});

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/users/me
 * Get current user's full profile
 */
router.get('/me', async (req, res, next) => {
    try {
        const user = await db.findOne(
            `SELECT id, email, full_name, phone, bio, profile_picture_url,
                    is_admin, email_verified, created_at, last_login
             FROM users WHERE id = ?`,
            [req.user.userId]
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Get statistics
        const stats = await db.findOne(
            `SELECT 
                (SELECT COUNT(*) FROM trips WHERE user_id = ?) as total_trips,
                (SELECT COUNT(*) FROM trips WHERE user_id = ? AND status = 'completed') as completed_trips,
                (SELECT COUNT(DISTINCT ts.city_id) FROM trip_stops ts 
                 JOIN trips t ON ts.trip_id = t.id WHERE t.user_id = ?) as cities_visited,
                (SELECT COUNT(*) FROM reviews WHERE user_id = ?) as reviews_written,
                (SELECT COUNT(*) FROM user_favorites WHERE user_id = ?) as favorites_count,
                (SELECT COUNT(*) FROM community_posts WHERE user_id = ?) as posts_count`,
            [req.user.userId, req.user.userId, req.user.userId,
            req.user.userId, req.user.userId, req.user.userId]
        );

        // Get recent trips
        const recentTrips = await db.query(
            `SELECT id, name, start_date, end_date, status, cover_image_url
             FROM trips WHERE user_id = ?
             ORDER BY updated_at DESC
             LIMIT 5`,
            [req.user.userId]
        );

        // Get favorite cities
        const favoriteCities = await db.query(
            `SELECT c.id, c.name, c.image_url, co.name as country_name
             FROM user_favorites uf
             JOIN cities c ON uf.city_id = c.id
             JOIN countries co ON c.country_id = co.id
             WHERE uf.user_id = ? AND uf.city_id IS NOT NULL
             LIMIT 6`,
            [req.user.userId]
        );

        res.json({
            success: true,
            data: {
                ...user,
                stats,
                recentTrips,
                favoriteCities
            }
        });

    } catch (error) {
        next(error);
    }
});

/**
 * PUT /api/users/me
 * Update current user's profile
 */
router.put('/me',
    [
        body('full_name').optional().trim().isLength({ min: 2, max: 100 }),
        body('phone').optional().trim().isLength({ max: 20 }),
        body('bio').optional().trim().isLength({ max: 500 })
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

            const { full_name, phone, bio } = req.body;

            await db.update(
                `UPDATE users SET
                    full_name = COALESCE(?, full_name),
                    phone = COALESCE(?, phone),
                    bio = COALESCE(?, bio)
                 WHERE id = ?`,
                [full_name, phone, bio, req.user.userId]
            );

            const updated = await db.findOne(
                'SELECT id, email, full_name, phone, bio, profile_picture_url FROM users WHERE id = ?',
                [req.user.userId]
            );

            res.json({
                success: true,
                message: 'Profile updated successfully',
                data: updated
            });

        } catch (error) {
            next(error);
        }
    }
);

/**
 * POST /api/users/me/avatar
 * Upload profile picture
 */
router.post('/me/avatar', upload.single('avatar'), async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const imageUrl = `/uploads/profiles/${req.file.filename}`;

        await db.update(
            'UPDATE users SET profile_picture_url = ? WHERE id = ?',
            [imageUrl, req.user.userId]
        );

        res.json({
            success: true,
            message: 'Profile picture updated',
            data: { profile_picture_url: imageUrl }
        });

    } catch (error) {
        next(error);
    }
});

/**
 * PUT /api/users/me/password
 * Change password
 */
router.put('/me/password',
    [
        body('current_password').notEmpty(),
        body('new_password')
            .isLength({ min: 8 })
            .matches(/\d/)
            .withMessage('Password must be at least 8 characters with a number')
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

            const { current_password, new_password } = req.body;

            // Get current password hash
            const user = await db.findOne(
                'SELECT password_hash FROM users WHERE id = ?',
                [req.user.userId]
            );

            // Verify current password
            const isValid = await bcrypt.compare(current_password, user.password_hash);
            if (!isValid) {
                return res.status(401).json({
                    success: false,
                    message: 'Current password is incorrect'
                });
            }

            // Hash new password
            const newHash = await bcrypt.hash(
                new_password,
                parseInt(process.env.BCRYPT_ROUNDS) || 10
            );

            await db.update(
                'UPDATE users SET password_hash = ? WHERE id = ?',
                [newHash, req.user.userId]
            );

            // Invalidate all refresh tokens except current session
            await db.update(
                'DELETE FROM refresh_tokens WHERE user_id = ?',
                [req.user.userId]
            );

            res.json({
                success: true,
                message: 'Password changed successfully'
            });

        } catch (error) {
            next(error);
        }
    }
);

/**
 * GET /api/users/me/favorites
 * Get user's favorites (cities and activities)
 */
router.get('/me/favorites', async (req, res, next) => {
    try {
        // Get favorite cities
        const cities = await db.query(
            `SELECT c.id, c.name, c.image_url, c.cost_index,
                    co.name as country_name, co.code as country_code,
                    uf.created_at as favorited_at
             FROM user_favorites uf
             JOIN cities c ON uf.city_id = c.id
             JOIN countries co ON c.country_id = co.id
             WHERE uf.user_id = ? AND uf.city_id IS NOT NULL
             ORDER BY uf.created_at DESC`,
            [req.user.userId]
        );

        // Get favorite activities
        const activities = await db.query(
            `SELECT a.id, a.name, a.image_url, a.rating_average, a.cost_range_min, a.cost_range_max,
                    c.name as city_name,
                    ac.name as category_name, ac.icon as category_icon,
                    uf.created_at as favorited_at
             FROM user_favorites uf
             JOIN activities a ON uf.activity_id = a.id
             JOIN cities c ON a.city_id = c.id
             JOIN activity_categories ac ON a.category_id = ac.id
             WHERE uf.user_id = ? AND uf.activity_id IS NOT NULL
             ORDER BY uf.created_at DESC`,
            [req.user.userId]
        );

        res.json({
            success: true,
            data: { cities, activities }
        });

    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/users/me/notifications
 * Get user's notifications
 */
router.get('/me/notifications', async (req, res, next) => {
    try {
        const { unread_only, page = 1, limit = 20 } = req.query;
        const offset = (page - 1) * limit;

        let whereClause = 'WHERE user_id = ?';
        const params = [req.user.userId];

        if (unread_only === 'true') {
            whereClause += ' AND is_read = FALSE';
        }

        const notifications = await db.query(
            `SELECT * FROM notifications
             ${whereClause}
             ORDER BY created_at DESC
             LIMIT ? OFFSET ?`,
            [...params, parseInt(limit), parseInt(offset)]
        );

        // Get unread count
        const unreadCount = await db.findOne(
            'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = FALSE',
            [req.user.userId]
        );

        res.json({
            success: true,
            data: {
                notifications,
                unreadCount: unreadCount.count
            }
        });

    } catch (error) {
        next(error);
    }
});

/**
 * PUT /api/users/me/notifications/read
 * Mark notifications as read
 */
router.put('/me/notifications/read', async (req, res, next) => {
    try {
        const { notification_ids } = req.body;

        if (notification_ids && notification_ids.length > 0) {
            // Mark specific notifications as read
            const placeholders = notification_ids.map(() => '?').join(',');
            await db.update(
                `UPDATE notifications SET is_read = TRUE 
                 WHERE id IN (${placeholders}) AND user_id = ?`,
                [...notification_ids, req.user.userId]
            );
        } else {
            // Mark all as read
            await db.update(
                'UPDATE notifications SET is_read = TRUE WHERE user_id = ?',
                [req.user.userId]
            );
        }

        res.json({
            success: true,
            message: 'Notifications marked as read'
        });

    } catch (error) {
        next(error);
    }
});

/**
 * DELETE /api/users/me
 * Delete user account
 */
router.delete('/me', async (req, res, next) => {
    try {
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({
                success: false,
                message: 'Password is required to delete account'
            });
        }

        // Verify password
        const user = await db.findOne(
            'SELECT password_hash FROM users WHERE id = ?',
            [req.user.userId]
        );

        const isValid = await bcrypt.compare(password, user.password_hash);
        if (!isValid) {
            return res.status(401).json({
                success: false,
                message: 'Incorrect password'
            });
        }

        // Soft delete - just deactivate the account
        await db.update(
            'UPDATE users SET is_active = FALSE, email = CONCAT(email, "_deleted_", ?) WHERE id = ?',
            [Date.now(), req.user.userId]
        );

        // Invalidate all tokens
        await db.update(
            'DELETE FROM refresh_tokens WHERE user_id = ?',
            [req.user.userId]
        );

        res.json({
            success: true,
            message: 'Account deleted successfully'
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
