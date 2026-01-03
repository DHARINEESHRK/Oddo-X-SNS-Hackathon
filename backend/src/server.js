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
const userRoutes = require('./routes/users');
const tripRoutes = require('./routes/trips');
const cityRoutes = require('./routes/cities');
const activityRoutes = require('./routes/activities');
const budgetRoutes = require('./routes/budgets');
const shareRoutes = require('./routes/shares');
const communityRoutes = require('./routes/community');
const aiRoutes = require('./routes/ai');

// Import middleware
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { requestLogger } = require('./middleware/logger');

// Import database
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
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    message: {
        success: false,
        message: 'Too many requests, please try again later.'
    }
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging
app.use(requestLogger);

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ===================
// ROUTES
// ===================

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'GlobeTrotter API is running',
        timestamp: new Date().toISOString(),
        version: '2.0.0',
        features: {
            ai: !!process.env.GEMINI_API_KEY
        }
    });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/cities', cityRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/shares', shareRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/ai', aiRoutes);

// ===================
// ERROR HANDLING
// ===================

// 404 handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

// ===================
// SERVER START WITH SOCKET.IO
// ===================

const http = require('http');
const { initializeSocket } = require('./socket');

async function startServer() {
    try {
        // Test database connection
        await db.testConnection();
        console.log('✅ Database connected successfully');

        // Create HTTP server
        const server = http.createServer(app);

        // Initialize Socket.io
        initializeSocket(server);

        // Start server
        server.listen(PORT, () => {
            console.log(`
╔════════════════════════════════════════════╗
║   🌍 GlobeTrotter API Server Started!      ║
╠════════════════════════════════════════════╣
║   Environment: ${process.env.NODE_ENV || 'development'}
║   Port: ${PORT}
║   API URL: http://localhost:${PORT}/api
║   Socket.io: Enabled ✓
╚════════════════════════════════════════════╝
            `);
        });

        return server;
    } catch (error) {
        console.error('❌ Failed to start server:', error.message);
        process.exit(1);
    }
}

startServer();

// Graceful shutdown
process.on('SIGTERM', async () => {
    console.log('SIGTERM received. Shutting down gracefully...');
    await db.pool.end();
    process.exit(0);
});

module.exports = app;

