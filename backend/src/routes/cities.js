/**
 * Cities Routes
 * Search and retrieve city information
 */
const express = require('express');
const router = express.Router();
const { query, param } = require('express-validator');

const db = require('../config/database');
const { optionalAuth } = require('../middleware/auth');

/**
 * GET /api/cities
 * Search cities with pagination and filters
 */
router.get('/', optionalAuth, async (req, res, next) => {
    try {
        const {
            search,
            country,
            cost_index,
            sort = 'popularity_score',
            order = 'DESC',
            page = 1,
            limit = 20
        } = req.query;

        const offset = (page - 1) * limit;
        let whereConditions = ['c.is_active = TRUE'];
        const params = [];

        // Search by name
        if (search) {
            whereConditions.push('(c.name LIKE ? OR c.description LIKE ?)');
            params.push(`%${search}%`, `%${search}%`);
        }

        // Filter by country
        if (country) {
            whereConditions.push('co.code = ?');
            params.push(country.toUpperCase());
        }

        // Filter by cost index
        if (cost_index) {
            whereConditions.push('c.cost_index = ?');
            params.push(parseInt(cost_index));
        }

        const whereClause = whereConditions.length > 0
            ? 'WHERE ' + whereConditions.join(' AND ')
            : '';

        // Allowed sort columns
        const allowedSorts = ['popularity_score', 'name', 'cost_index'];
        const sortColumn = allowedSorts.includes(sort) ? sort : 'popularity_score';
        const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

        const cities = await db.query(
            `SELECT 
                c.id, c.name, c.state_province, c.latitude, c.longitude,
                c.timezone, c.cost_index, c.popularity_score, c.description,
                c.image_url,
                co.code as country_code, co.name as country_name,
                co.currency_code, co.currency_symbol,
                (SELECT COUNT(*) FROM activities a WHERE a.city_id = c.id AND a.is_active = TRUE) as activity_count
             FROM cities c
             JOIN countries co ON c.country_id = co.id
             ${whereClause}
             ORDER BY c.${sortColumn} ${sortOrder}
             LIMIT ? OFFSET ?`,
            [...params, parseInt(limit), parseInt(offset)]
        );

        // Get total count
        const countResult = await db.findOne(
            `SELECT COUNT(*) as total 
             FROM cities c
             JOIN countries co ON c.country_id = co.id
             ${whereClause}`,
            params
        );

        res.json({
            success: true,
            data: {
                cities,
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
 * GET /api/cities/popular
 * Get most popular cities
 */
router.get('/popular', async (req, res, next) => {
    try {
        const { limit = 10 } = req.query;

        const cities = await db.query(
            `SELECT 
                c.id, c.name, c.image_url, c.popularity_score, c.cost_index,
                co.code as country_code, co.name as country_name,
                (SELECT COUNT(*) FROM trip_stops ts WHERE ts.city_id = c.id) as trip_count
             FROM cities c
             JOIN countries co ON c.country_id = co.id
             WHERE c.is_active = TRUE
             ORDER BY c.popularity_score DESC
             LIMIT ?`,
            [parseInt(limit)]
        );

        res.json({
            success: true,
            data: cities
        });

    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/cities/:id
 * Get city details with activities
 */
router.get('/:id', optionalAuth, async (req, res, next) => {
    try {
        const cityId = req.params.id;

        const city = await db.findOne(
            `SELECT 
                c.*, 
                co.code as country_code, co.name as country_name,
                co.currency_code, co.currency_symbol
             FROM cities c
             JOIN countries co ON c.country_id = co.id
             WHERE c.id = ? AND c.is_active = TRUE`,
            [cityId]
        );

        if (!city) {
            return res.status(404).json({
                success: false,
                message: 'City not found'
            });
        }

        // Get activity counts by category
        const activityStats = await db.query(
            `SELECT 
                ac.id, ac.name, ac.icon, ac.color,
                COUNT(a.id) as count
             FROM activity_categories ac
             LEFT JOIN activities a ON ac.id = a.category_id AND a.city_id = ? AND a.is_active = TRUE
             GROUP BY ac.id
             ORDER BY count DESC`,
            [cityId]
        );

        // Get top-rated activities
        const topActivities = await db.query(
            `SELECT 
                a.id, a.name, a.description, a.image_url, a.duration_minutes,
                a.cost_range_min, a.cost_range_max, a.rating_average, a.review_count,
                ac.name as category_name, ac.icon as category_icon
             FROM activities a
             JOIN activity_categories ac ON a.category_id = ac.id
             WHERE a.city_id = ? AND a.is_active = TRUE
             ORDER BY a.rating_average DESC, a.review_count DESC
             LIMIT 6`,
            [cityId]
        );

        // Check if user has favorited this city
        let isFavorite = false;
        if (req.user) {
            const favorite = await db.findOne(
                'SELECT id FROM user_favorites WHERE user_id = ? AND city_id = ?',
                [req.user.userId, cityId]
            );
            isFavorite = !!favorite;
        }

        res.json({
            success: true,
            data: {
                ...city,
                activityStats,
                topActivities,
                isFavorite
            }
        });

    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/cities/:id/activities
 * Get all activities for a city
 */
router.get('/:id/activities', async (req, res, next) => {
    try {
        const cityId = req.params.id;
        const {
            category,
            min_rating,
            max_cost,
            sort = 'rating_average',
            order = 'DESC',
            page = 1,
            limit = 20
        } = req.query;

        const offset = (page - 1) * limit;
        let whereConditions = ['a.city_id = ?', 'a.is_active = TRUE'];
        const params = [cityId];

        // Filter by category
        if (category) {
            whereConditions.push('ac.name = ?');
            params.push(category);
        }

        // Filter by minimum rating
        if (min_rating) {
            whereConditions.push('a.rating_average >= ?');
            params.push(parseFloat(min_rating));
        }

        // Filter by max cost
        if (max_cost) {
            whereConditions.push('a.cost_range_max <= ?');
            params.push(parseFloat(max_cost));
        }

        const whereClause = 'WHERE ' + whereConditions.join(' AND ');

        const activities = await db.query(
            `SELECT 
                a.*, 
                ac.name as category_name, ac.icon as category_icon, ac.color as category_color
             FROM activities a
             JOIN activity_categories ac ON a.category_id = ac.id
             ${whereClause}
             ORDER BY a.${sort === 'cost' ? 'cost_range_min' : 'rating_average'} ${order}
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
 * GET /api/cities/countries
 * Get all countries with city counts
 */
router.get('/meta/countries', async (req, res, next) => {
    try {
        const countries = await db.query(
            `SELECT 
                co.id, co.code, co.name, co.currency_code, co.currency_symbol,
                COUNT(c.id) as city_count
             FROM countries co
             LEFT JOIN cities c ON co.id = c.country_id AND c.is_active = TRUE
             GROUP BY co.id
             HAVING city_count > 0
             ORDER BY co.name`
        );

        res.json({
            success: true,
            data: countries
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
