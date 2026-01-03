/**
 * AI Routes
 * Endpoints for AI-powered travel planning features
 */
const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');

const aiService = require('../services/aiService');
const db = require('../config/database');
const { authenticate, optionalAuth } = require('../middleware/auth');

// Rate limiting for AI endpoints (more restrictive)
const aiRateLimit = require('express-rate-limit')({
    windowMs: 60 * 1000, // 1 minute
    max: 10, // 10 requests per minute
    message: { success: false, message: 'Too many AI requests, please try again later.' }
});

router.use(aiRateLimit);

// ==========================================
// ITINERARY SUGGESTIONS
// ==========================================

/**
 * POST /api/ai/itinerary/suggest
 * Generate smart itinerary suggestions
 */
router.post('/itinerary/suggest',
    authenticate,
    [
        body('destinations').isArray({ min: 1 }).withMessage('At least one destination required'),
        body('startDate').isISO8601(),
        body('endDate').isISO8601(),
        body('travelers').optional().isInt({ min: 1 }),
        body('budget').optional().isFloat({ min: 0 })
    ],
    async (req, res, next) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ success: false, errors: errors.array() });
            }

            const suggestions = await aiService.generateItinerarySuggestions({
                destinations: req.body.destinations,
                startDate: req.body.startDate,
                endDate: req.body.endDate,
                travelers: req.body.travelers || 1,
                budget: req.body.budget,
                currency: req.body.currency || 'USD',
                interests: req.body.interests,
                travelStyle: req.body.travelStyle
            });

            // Log AI usage
            await logAIUsage(req.user.userId, 'itinerary_suggest', req.body);

            res.json({
                success: true,
                data: suggestions
            });

        } catch (error) {
            console.error('AI Itinerary Error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to generate itinerary suggestions',
                error: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }
    }
);

/**
 * POST /api/ai/itinerary/optimize-order
 * Optimize city visiting order
 */
router.post('/itinerary/optimize-order',
    authenticate,
    body('cities').isArray({ min: 2 }),
    async (req, res, next) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ success: false, errors: errors.array() });
            }

            const optimizedOrder = await aiService.optimizeCityOrder(req.body.cities);

            await logAIUsage(req.user.userId, 'optimize_order', req.body);

            res.json({
                success: true,
                data: optimizedOrder
            });

        } catch (error) {
            console.error('AI Optimize Order Error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to optimize city order'
            });
        }
    }
);

// ==========================================
// BUDGET OPTIMIZATION
// ==========================================

/**
 * POST /api/ai/budget/optimize
 * Optimize trip budget
 */
router.post('/budget/optimize',
    authenticate,
    [
        body('totalBudget').isFloat({ min: 0 }),
        body('destinations').isArray({ min: 1 }),
        body('days').isInt({ min: 1 })
    ],
    async (req, res, next) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ success: false, errors: errors.array() });
            }

            const optimization = await aiService.optimizeBudget({
                totalBudget: req.body.totalBudget,
                destinations: req.body.destinations,
                days: req.body.days,
                travelers: req.body.travelers || 1,
                priorities: req.body.priorities,
                currentPlan: req.body.currentPlan,
                currency: req.body.currency || 'USD'
            });

            await logAIUsage(req.user.userId, 'budget_optimize', req.body);

            res.json({
                success: true,
                data: optimization
            });

        } catch (error) {
            console.error('AI Budget Error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to optimize budget'
            });
        }
    }
);

/**
 * POST /api/ai/budget/predict
 * Predict trip costs
 */
router.post('/budget/predict',
    optionalAuth,
    [
        body('destination').notEmpty(),
        body('days').isInt({ min: 1 })
    ],
    async (req, res, next) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ success: false, errors: errors.array() });
            }

            const prediction = await aiService.predictTripCosts({
                destination: req.body.destination,
                days: req.body.days,
                travelers: req.body.travelers || 1,
                travelStyle: req.body.travelStyle
            });

            if (req.user) {
                await logAIUsage(req.user.userId, 'budget_predict', req.body);
            }

            res.json({
                success: true,
                data: prediction
            });

        } catch (error) {
            console.error('AI Predict Error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to predict costs'
            });
        }
    }
);

// ==========================================
// PERSONALIZED RECOMMENDATIONS
// ==========================================

/**
 * GET /api/ai/recommendations/destinations
 * Get personalized destination recommendations
 */
router.get('/recommendations/destinations', authenticate, async (req, res, next) => {
    try {
        // Get user's travel history
        const pastTrips = await db.query(
            `SELECT DISTINCT c.name as destination
             FROM trips t
             JOIN trip_stops ts ON t.id = ts.trip_id
             JOIN cities c ON ts.city_id = c.id
             WHERE t.user_id = ? AND t.status = 'completed'`,
            [req.user.userId]
        );

        const previousTrips = pastTrips.map(t => t.destination);

        const recommendations = await aiService.getDestinationRecommendations({
            previousTrips,
            interests: req.query.interests?.split(',') || [],
            budgetRange: req.query.budgetRange,
            preferredClimate: req.query.climate,
            travelStyle: req.query.style,
            avoidCrowds: req.query.avoidCrowds === 'true'
        });

        await logAIUsage(req.user.userId, 'destination_recommendations', req.query);

        res.json({
            success: true,
            data: recommendations
        });

    } catch (error) {
        console.error('AI Recommendations Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get recommendations'
        });
    }
});

/**
 * POST /api/ai/recommendations/activities
 * Get activity recommendations for a city
 */
router.post('/recommendations/activities',
    optionalAuth,
    body('city').notEmpty(),
    async (req, res, next) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ success: false, errors: errors.array() });
            }

            const recommendations = await aiService.getActivityRecommendations({
                city: req.body.city,
                country: req.body.country,
                interests: req.body.interests,
                budget: req.body.budget,
                duration: req.body.duration,
                travelersType: req.body.travelersType
            });

            if (req.user) {
                await logAIUsage(req.user.userId, 'activity_recommendations', req.body);
            }

            res.json({
                success: true,
                data: recommendations
            });

        } catch (error) {
            console.error('AI Activity Recommendations Error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to get activity recommendations'
            });
        }
    }
);

// ==========================================
// CONTENT GENERATION
// ==========================================

/**
 * POST /api/ai/content/trip-description
 * Generate trip description
 */
router.post('/content/trip-description',
    authenticate,
    body('name').notEmpty(),
    body('destinations').isArray({ min: 1 }),
    async (req, res, next) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ success: false, errors: errors.array() });
            }

            const description = await aiService.generateTripDescription({
                name: req.body.name,
                destinations: req.body.destinations,
                startDate: req.body.startDate,
                endDate: req.body.endDate,
                highlights: req.body.highlights,
                activities: req.body.activities
            });

            await logAIUsage(req.user.userId, 'trip_description', req.body);

            res.json({
                success: true,
                data: description
            });

        } catch (error) {
            console.error('AI Content Error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to generate description'
            });
        }
    }
);

/**
 * POST /api/ai/content/travel-tips
 * Generate travel tips for a destination
 */
router.post('/content/travel-tips',
    optionalAuth,
    body('destination').notEmpty(),
    async (req, res, next) => {
        try {
            const tips = await aiService.generateTravelTips(req.body.destination);

            if (req.user) {
                await logAIUsage(req.user.userId, 'travel_tips', req.body);
            }

            res.json({
                success: true,
                data: tips
            });

        } catch (error) {
            console.error('AI Tips Error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to generate travel tips'
            });
        }
    }
);

/**
 * POST /api/ai/content/social-caption
 * Generate social media caption
 */
router.post('/content/social-caption',
    authenticate,
    body('tripName').notEmpty(),
    body('destination').notEmpty(),
    async (req, res, next) => {
        try {
            const captions = await aiService.generateSocialCaption({
                tripName: req.body.tripName,
                destination: req.body.destination,
                highlights: req.body.highlights,
                platform: req.body.platform,
                mood: req.body.mood
            });

            await logAIUsage(req.user.userId, 'social_caption', req.body);

            res.json({
                success: true,
                data: captions
            });

        } catch (error) {
            console.error('AI Caption Error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to generate caption'
            });
        }
    }
);

// ==========================================
// CHAT ASSISTANT
// ==========================================

/**
 * POST /api/ai/chat
 * Chat with AI travel assistant
 */
router.post('/chat',
    authenticate,
    body('message').notEmpty().isLength({ max: 1000 }),
    async (req, res, next) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ success: false, errors: errors.array() });
            }

            // Get trip context if provided
            let tripContext = null;
            if (req.body.tripId) {
                const trip = await db.findOne(
                    `SELECT t.name, t.start_date, t.end_date, t.total_budget,
                            GROUP_CONCAT(c.name) as destinations
                     FROM trips t
                     LEFT JOIN trip_stops ts ON t.id = ts.trip_id
                     LEFT JOIN cities c ON ts.city_id = c.id
                     WHERE t.id = ? AND t.user_id = ?
                     GROUP BY t.id`,
                    [req.body.tripId, req.user.userId]
                );
                tripContext = trip;
            }

            const response = await aiService.chat(
                req.body.message,
                req.body.history || [],
                tripContext
            );

            await logAIUsage(req.user.userId, 'chat', { message: req.body.message.substring(0, 100) });

            res.json({
                success: true,
                data: response
            });

        } catch (error) {
            console.error('AI Chat Error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to process chat message'
            });
        }
    }
);

// ==========================================
// QUICK ACTIONS
// ==========================================

/**
 * POST /api/ai/quick/suggest-activities
 * Quick activity suggestions for trip planning
 */
router.post('/quick/suggest-activities',
    authenticate,
    body('tripId').isInt(),
    body('stopId').isInt(),
    async (req, res, next) => {
        try {
            // Get trip stop details
            const stop = await db.findOne(
                `SELECT ts.*, c.name as city_name, co.name as country_name
                 FROM trip_stops ts
                 JOIN cities c ON ts.city_id = c.id
                 JOIN countries co ON c.country_id = co.id
                 JOIN trips t ON ts.trip_id = t.id
                 WHERE ts.id = ? AND t.user_id = ?`,
                [req.body.stopId, req.user.userId]
            );

            if (!stop) {
                return res.status(404).json({
                    success: false,
                    message: 'Trip stop not found'
                });
            }

            // Calculate days in city
            const days = stop.arrival_date && stop.departure_date
                ? Math.ceil((new Date(stop.departure_date) - new Date(stop.arrival_date)) / (1000 * 60 * 60 * 24)) + 1
                : 3;

            const recommendations = await aiService.getActivityRecommendations({
                city: stop.city_name,
                country: stop.country_name,
                duration: `${days} days`,
                interests: req.body.interests,
                budget: req.body.budget
            });

            await logAIUsage(req.user.userId, 'quick_activities', { city: stop.city_name });

            res.json({
                success: true,
                data: {
                    ...recommendations,
                    city: stop.city_name,
                    tripStopId: stop.id
                }
            });

        } catch (error) {
            console.error('AI Quick Activities Error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to get activity suggestions'
            });
        }
    }
);

// ==========================================
// HELPER FUNCTIONS
// ==========================================

/**
 * Log AI usage for analytics
 */
async function logAIUsage(userId, action, data) {
    try {
        await db.insert(
            `INSERT INTO audit_logs (user_id, action, entity_type, new_values)
             VALUES (?, ?, 'ai_request', ?)`,
            [userId, `ai_${action}`, JSON.stringify(data)]
        );
    } catch (error) {
        console.error('Failed to log AI usage:', error);
    }
}

module.exports = router;
