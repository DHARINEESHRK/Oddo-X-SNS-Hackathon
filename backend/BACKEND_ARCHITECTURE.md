# 🌍 GlobeTrotter Backend Architecture

> **Complete Backend Reference Guide**  
> Node.js + Express.js + MySQL  
> Version 2.0.0 | January 2026

---

## 📁 Project Structure

```
backend/
├── database/
│   ├── schema.sql          # Complete MySQL schema (536 lines)
│   └── seed.sql            # Sample data for development
├── src/
│   ├── config/
│   │   └── database.js     # MySQL connection pool
│   ├── middleware/
│   │   ├── auth.js         # JWT authentication
│   │   ├── errorHandler.js # Global error handling
│   │   └── logger.js       # Request logging
│   ├── routes/
│   │   ├── auth.js         # Authentication endpoints
│   │   ├── users.js        # User management
│   │   ├── trips.js        # Trip CRUD operations
│   │   ├── cities.js       # City search & data
│   │   ├── activities.js   # Activity search & data
│   │   ├── budgets.js      # Budget & expense tracking
│   │   ├── shares.js       # Trip sharing
│   │   ├── community.js    # Social features
│   │   └── ai.js           # AI-powered features
│   ├── services/
│   │   ├── aiService.js    # Google Gemini integration
│   │   └── emailService.js # Email notifications
│   └── server.js           # Express app entry point
├── uploads/                 # User uploads
├── .env                     # Environment variables
└── package.json
```

---

## 🗄️ 1. MySQL Database Schema

### Core Tables Overview

| Table | Description | Key Relationships |
|-------|-------------|-------------------|
| `users` | User accounts | - |
| `trips` | Travel itineraries | → users |
| `trip_stops` | Cities within trips | → trips, cities |
| `trip_activities` | Activities at each stop | → trip_stops, activities |
| `cities` | Reference city data | → countries |
| `activities` | Things to do | → cities, activity_categories |
| `budgets` | Budget categories per trip | → trips |
| `expenses` | Individual expense records | → trips, budgets |
| `shared_trips` | Trip sharing permissions | → trips, users |

### Complete CREATE TABLE Statements

```sql
-- =====================================================
-- GlobeTrotter MySQL Database Schema
-- =====================================================

CREATE DATABASE IF NOT EXISTS globetrotter_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE globetrotter_db;

-- =====================================================
-- 1. USERS TABLE
-- =====================================================
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    bio TEXT,
    profile_picture_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    is_admin BOOLEAN DEFAULT FALSE,
    email_verified BOOLEAN DEFAULT FALSE,
    email_verification_token VARCHAR(100),
    password_reset_token VARCHAR(100),
    password_reset_expires DATETIME,
    last_login DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_email (email),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB;

-- =====================================================
-- 2. REFRESH TOKENS TABLE (JWT Authentication)
-- =====================================================
CREATE TABLE refresh_tokens (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    token VARCHAR(500) NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_token (token(255)),
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB;

-- =====================================================
-- 3. COUNTRIES TABLE
-- =====================================================
CREATE TABLE countries (
    id INT PRIMARY KEY AUTO_INCREMENT,
    code CHAR(2) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    currency_code CHAR(3),
    currency_symbol VARCHAR(5),
    
    INDEX idx_code (code)
) ENGINE=InnoDB;

-- =====================================================
-- 4. CITIES TABLE
-- =====================================================
CREATE TABLE cities (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    country_id INT NOT NULL,
    state_province VARCHAR(100),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    timezone VARCHAR(50),
    cost_index TINYINT CHECK (cost_index BETWEEN 1 AND 5),
    popularity_score INT DEFAULT 0,
    description TEXT,
    image_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (country_id) REFERENCES countries(id),
    INDEX idx_name (name),
    INDEX idx_country (country_id),
    INDEX idx_popularity (popularity_score DESC),
    FULLTEXT INDEX ft_city_search (name, description)
) ENGINE=InnoDB;

-- =====================================================
-- 5. ACTIVITY CATEGORIES TABLE
-- =====================================================
CREATE TABLE activity_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    icon VARCHAR(50),
    color VARCHAR(20),
    description VARCHAR(255)
) ENGINE=InnoDB;

-- =====================================================
-- 6. ACTIVITIES TABLE
-- =====================================================
CREATE TABLE activities (
    id INT PRIMARY KEY AUTO_INCREMENT,
    city_id INT NOT NULL,
    category_id INT NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    address VARCHAR(500),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    duration_minutes INT DEFAULT 60,
    cost_range_min DECIMAL(10, 2) DEFAULT 0,
    cost_range_max DECIMAL(10, 2) DEFAULT 0,
    currency_code CHAR(3) DEFAULT 'USD',
    image_url VARCHAR(500),
    website_url VARCHAR(500),
    phone VARCHAR(30),
    opening_hours JSON,
    rating_average DECIMAL(2, 1) DEFAULT 0,
    review_count INT DEFAULT 0,
    is_must_see BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES activity_categories(id),
    INDEX idx_city (city_id),
    INDEX idx_category (category_id),
    INDEX idx_rating (rating_average DESC),
    FULLTEXT INDEX ft_activity_search (name, description)
) ENGINE=InnoDB;

-- =====================================================
-- 7. TRIPS TABLE
-- =====================================================
CREATE TABLE trips (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    start_date DATE,
    end_date DATE,
    total_budget DECIMAL(12, 2) DEFAULT 0,
    currency_code CHAR(3) DEFAULT 'USD',
    is_public BOOLEAN DEFAULT FALSE,           -- For shareable links
    cover_image_url VARCHAR(500),
    status ENUM('draft', 'planning', 'booked', 'ongoing', 'completed', 'archived') DEFAULT 'draft',
    traveler_count INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_status (status),
    INDEX idx_dates (start_date, end_date),
    INDEX idx_public (is_public)
) ENGINE=InnoDB;

-- =====================================================
-- 8. TRIP STOPS TABLE (Cities within a trip)
-- =====================================================
CREATE TABLE trip_stops (
    id INT PRIMARY KEY AUTO_INCREMENT,
    trip_id INT NOT NULL,
    city_id INT NOT NULL,
    arrival_date DATE,
    departure_date DATE,
    order_index INT NOT NULL DEFAULT 0,
    accommodation_name VARCHAR(200),
    accommodation_address VARCHAR(500),
    accommodation_budget DECIMAL(10, 2) DEFAULT 0,
    transport_mode VARCHAR(50),
    transport_budget DECIMAL(10, 2) DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    FOREIGN KEY (city_id) REFERENCES cities(id),
    INDEX idx_trip (trip_id),
    INDEX idx_order (trip_id, order_index)
) ENGINE=InnoDB;

-- =====================================================
-- 9. TRIP ACTIVITIES TABLE
-- =====================================================
CREATE TABLE trip_activities (
    id INT PRIMARY KEY AUTO_INCREMENT,
    trip_stop_id INT NOT NULL,
    activity_id INT,                           -- NULL for custom activities
    custom_activity_name VARCHAR(200),
    scheduled_date DATE,
    scheduled_time TIME,
    duration_minutes INT,
    estimated_cost DECIMAL(10, 2) DEFAULT 0,
    actual_cost DECIMAL(10, 2),
    order_index INT DEFAULT 0,
    notes TEXT,
    status ENUM('planned', 'booked', 'completed', 'cancelled') DEFAULT 'planned',
    booking_reference VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (trip_stop_id) REFERENCES trip_stops(id) ON DELETE CASCADE,
    FOREIGN KEY (activity_id) REFERENCES activities(id) ON DELETE SET NULL,
    INDEX idx_stop (trip_stop_id),
    INDEX idx_date (scheduled_date)
) ENGINE=InnoDB;

-- =====================================================
-- 10. BUDGETS TABLE (Categories per trip)
-- =====================================================
CREATE TABLE budgets (
    id INT PRIMARY KEY AUTO_INCREMENT,
    trip_id INT NOT NULL,
    category ENUM('transport', 'accommodation', 'food', 'activities', 'shopping', 'emergency', 'misc') NOT NULL,
    allocated_amount DECIMAL(12, 2) DEFAULT 0,
    spent_amount DECIMAL(12, 2) DEFAULT 0,
    currency_code CHAR(3) DEFAULT 'USD',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    UNIQUE KEY uk_trip_category (trip_id, category),
    INDEX idx_trip (trip_id)
) ENGINE=InnoDB;

-- =====================================================
-- 11. EXPENSES TABLE (Individual expense tracking)
-- =====================================================
CREATE TABLE expenses (
    id INT PRIMARY KEY AUTO_INCREMENT,
    trip_id INT NOT NULL,
    budget_id INT,
    trip_activity_id INT,
    description VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    currency_code CHAR(3) DEFAULT 'USD',
    expense_date DATE NOT NULL,
    payment_method VARCHAR(50),
    receipt_url VARCHAR(500),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    FOREIGN KEY (budget_id) REFERENCES budgets(id) ON DELETE SET NULL,
    FOREIGN KEY (trip_activity_id) REFERENCES trip_activities(id) ON DELETE SET NULL,
    INDEX idx_trip (trip_id),
    INDEX idx_date (expense_date)
) ENGINE=InnoDB;

-- =====================================================
-- 12. SHARED TRIPS TABLE
-- =====================================================
CREATE TABLE shared_trips (
    id INT PRIMARY KEY AUTO_INCREMENT,
    trip_id INT NOT NULL,
    shared_by_user_id INT NOT NULL,
    shared_with_user_id INT,
    shared_with_email VARCHAR(255),
    permission_level ENUM('view', 'comment', 'edit') DEFAULT 'view',
    share_token VARCHAR(100) UNIQUE,           -- For public shareable links
    message TEXT,
    is_accepted BOOLEAN DEFAULT FALSE,
    expires_at DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    FOREIGN KEY (shared_by_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (shared_with_user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_trip (trip_id),
    INDEX idx_token (share_token),
    INDEX idx_shared_with_email (shared_with_email)
) ENGINE=InnoDB;

-- =====================================================
-- VIEWS
-- =====================================================

-- Trip summary view with aggregated data
CREATE VIEW v_trip_summary AS
SELECT 
    t.id,
    t.user_id,
    t.name,
    t.start_date,
    t.end_date,
    t.status,
    t.total_budget,
    t.traveler_count,
    DATEDIFF(t.end_date, t.start_date) + 1 AS duration_days,
    COUNT(DISTINCT ts.id) AS stop_count,
    COUNT(DISTINCT ta.id) AS activity_count,
    COALESCE(SUM(b.spent_amount), 0) AS total_spent
FROM trips t
LEFT JOIN trip_stops ts ON t.id = ts.trip_id
LEFT JOIN trip_activities ta ON ts.id = ta.trip_stop_id
LEFT JOIN budgets b ON t.id = b.trip_id
GROUP BY t.id;
```

---

## 🔧 2. Core Express.js Application

### Server Entry Point (`server.js`)

```javascript
/**
 * GlobeTrotter Backend - Main Server Entry Point
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

// Import routes
const authRoutes = require('./routes/auth');
const tripRoutes = require('./routes/trips');
const budgetRoutes = require('./routes/budgets');
const cityRoutes = require('./routes/cities');
const aiRoutes = require('./routes/ai');

// Import middleware
const { errorHandler, notFound } = require('./middleware/errorHandler');
const db = require('./config/database');

const app = express();
const PORT = process.env.PORT || 5000;

// ===================
// MIDDLEWARE
// ===================

// Security headers
app.use(helmet());

// CORS configuration
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:2026',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests per window
    message: { success: false, message: 'Too many requests' }
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ===================
// API ROUTES
// ===================

app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'GlobeTrotter API is running',
        timestamp: new Date().toISOString()
    });
});

app.use('/api/auth', authRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/cities', cityRoutes);
app.use('/api/ai', aiRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start server
async function startServer() {
    try {
        await db.testConnection();
        console.log('✅ Database connected');
        
        app.listen(PORT, () => {
            console.log(`🌍 GlobeTrotter API running on port ${PORT}`);
        });
    } catch (error) {
        console.error('❌ Failed to start:', error.message);
        process.exit(1);
    }
}

startServer();
```

### Database Connection (`config/database.js`)

```javascript
/**
 * MySQL Connection Pool with Helper Functions
 */
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'globetrotter_db',
    connectionLimit: 10,
    waitForConnections: true,
    queueLimit: 0
});

// Test connection
async function testConnection() {
    const connection = await pool.getConnection();
    console.log('Database connection established');
    connection.release();
    return true;
}

// Execute query with parameterized statements (SQL injection safe)
async function query(sql, params = []) {
    const [results] = await pool.execute(sql, params);
    return results;
}

// Get single row
async function findOne(sql, params = []) {
    const results = await query(sql, params);
    return results[0] || null;
}

// Insert and return ID
async function insert(sql, params = []) {
    const [result] = await pool.execute(sql, params);
    return result.insertId;
}

// Update and return affected rows
async function update(sql, params = []) {
    const [result] = await pool.execute(sql, params);
    return result.affectedRows;
}

// Transaction support
async function transaction(callback) {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const result = await callback(connection);
        await connection.commit();
        return result;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

module.exports = { pool, query, findOne, insert, update, transaction, testConnection };
```

### Authentication Middleware (`middleware/auth.js`)

```javascript
/**
 * JWT Authentication Middleware
 */
const jwt = require('jsonwebtoken');

/**
 * Require valid JWT token
 */
function authenticate(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Access token required'
            });
        }

        const token = authHeader.split(' ')[1];

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = decoded; // Contains { userId, email }
            next();
        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                return res.status(401).json({
                    success: false,
                    message: 'Token expired',
                    code: 'TOKEN_EXPIRED'
                });
            }
            return res.status(401).json({
                success: false,
                message: 'Invalid token'
            });
        }
    } catch (error) {
        next(error);
    }
}

/**
 * Optional auth - attach user if present, but don't require
 */
function optionalAuth(req, res, next) {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        try {
            req.user = jwt.verify(token, process.env.JWT_SECRET);
        } catch {
            req.user = null;
        }
    } else {
        req.user = null;
    }
    next();
}

/**
 * Require admin role
 */
function requireAdmin(req, res, next) {
    if (!req.user || !req.user.isAdmin) {
        return res.status(403).json({
            success: false,
            message: 'Admin access required'
        });
    }
    next();
}

module.exports = { authenticate, optionalAuth, requireAdmin };
```

---

## 🔑 3. Key API Endpoints

### POST /api/auth/register - User Registration

```javascript
/**
 * User Registration with Password Hashing
 */
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');

const registerValidation = [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 8 }).matches(/\d/),
    body('full_name').trim().isLength({ min: 2, max: 100 })
];

router.post('/register', registerValidation, async (req, res, next) => {
    try {
        // Validate input
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { email, password, full_name } = req.body;

        // Check existing user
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

        // Hash password with bcrypt (10 rounds)
        const passwordHash = await bcrypt.hash(password, 10);

        // Create user
        const userId = await db.insert(
            `INSERT INTO users (email, password_hash, full_name, email_verification_token)
             VALUES (?, ?, ?, ?)`,
            [email, passwordHash, full_name, uuidv4()]
        );

        // Generate JWT tokens
        const tokens = generateTokens({ id: userId, email });

        // Store refresh token
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);
        
        await db.insert(
            'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
            [userId, tokens.refreshToken, expiresAt]
        );

        // Response
        res.status(201).json({
            success: true,
            message: 'Registration successful',
            data: {
                user: { id: userId, email, full_name },
                accessToken: tokens.accessToken,
                refreshToken: tokens.refreshToken
            }
        });

    } catch (error) {
        next(error);
    }
});

// Token generation helper
function generateTokens(user) {
    const accessToken = jwt.sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: '15m' }
    );

    const refreshToken = jwt.sign(
        { userId: user.id, tokenId: uuidv4() },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: '7d' }
    );

    return { accessToken, refreshToken };
}
```

### POST /api/trips - Create Trip (JWT Required)

```javascript
/**
 * Create a New Trip
 */
router.post('/', authenticate, tripValidation, async (req, res, next) => {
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

        // Create trip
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

        // Auto-create budget categories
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
```

### GET /api/budgets/trip/:tripId - Budget Overview

```javascript
/**
 * Get Complete Budget Overview for a Trip
 */
router.get('/trip/:tripId', authenticate, async (req, res, next) => {
    try {
        const tripId = req.params.tripId;

        // Verify ownership
        const trip = await db.findOne(
            'SELECT id, total_budget, currency_code FROM trips WHERE id = ? AND user_id = ?',
            [tripId, req.user.userId]
        );

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: 'Trip not found'
            });
        }

        // Get budget categories
        const categories = await db.query(
            'SELECT * FROM budgets WHERE trip_id = ?',
            [tripId]
        );

        // Get totals
        const totals = await db.findOne(
            `SELECT 
                COALESCE(SUM(allocated_amount), 0) as total_allocated,
                COALESCE(SUM(spent_amount), 0) as total_spent
             FROM budgets WHERE trip_id = ?`,
            [tripId]
        );

        // Get daily spending
        const dailySpending = await db.query(
            `SELECT 
                expense_date,
                SUM(amount) as daily_total,
                COUNT(*) as expense_count
             FROM expenses
             WHERE trip_id = ?
             GROUP BY expense_date
             ORDER BY expense_date`,
            [tripId]
        );

        res.json({
            success: true,
            data: {
                trip_budget: trip.total_budget,
                currency: trip.currency_code,
                categories,
                totals: {
                    ...totals,
                    remaining: trip.total_budget - totals.total_spent,
                    percentUsed: trip.total_budget > 0
                        ? Math.round((totals.total_spent / trip.total_budget) * 100)
                        : 0
                },
                dailySpending
            }
        });

    } catch (error) {
        next(error);
    }
});
```

---

## 💼 4. Critical Business Logic Function

### `calculateTripBudget(tripId)` - Full Budget Breakdown

```javascript
/**
 * Calculate complete budget breakdown for a trip
 * Aggregates all costs from stops, activities, and expenses
 * 
 * @param {number} tripId - Trip ID
 * @returns {object} Structured budget breakdown
 */
async function calculateTripBudget(tripId) {
    const db = require('./config/database');

    // Get trip details
    const trip = await db.findOne(
        `SELECT id, name, total_budget, currency_code, start_date, end_date,
                DATEDIFF(end_date, start_date) + 1 as duration_days
         FROM trips WHERE id = ?`,
        [tripId]
    );

    if (!trip) {
        throw new Error('Trip not found');
    }

    // Get budget categories with allocated/spent
    const categories = await db.query(
        `SELECT 
            category,
            allocated_amount,
            spent_amount,
            CASE WHEN allocated_amount > 0 
                THEN ROUND((spent_amount / allocated_amount) * 100, 1)
                ELSE 0 
            END as percent_used
         FROM budgets WHERE trip_id = ?`,
        [tripId]
    );

    // Calculate accommodation costs from trip_stops
    const accommodationCosts = await db.findOne(
        `SELECT COALESCE(SUM(accommodation_budget), 0) as total
         FROM trip_stops WHERE trip_id = ?`,
        [tripId]
    );

    // Calculate transport costs from trip_stops
    const transportCosts = await db.findOne(
        `SELECT COALESCE(SUM(transport_budget), 0) as total
         FROM trip_stops WHERE trip_id = ?`,
        [tripId]
    );

    // Calculate estimated activity costs
    const activityCosts = await db.findOne(
        `SELECT COALESCE(SUM(ta.estimated_cost), 0) as estimated,
                COALESCE(SUM(ta.actual_cost), 0) as actual
         FROM trip_activities ta
         JOIN trip_stops ts ON ta.trip_stop_id = ts.id
         WHERE ts.trip_id = ?`,
        [tripId]
    );

    // Get actual expenses by category
    const expensesByCategory = await db.query(
        `SELECT 
            b.category,
            COALESCE(SUM(e.amount), 0) as total_spent,
            COUNT(e.id) as expense_count
         FROM budgets b
         LEFT JOIN expenses e ON b.id = e.budget_id
         WHERE b.trip_id = ?
         GROUP BY b.category`,
        [tripId]
    );

    // Get spending by day
    const dailyBreakdown = await db.query(
        `SELECT 
            e.expense_date as date,
            b.category,
            SUM(e.amount) as amount
         FROM expenses e
         LEFT JOIN budgets b ON e.budget_id = b.id
         WHERE e.trip_id = ?
         GROUP BY e.expense_date, b.category
         ORDER BY e.expense_date`,
        [tripId]
    );

    // Calculate totals
    const totalAllocated = categories.reduce((sum, c) => sum + parseFloat(c.allocated_amount || 0), 0);
    const totalSpent = categories.reduce((sum, c) => sum + parseFloat(c.spent_amount || 0), 0);
    const totalEstimated = parseFloat(accommodationCosts.total) + 
                           parseFloat(transportCosts.total) + 
                           parseFloat(activityCosts.estimated);

    // Build result
    return {
        tripId: trip.id,
        tripName: trip.name,
        currency: trip.currency_code,
        duration: trip.duration_days,

        // Overall summary
        summary: {
            totalBudget: parseFloat(trip.total_budget),
            totalAllocated,
            totalEstimated,
            totalSpent,
            remaining: parseFloat(trip.total_budget) - totalSpent,
            percentUsed: trip.total_budget > 0 
                ? Math.round((totalSpent / trip.total_budget) * 100) 
                : 0,
            dailyAverage: trip.duration_days > 0 
                ? Math.round(totalSpent / trip.duration_days) 
                : 0,
            isOverBudget: totalSpent > parseFloat(trip.total_budget)
        },

        // Breakdown by category
        byCategory: categories.map(cat => ({
            category: cat.category,
            allocated: parseFloat(cat.allocated_amount),
            spent: parseFloat(cat.spent_amount),
            remaining: parseFloat(cat.allocated_amount) - parseFloat(cat.spent_amount),
            percentUsed: parseFloat(cat.percent_used)
        })),

        // Estimated costs from itinerary
        estimatedFromItinerary: {
            accommodation: parseFloat(accommodationCosts.total),
            transport: parseFloat(transportCosts.total),
            activities: parseFloat(activityCosts.estimated),
            activitiesActual: parseFloat(activityCosts.actual),
            total: totalEstimated
        },

        // Expenses by category
        expensesByCategory: expensesByCategory.map(e => ({
            category: e.category,
            totalSpent: parseFloat(e.total_spent),
            expenseCount: e.expense_count
        })),

        // Daily breakdown for charts
        dailyBreakdown: processDailyBreakdown(dailyBreakdown),

        // Alerts
        alerts: generateBudgetAlerts(categories, trip.total_budget, totalSpent)
    };
}

/**
 * Process daily breakdown for chart display
 */
function processDailyBreakdown(data) {
    const byDate = {};
    
    data.forEach(row => {
        const dateKey = row.date ? row.date.toISOString().split('T')[0] : 'unscheduled';
        if (!byDate[dateKey]) {
            byDate[dateKey] = { date: dateKey, total: 0, categories: {} };
        }
        byDate[dateKey].categories[row.category] = parseFloat(row.amount);
        byDate[dateKey].total += parseFloat(row.amount);
    });
    
    return Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Generate budget alerts based on spending patterns
 */
function generateBudgetAlerts(categories, totalBudget, totalSpent) {
    const alerts = [];
    
    // Overall budget alert
    const overallPercent = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
    if (overallPercent > 100) {
        alerts.push({
            type: 'danger',
            category: 'overall',
            message: `You've exceeded your total budget by ${Math.round(overallPercent - 100)}%`
        });
    } else if (overallPercent > 80) {
        alerts.push({
            type: 'warning',
            category: 'overall',
            message: `You've used ${Math.round(overallPercent)}% of your total budget`
        });
    }
    
    // Category-specific alerts
    categories.forEach(cat => {
        const allocated = parseFloat(cat.allocated_amount);
        const spent = parseFloat(cat.spent_amount);
        
        if (allocated > 0 && spent > allocated) {
            alerts.push({
                type: 'danger',
                category: cat.category,
                message: `${cat.category} is over budget by ${((spent - allocated) / allocated * 100).toFixed(0)}%`
            });
        } else if (allocated > 0 && spent / allocated > 0.9) {
            alerts.push({
                type: 'warning',
                category: cat.category,
                message: `${cat.category} is at ${((spent / allocated) * 100).toFixed(0)}% of allocated budget`
            });
        }
    });
    
    return alerts;
}

module.exports = { calculateTripBudget };
```

### Using the Budget Calculator in a Route

```javascript
const { calculateTripBudget } = require('../services/budgetService');

/**
 * GET /api/trips/:id/budget/calculate
 * Get fully calculated budget breakdown
 */
router.get('/:id/budget/calculate', authenticate, async (req, res, next) => {
    try {
        const tripId = req.params.id;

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

        const budgetBreakdown = await calculateTripBudget(tripId);

        res.json({
            success: true,
            data: budgetBreakdown
        });

    } catch (error) {
        next(error);
    }
});
```

---

## 🔐 Environment Variables (`.env`)

```env
# Server
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:2026

# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=globetrotter_db
DB_CONNECTION_LIMIT=10

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_REFRESH_SECRET=your-refresh-secret-key-change-this
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Password Hashing
BCRYPT_ROUNDS=10

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# AI (Google Gemini)
GEMINI_API_KEY=your-gemini-api-key

# Email (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

---

## 📋 API Response Structure

All endpoints follow this consistent structure:

### Success Response
```json
{
    "success": true,
    "message": "Operation completed",
    "data": { ... }
}
```

### Error Response
```json
{
    "success": false,
    "message": "Error description",
    "errors": [ ... ],  // Validation errors (optional)
    "code": "ERROR_CODE" // Machine-readable code (optional)
}
```

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
cd backend
npm install

# 2. Set up environment
cp .env.example .env
# Edit .env with your database credentials

# 3. Create database
npm run db:setup

# 4. Start development server
npm run dev
```

---

## 📚 Additional Resources

- **Full Schema**: `database/schema.sql`
- **Seed Data**: `database/seed.sql`
- **AI Service**: `src/services/aiService.js` (Google Gemini integration)
- **All Routes**: `src/routes/*.js`

---

*Generated for GlobeTrotter Hackathon Project - January 2026*
