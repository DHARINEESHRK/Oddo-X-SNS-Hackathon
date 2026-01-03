/**
 * Community Routes
 * Social features: posts, comments, likes
 */
const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');

const db = require('../config/database');
const { authenticate, optionalAuth } = require('../middleware/auth');

/**
 * GET /api/community/posts
 * Get community posts feed
 */
router.get('/posts', optionalAuth, async (req, res, next) => {
    try {
        const { page = 1, limit = 20, user_id } = req.query;
        const offset = (page - 1) * limit;

        let whereClause = 'WHERE p.is_active = TRUE';
        const params = [];

        if (user_id) {
            whereClause += ' AND p.user_id = ?';
            params.push(parseInt(user_id));
        }

        const posts = await db.query(
            `SELECT p.*, 
                    u.full_name, u.profile_picture_url,
                    t.name as trip_name,
                    ${req.user ? `(SELECT COUNT(*) FROM post_likes WHERE post_id = p.id AND user_id = ${req.user.userId}) as is_liked` : '0 as is_liked'}
             FROM community_posts p
             JOIN users u ON p.user_id = u.id
             LEFT JOIN trips t ON p.trip_id = t.id
             ${whereClause}
             ORDER BY p.created_at DESC
             LIMIT ? OFFSET ?`,
            [...params, parseInt(limit), parseInt(offset)]
        );

        // Get recent comments for each post
        for (const post of posts) {
            post.recent_comments = await db.query(
                `SELECT c.*, u.full_name, u.profile_picture_url
                 FROM post_comments c
                 JOIN users u ON c.user_id = u.id
                 WHERE c.post_id = ? AND c.is_active = TRUE AND c.parent_id IS NULL
                 ORDER BY c.created_at DESC
                 LIMIT 3`,
                [post.id]
            );
        }

        const countResult = await db.findOne(
            `SELECT COUNT(*) as total FROM community_posts p ${whereClause}`,
            params
        );

        res.json({
            success: true,
            data: {
                posts,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: countResult.total
                }
            }
        });

    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/community/posts
 * Create a new post
 */
router.post('/posts',
    authenticate,
    [
        body('content').trim().isLength({ min: 1, max: 5000 }),
        body('trip_id').optional().isInt()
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

            const { content, trip_id, images, location } = req.body;

            const postId = await db.insert(
                `INSERT INTO community_posts (user_id, trip_id, content, images, location)
                 VALUES (?, ?, ?, ?, ?)`,
                [req.user.userId, trip_id || null, content,
                images ? JSON.stringify(images) : null, location]
            );

            const post = await db.findOne(
                `SELECT p.*, u.full_name, u.profile_picture_url
                 FROM community_posts p
                 JOIN users u ON p.user_id = u.id
                 WHERE p.id = ?`,
                [postId]
            );

            res.status(201).json({
                success: true,
                message: 'Post created',
                data: post
            });

        } catch (error) {
            next(error);
        }
    }
);

/**
 * GET /api/community/posts/:id
 * Get a single post with all comments
 */
router.get('/posts/:id', optionalAuth, async (req, res, next) => {
    try {
        const postId = req.params.id;

        const post = await db.findOne(
            `SELECT p.*, 
                    u.full_name, u.profile_picture_url,
                    t.name as trip_name,
                    ${req.user ? `(SELECT COUNT(*) FROM post_likes WHERE post_id = p.id AND user_id = ${req.user.userId}) as is_liked` : '0 as is_liked'}
             FROM community_posts p
             JOIN users u ON p.user_id = u.id
             LEFT JOIN trips t ON p.trip_id = t.id
             WHERE p.id = ? AND p.is_active = TRUE`,
            [postId]
        );

        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        // Get all comments with replies
        const comments = await db.query(
            `SELECT c.*, u.full_name, u.profile_picture_url
             FROM post_comments c
             JOIN users u ON c.user_id = u.id
             WHERE c.post_id = ? AND c.is_active = TRUE AND c.parent_id IS NULL
             ORDER BY c.created_at ASC`,
            [postId]
        );

        // Get replies for each comment
        for (const comment of comments) {
            comment.replies = await db.query(
                `SELECT c.*, u.full_name, u.profile_picture_url
                 FROM post_comments c
                 JOIN users u ON c.user_id = u.id
                 WHERE c.parent_id = ? AND c.is_active = TRUE
                 ORDER BY c.created_at ASC`,
                [comment.id]
            );
        }

        post.comments = comments;

        res.json({
            success: true,
            data: post
        });

    } catch (error) {
        next(error);
    }
});

/**
 * DELETE /api/community/posts/:id
 * Delete a post
 */
router.delete('/posts/:id', authenticate, async (req, res, next) => {
    try {
        const postId = req.params.id;

        const result = await db.update(
            'UPDATE community_posts SET is_active = FALSE WHERE id = ? AND user_id = ?',
            [postId, req.user.userId]
        );

        if (result === 0) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        res.json({
            success: true,
            message: 'Post deleted'
        });

    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/community/posts/:id/like
 * Toggle like on a post
 */
router.post('/posts/:id/like', authenticate, async (req, res, next) => {
    try {
        const postId = req.params.id;

        const existing = await db.findOne(
            'SELECT id FROM post_likes WHERE post_id = ? AND user_id = ?',
            [postId, req.user.userId]
        );

        if (existing) {
            await db.update('DELETE FROM post_likes WHERE id = ?', [existing.id]);
            res.json({
                success: true,
                message: 'Like removed',
                data: { liked: false }
            });
        } else {
            await db.insert(
                'INSERT INTO post_likes (post_id, user_id) VALUES (?, ?)',
                [postId, req.user.userId]
            );
            res.json({
                success: true,
                message: 'Post liked',
                data: { liked: true }
            });
        }

    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/community/posts/:id/comments
 * Add a comment to a post
 */
router.post('/posts/:id/comments',
    authenticate,
    [
        body('content').trim().isLength({ min: 1, max: 2000 }),
        body('parent_id').optional().isInt()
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

            const postId = req.params.id;
            const { content, parent_id } = req.body;

            // Verify post exists
            const post = await db.findOne(
                'SELECT id, user_id FROM community_posts WHERE id = ? AND is_active = TRUE',
                [postId]
            );

            if (!post) {
                return res.status(404).json({
                    success: false,
                    message: 'Post not found'
                });
            }

            const commentId = await db.insert(
                'INSERT INTO post_comments (post_id, user_id, parent_id, content) VALUES (?, ?, ?, ?)',
                [postId, req.user.userId, parent_id || null, content]
            );

            const comment = await db.findOne(
                `SELECT c.*, u.full_name, u.profile_picture_url
                 FROM post_comments c
                 JOIN users u ON c.user_id = u.id
                 WHERE c.id = ?`,
                [commentId]
            );

            // Notify post owner
            if (post.user_id !== req.user.userId) {
                const commenter = await db.findOne(
                    'SELECT full_name FROM users WHERE id = ?',
                    [req.user.userId]
                );

                await db.insert(
                    `INSERT INTO notifications (user_id, type, title, message, data)
                     VALUES (?, 'review_response', ?, ?, ?)`,
                    [
                        post.user_id,
                        'New Comment',
                        `${commenter.full_name} commented on your post`,
                        JSON.stringify({ postId, commentId })
                    ]
                );
            }

            res.status(201).json({
                success: true,
                message: 'Comment added',
                data: comment
            });

        } catch (error) {
            next(error);
        }
    }
);

/**
 * DELETE /api/community/comments/:id
 * Delete a comment
 */
router.delete('/comments/:id', authenticate, async (req, res, next) => {
    try {
        const commentId = req.params.id;

        const result = await db.update(
            'UPDATE post_comments SET is_active = FALSE WHERE id = ? AND user_id = ?',
            [commentId, req.user.userId]
        );

        if (result === 0) {
            return res.status(404).json({
                success: false,
                message: 'Comment not found'
            });
        }

        res.json({
            success: true,
            message: 'Comment deleted'
        });

    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/community/trending
 * Get trending topics/tags
 */
router.get('/trending', async (req, res, next) => {
    try {
        // Get popular locations from recent posts
        const locations = await db.query(
            `SELECT location, COUNT(*) as post_count
             FROM community_posts
             WHERE location IS NOT NULL 
             AND is_active = TRUE
             AND created_at > DATE_SUB(NOW(), INTERVAL 7 DAY)
             GROUP BY location
             ORDER BY post_count DESC
             LIMIT 10`
        );

        // Get active users
        const activeUsers = await db.query(
            `SELECT u.id, u.full_name, u.profile_picture_url,
                    COUNT(p.id) as post_count
             FROM users u
             JOIN community_posts p ON u.id = p.user_id
             WHERE p.is_active = TRUE
             AND p.created_at > DATE_SUB(NOW(), INTERVAL 7 DAY)
             GROUP BY u.id
             ORDER BY post_count DESC
             LIMIT 5`
        );

        res.json({
            success: true,
            data: {
                locations,
                activeUsers
            }
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
