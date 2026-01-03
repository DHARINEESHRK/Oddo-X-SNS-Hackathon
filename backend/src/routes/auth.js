/**
 * Authentication Routes
 * POST /api/auth/register - User registration
 * POST /api/auth/login - User login
 * POST /api/auth/refresh - Refresh access token
 * POST /api/auth/logout - User logout
 * GET /api/auth/profile - Get current user profile
 * POST /api/auth/forgot-password - Request password reset
 * POST /api/auth/reset-password - Reset password with token
 */
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');

const db = require('../config/database');
const { authenticate } = require('../middleware/auth');
const { sendEmail } = require('../services/emailService');

// ===================
// VALIDATION RULES
// ===================

const registerValidation = [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Valid email is required'),
    body('password')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters')
        .matches(/\d/)
        .withMessage('Password must contain a number'),
    body('full_name')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Full name must be 2-100 characters')
];

const loginValidation = [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty()
];

// ===================
// HELPER FUNCTIONS
// ===================

function generateTokens(user) {
    const accessToken = jwt.sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
    );

    const refreshToken = jwt.sign(
        { userId: user.id, tokenId: uuidv4() },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
    );

    return { accessToken, refreshToken };
}

// ===================
// ROUTES
// ===================

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post('/register', registerValidation, async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { email, password, full_name, phone } = req.body;

        // Check if user already exists
        const existingUser = await db.findOne(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Email already registered'
            });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(
            password,
            parseInt(process.env.BCRYPT_ROUNDS) || 10
        );

        // Create user
        const userId = await db.insert(
            `INSERT INTO users (email, password_hash, full_name, phone, email_verification_token)
             VALUES (?, ?, ?, ?, ?)`,
            [email, passwordHash, full_name, phone || null, uuidv4()]
        );

        // Generate tokens
        const user = { id: userId, email };
        const tokens = generateTokens(user);

        // Store refresh token
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        await db.insert(
            'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
            [userId, tokens.refreshToken, expiresAt]
        );

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            data: {
                user: {
                    id: userId,
                    email,
                    full_name
                },
                accessToken: tokens.accessToken,
                refreshToken: tokens.refreshToken
            }
        });

    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/auth/login
 * Login user
 */
router.post('/login', loginValidation, async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { email, password } = req.body;

        // Find user
        const user = await db.findOne(
            'SELECT id, email, password_hash, full_name, is_active FROM users WHERE email = ?',
            [email]
        );

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        if (!user.is_active) {
            return res.status(403).json({
                success: false,
                message: 'Account is deactivated'
            });
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Generate tokens
        const tokens = generateTokens(user);

        // Store refresh token
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        await db.insert(
            'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
            [user.id, tokens.refreshToken, expiresAt]
        );

        // Update last login
        await db.update(
            'UPDATE users SET last_login = NOW() WHERE id = ?',
            [user.id]
        );

        res.json({
            success: true,
            message: 'Login successful',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    full_name: user.full_name
                },
                accessToken: tokens.accessToken,
                refreshToken: tokens.refreshToken
            }
        });

    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/auth/refresh
 * Refresh access token
 */
router.post('/refresh', async (req, res, next) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(400).json({
                success: false,
                message: 'Refresh token is required'
            });
        }

        // Verify refresh token
        let decoded;
        try {
            decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        } catch (error) {
            return res.status(401).json({
                success: false,
                message: 'Invalid or expired refresh token'
            });
        }

        // Check if token exists in database
        const storedToken = await db.findOne(
            'SELECT * FROM refresh_tokens WHERE token = ? AND user_id = ? AND expires_at > NOW()',
            [refreshToken, decoded.userId]
        );

        if (!storedToken) {
            return res.status(401).json({
                success: false,
                message: 'Refresh token not found or expired'
            });
        }

        // Get user
        const user = await db.findOne(
            'SELECT id, email, full_name FROM users WHERE id = ? AND is_active = TRUE',
            [decoded.userId]
        );

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not found'
            });
        }

        // Generate new tokens
        const tokens = generateTokens(user);

        // Delete old refresh token and create new one
        await db.update('DELETE FROM refresh_tokens WHERE id = ?', [storedToken.id]);

        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        await db.insert(
            'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
            [user.id, tokens.refreshToken, expiresAt]
        );

        res.json({
            success: true,
            data: {
                accessToken: tokens.accessToken,
                refreshToken: tokens.refreshToken
            }
        });

    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/auth/logout
 * Logout user (invalidate refresh token)
 */
router.post('/logout', authenticate, async (req, res, next) => {
    try {
        const { refreshToken } = req.body;

        if (refreshToken) {
            await db.update(
                'DELETE FROM refresh_tokens WHERE token = ? AND user_id = ?',
                [refreshToken, req.user.userId]
            );
        }

        res.json({
            success: true,
            message: 'Logged out successfully'
        });

    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/auth/profile
 * Get current user profile
 */
router.get('/profile', authenticate, async (req, res, next) => {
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

        // Get user stats
        const stats = await db.findOne(
            `SELECT 
                (SELECT COUNT(*) FROM trips WHERE user_id = ?) as trip_count,
                (SELECT COUNT(*) FROM reviews WHERE user_id = ?) as review_count,
                (SELECT COUNT(DISTINCT city_id) FROM trip_stops ts 
                 JOIN trips t ON ts.trip_id = t.id 
                 WHERE t.user_id = ?) as cities_visited`,
            [req.user.userId, req.user.userId, req.user.userId]
        );

        res.json({
            success: true,
            data: {
                ...user,
                stats
            }
        });

    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/auth/forgot-password
 * Request password reset
 */
router.post('/forgot-password',
    body('email').isEmail().normalizeEmail(),
    async (req, res, next) => {
        try {
            const { email } = req.body;

            const user = await db.findOne(
                'SELECT id, full_name FROM users WHERE email = ? AND is_active = TRUE',
                [email]
            );

            // Always return success to prevent email enumeration
            if (!user) {
                return res.json({
                    success: true,
                    message: 'If an account exists, a reset link will be sent'
                });
            }

            // Generate reset token
            const resetToken = uuidv4();
            const expires = new Date();
            expires.setHours(expires.getHours() + 1); // 1 hour expiry

            await db.update(
                'UPDATE users SET password_reset_token = ?, password_reset_expires = ? WHERE id = ?',
                [resetToken, expires, user.id]
            );

            // Send email (async, don't wait)
            const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
            sendEmail({
                to: email,
                subject: 'GlobeTrotter - Password Reset',
                html: `
                    <h2>Password Reset Request</h2>
                    <p>Hi ${user.full_name},</p>
                    <p>Click the link below to reset your password:</p>
                    <a href="${resetLink}">${resetLink}</a>
                    <p>This link expires in 1 hour.</p>
                `
            }).catch(err => console.error('Email send error:', err));

            res.json({
                success: true,
                message: 'If an account exists, a reset link will be sent'
            });

        } catch (error) {
            next(error);
        }
    }
);

/**
 * POST /api/auth/reset-password
 * Reset password with token
 */
router.post('/reset-password',
    [
        body('token').notEmpty(),
        body('password')
            .isLength({ min: 8 })
            .matches(/\d/)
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

            const { token, password } = req.body;

            const user = await db.findOne(
                `SELECT id FROM users 
                 WHERE password_reset_token = ? 
                 AND password_reset_expires > NOW()
                 AND is_active = TRUE`,
                [token]
            );

            if (!user) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid or expired reset token'
                });
            }

            // Hash new password
            const passwordHash = await bcrypt.hash(
                password,
                parseInt(process.env.BCRYPT_ROUNDS) || 10
            );

            // Update password and clear reset token
            await db.update(
                `UPDATE users 
                 SET password_hash = ?, password_reset_token = NULL, password_reset_expires = NULL 
                 WHERE id = ?`,
                [passwordHash, user.id]
            );

            // Invalidate all refresh tokens
            await db.update('DELETE FROM refresh_tokens WHERE user_id = ?', [user.id]);

            res.json({
                success: true,
                message: 'Password reset successful'
            });

        } catch (error) {
            next(error);
        }
    }
);

module.exports = router;
