/**
 * Socket.io Server Configuration
 * Real-time collaboration for GlobeTrotter
 */
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const db = require('./config/database');

let io;

/**
 * Initialize Socket.io with the Express server
 */
function initializeSocket(server) {
    io = new Server(server, {
        cors: {
            origin: process.env.FRONTEND_URL || 'http://localhost:2026',
            methods: ['GET', 'POST'],
            credentials: true
        },
        pingTimeout: 60000,
        pingInterval: 25000
    });

    // Authentication middleware for sockets
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth.token ||
                socket.handshake.headers.authorization?.split(' ')[1];

            if (!token) {
                return next(new Error('Authentication required'));
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Get user info
            const user = await db.findOne(
                'SELECT id, email, full_name FROM users WHERE id = ? AND is_active = TRUE',
                [decoded.userId]
            );

            if (!user) {
                return next(new Error('User not found'));
            }

            socket.user = {
                id: user.id,
                email: user.email,
                name: user.full_name
            };

            next();
        } catch (error) {
            console.error('Socket auth error:', error.message);
            next(new Error('Invalid token'));
        }
    });

    // Connection handler
    io.on('connection', (socket) => {
        console.log(`🔌 User connected: ${socket.user.name} (${socket.id})`);

        // Track connected users
        socket.emit('connected', {
            message: 'Connected to GlobeTrotter real-time server',
            user: socket.user
        });

        // ==========================================
        // TRIP ROOM MANAGEMENT
        // ==========================================

        /**
         * Join a trip room for real-time collaboration
         */
        socket.on('join_trip', async (tripId) => {
            try {
                // Verify user has access to this trip
                const hasAccess = await checkTripAccess(socket.user.id, tripId);

                if (!hasAccess) {
                    socket.emit('error', { message: 'Access denied to this trip' });
                    return;
                }

                const roomName = `trip:${tripId}`;
                socket.join(roomName);

                // Track which trip this socket is in
                socket.currentTrip = tripId;

                // Get other users in the room
                const roomSockets = await io.in(roomName).fetchSockets();
                const activeUsers = roomSockets.map(s => ({
                    id: s.user.id,
                    name: s.user.name,
                    socketId: s.id
                }));

                // Notify the user of successful join
                socket.emit('trip_joined', {
                    tripId,
                    activeUsers,
                    message: `Joined trip room`
                });

                // Notify others in the room
                socket.to(roomName).emit('user_joined', {
                    user: socket.user,
                    activeCount: activeUsers.length
                });

                console.log(`👥 ${socket.user.name} joined trip:${tripId}`);

            } catch (error) {
                console.error('Join trip error:', error);
                socket.emit('error', { message: 'Failed to join trip' });
            }
        });

        /**
         * Leave a trip room
         */
        socket.on('leave_trip', (tripId) => {
            const roomName = `trip:${tripId}`;
            socket.leave(roomName);
            socket.currentTrip = null;

            socket.to(roomName).emit('user_left', {
                user: socket.user
            });

            console.log(`👋 ${socket.user.name} left trip:${tripId}`);
        });

        // ==========================================
        // STOP EVENTS
        // ==========================================

        /**
         * Broadcast when a stop is added
         */
        socket.on('add_stop', async (data) => {
            const { tripId, stop } = data;

            if (!socket.currentTrip || socket.currentTrip !== tripId) {
                socket.emit('error', { message: 'Not in this trip room' });
                return;
            }

            // Broadcast to others in the room
            socket.to(`trip:${tripId}`).emit('stop_added', {
                stop,
                addedBy: socket.user
            });

            // Log the action
            await logCollaborationAction(tripId, socket.user.id, 'add_stop', stop);
        });

        /**
         * Broadcast when a stop is updated
         */
        socket.on('update_stop', async (data) => {
            const { tripId, stopId, updates } = data;

            socket.to(`trip:${tripId}`).emit('stop_updated', {
                stopId,
                updates,
                updatedBy: socket.user
            });

            await logCollaborationAction(tripId, socket.user.id, 'update_stop', { stopId, updates });
        });

        /**
         * Broadcast when a stop is deleted
         */
        socket.on('delete_stop', async (data) => {
            const { tripId, stopId } = data;

            socket.to(`trip:${tripId}`).emit('stop_deleted', {
                stopId,
                deletedBy: socket.user
            });

            await logCollaborationAction(tripId, socket.user.id, 'delete_stop', { stopId });
        });

        /**
         * Broadcast when stops are reordered
         */
        socket.on('reorder_stops', async (data) => {
            const { tripId, newOrder } = data;

            socket.to(`trip:${tripId}`).emit('stops_reordered', {
                newOrder,
                reorderedBy: socket.user
            });

            await logCollaborationAction(tripId, socket.user.id, 'reorder_stops', { newOrder });
        });

        // ==========================================
        // ACTIVITY EVENTS
        // ==========================================

        /**
         * Broadcast when an activity is added
         */
        socket.on('add_activity', async (data) => {
            const { tripId, stopId, activity } = data;

            socket.to(`trip:${tripId}`).emit('activity_added', {
                stopId,
                activity,
                addedBy: socket.user
            });

            await logCollaborationAction(tripId, socket.user.id, 'add_activity', { stopId, activity });
        });

        /**
         * Broadcast when an activity is updated
         */
        socket.on('update_activity', async (data) => {
            const { tripId, activityId, updates } = data;

            socket.to(`trip:${tripId}`).emit('activity_updated', {
                activityId,
                updates,
                updatedBy: socket.user
            });
        });

        /**
         * Broadcast when an activity is deleted
         */
        socket.on('delete_activity', async (data) => {
            const { tripId, activityId } = data;

            socket.to(`trip:${tripId}`).emit('activity_deleted', {
                activityId,
                deletedBy: socket.user
            });
        });

        // ==========================================
        // BUDGET EVENTS
        // ==========================================

        /**
         * Broadcast when budget is updated
         */
        socket.on('update_budget', async (data) => {
            const { tripId, budgetData } = data;

            socket.to(`trip:${tripId}`).emit('budget_updated', {
                budgetData,
                updatedBy: socket.user
            });
        });

        /**
         * Broadcast when expense is added
         */
        socket.on('add_expense', async (data) => {
            const { tripId, expense } = data;

            socket.to(`trip:${tripId}`).emit('expense_added', {
                expense,
                addedBy: socket.user
            });
        });

        // ==========================================
        // CURSOR/PRESENCE TRACKING
        // ==========================================

        /**
         * Track user's cursor/focus position
         */
        socket.on('cursor_move', (data) => {
            const { tripId, position, section } = data;

            socket.to(`trip:${tripId}`).emit('cursor_moved', {
                user: socket.user,
                position,
                section
            });
        });

        /**
         * User is typing indicator
         */
        socket.on('typing_start', (data) => {
            const { tripId, field } = data;

            socket.to(`trip:${tripId}`).emit('user_typing', {
                user: socket.user,
                field
            });
        });

        socket.on('typing_stop', (data) => {
            const { tripId, field } = data;

            socket.to(`trip:${tripId}`).emit('user_stopped_typing', {
                user: socket.user,
                field
            });
        });

        // ==========================================
        // CHAT MESSAGES
        // ==========================================

        /**
         * Send chat message in trip room
         */
        socket.on('chat_message', async (data) => {
            const { tripId, message } = data;

            const chatMessage = {
                id: Date.now(),
                user: socket.user,
                message,
                timestamp: new Date().toISOString()
            };

            // Broadcast to all in room including sender
            io.to(`trip:${tripId}`).emit('new_chat_message', chatMessage);
        });

        // ==========================================
        // DISCONNECTION
        // ==========================================

        socket.on('disconnect', (reason) => {
            console.log(`🔌 User disconnected: ${socket.user.name} (${reason})`);

            if (socket.currentTrip) {
                socket.to(`trip:${socket.currentTrip}`).emit('user_left', {
                    user: socket.user,
                    reason
                });
            }
        });

        // ==========================================
        // ERROR HANDLING
        // ==========================================

        socket.on('error', (error) => {
            console.error('Socket error:', error);
        });
    });

    console.log('✅ Socket.io initialized');
    return io;
}

/**
 * Check if user has access to a trip
 */
async function checkTripAccess(userId, tripId) {
    // Check if owner
    const isOwner = await db.findOne(
        'SELECT id FROM trips WHERE id = ? AND user_id = ?',
        [tripId, userId]
    );

    if (isOwner) return true;

    // Check if shared with user
    const isShared = await db.findOne(
        `SELECT id FROM shared_trips 
         WHERE trip_id = ? AND shared_with_user_id = ? AND is_accepted = TRUE`,
        [tripId, userId]
    );

    if (isShared) return true;

    // Check if trip is public
    const isPublic = await db.findOne(
        'SELECT id FROM trips WHERE id = ? AND is_public = TRUE',
        [tripId]
    );

    return !!isPublic;
}

/**
 * Log collaboration actions for audit trail
 */
async function logCollaborationAction(tripId, userId, action, data) {
    try {
        await db.insert(
            `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values)
             VALUES (?, ?, 'trip_collaboration', ?, ?)`,
            [userId, action, tripId, JSON.stringify(data)]
        );
    } catch (error) {
        console.error('Failed to log collaboration action:', error);
    }
}

/**
 * Get the Socket.io instance
 */
function getIO() {
    if (!io) {
        throw new Error('Socket.io not initialized');
    }
    return io;
}

/**
 * Emit to a specific trip room
 */
function emitToTrip(tripId, event, data) {
    if (io) {
        io.to(`trip:${tripId}`).emit(event, data);
    }
}

module.exports = {
    initializeSocket,
    getIO,
    emitToTrip
};
