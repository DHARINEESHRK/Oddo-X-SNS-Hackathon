/**
 * useTripSocket - React Hook for Real-Time Trip Collaboration
 * Connects to Socket.io server and manages trip room events
 */
import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

interface User {
    id: number;
    name: string;
    email: string;
}

interface ActiveUser {
    id: number;
    name: string;
    socketId: string;
}

interface ChatMessage {
    id: number;
    user: User;
    message: string;
    timestamp: string;
}

interface SocketEvents {
    onStopAdded?: (data: { stop: any; addedBy: User }) => void;
    onStopUpdated?: (data: { stopId: number; updates: any; updatedBy: User }) => void;
    onStopDeleted?: (data: { stopId: number; deletedBy: User }) => void;
    onStopsReordered?: (data: { newOrder: any[]; reorderedBy: User }) => void;
    onActivityAdded?: (data: { stopId: number; activity: any; addedBy: User }) => void;
    onActivityUpdated?: (data: { activityId: number; updates: any; updatedBy: User }) => void;
    onActivityDeleted?: (data: { activityId: number; deletedBy: User }) => void;
    onBudgetUpdated?: (data: { budgetData: any; updatedBy: User }) => void;
    onExpenseAdded?: (data: { expense: any; addedBy: User }) => void;
    onUserJoined?: (data: { user: User; activeCount: number }) => void;
    onUserLeft?: (data: { user: User; reason?: string }) => void;
    onChatMessage?: (message: ChatMessage) => void;
    onUserTyping?: (data: { user: User; field: string }) => void;
}

interface UseTripSocketReturn {
    isConnected: boolean;
    activeUsers: ActiveUser[];
    chatMessages: ChatMessage[];
    typingUsers: Map<number, string>;
    joinTrip: (tripId: number) => void;
    leaveTrip: () => void;
    emitStopAdded: (stop: any) => void;
    emitStopUpdated: (stopId: number, updates: any) => void;
    emitStopDeleted: (stopId: number) => void;
    emitStopsReordered: (newOrder: any[]) => void;
    emitActivityAdded: (stopId: number, activity: any) => void;
    emitActivityUpdated: (activityId: number, updates: any) => void;
    emitActivityDeleted: (activityId: number) => void;
    emitBudgetUpdated: (budgetData: any) => void;
    emitExpenseAdded: (expense: any) => void;
    sendChatMessage: (message: string) => void;
    startTyping: (field: string) => void;
    stopTyping: (field: string) => void;
}

export function useTripSocket(
    token: string | null,
    events: SocketEvents = {}
): UseTripSocketReturn {
    const socketRef = useRef<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [activeUsers, setActiveUsers] = useState<ActiveUser[]>([]);
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
    const [typingUsers, setTypingUsers] = useState<Map<number, string>>(new Map());
    const currentTripRef = useRef<number | null>(null);

    // Initialize socket connection
    useEffect(() => {
        if (!token) return;

        const socket = io(SOCKET_URL, {
            auth: { token },
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
        });

        socketRef.current = socket;

        // Connection events
        socket.on('connect', () => {
            console.log('🔌 Socket connected');
            setIsConnected(true);
        });

        socket.on('disconnect', (reason) => {
            console.log('🔌 Socket disconnected:', reason);
            setIsConnected(false);
        });

        socket.on('connect_error', (error) => {
            console.error('Socket connection error:', error.message);
            setIsConnected(false);
        });

        // Trip room events
        socket.on('trip_joined', (data) => {
            console.log('Joined trip room:', data);
            setActiveUsers(data.activeUsers);
        });

        socket.on('user_joined', (data) => {
            console.log('User joined:', data.user.name);
            setActiveUsers(prev => [...prev, data.user]);
            events.onUserJoined?.(data);
        });

        socket.on('user_left', (data) => {
            console.log('User left:', data.user.name);
            setActiveUsers(prev => prev.filter(u => u.id !== data.user.id));
            events.onUserLeft?.(data);
        });

        // Stop events
        socket.on('stop_added', (data) => {
            console.log('Stop added by:', data.addedBy.name);
            events.onStopAdded?.(data);
        });

        socket.on('stop_updated', (data) => {
            events.onStopUpdated?.(data);
        });

        socket.on('stop_deleted', (data) => {
            events.onStopDeleted?.(data);
        });

        socket.on('stops_reordered', (data) => {
            events.onStopsReordered?.(data);
        });

        // Activity events
        socket.on('activity_added', (data) => {
            events.onActivityAdded?.(data);
        });

        socket.on('activity_updated', (data) => {
            events.onActivityUpdated?.(data);
        });

        socket.on('activity_deleted', (data) => {
            events.onActivityDeleted?.(data);
        });

        // Budget events
        socket.on('budget_updated', (data) => {
            events.onBudgetUpdated?.(data);
        });

        socket.on('expense_added', (data) => {
            events.onExpenseAdded?.(data);
        });

        // Chat events
        socket.on('new_chat_message', (message) => {
            setChatMessages(prev => [...prev, message]);
            events.onChatMessage?.(message);
        });

        // Typing indicators
        socket.on('user_typing', (data) => {
            setTypingUsers(prev => new Map(prev).set(data.user.id, data.field));
            events.onUserTyping?.(data);
        });

        socket.on('user_stopped_typing', (data) => {
            setTypingUsers(prev => {
                const newMap = new Map(prev);
                newMap.delete(data.user.id);
                return newMap;
            });
        });

        // Error handling
        socket.on('error', (error) => {
            console.error('Socket error:', error);
        });

        // Cleanup on unmount
        return () => {
            if (currentTripRef.current) {
                socket.emit('leave_trip', currentTripRef.current);
            }
            socket.disconnect();
        };
    }, [token]);

    // Join a trip room
    const joinTrip = useCallback((tripId: number) => {
        if (socketRef.current && isConnected) {
            // Leave previous trip if any
            if (currentTripRef.current) {
                socketRef.current.emit('leave_trip', currentTripRef.current);
            }

            socketRef.current.emit('join_trip', tripId);
            currentTripRef.current = tripId;
            setChatMessages([]); // Clear chat when joining new trip
        }
    }, [isConnected]);

    // Leave current trip room
    const leaveTrip = useCallback(() => {
        if (socketRef.current && currentTripRef.current) {
            socketRef.current.emit('leave_trip', currentTripRef.current);
            currentTripRef.current = null;
            setActiveUsers([]);
            setChatMessages([]);
        }
    }, []);

    // Emit helpers
    const emitStopAdded = useCallback((stop: any) => {
        if (socketRef.current && currentTripRef.current) {
            socketRef.current.emit('add_stop', {
                tripId: currentTripRef.current,
                stop
            });
        }
    }, []);

    const emitStopUpdated = useCallback((stopId: number, updates: any) => {
        if (socketRef.current && currentTripRef.current) {
            socketRef.current.emit('update_stop', {
                tripId: currentTripRef.current,
                stopId,
                updates
            });
        }
    }, []);

    const emitStopDeleted = useCallback((stopId: number) => {
        if (socketRef.current && currentTripRef.current) {
            socketRef.current.emit('delete_stop', {
                tripId: currentTripRef.current,
                stopId
            });
        }
    }, []);

    const emitStopsReordered = useCallback((newOrder: any[]) => {
        if (socketRef.current && currentTripRef.current) {
            socketRef.current.emit('reorder_stops', {
                tripId: currentTripRef.current,
                newOrder
            });
        }
    }, []);

    const emitActivityAdded = useCallback((stopId: number, activity: any) => {
        if (socketRef.current && currentTripRef.current) {
            socketRef.current.emit('add_activity', {
                tripId: currentTripRef.current,
                stopId,
                activity
            });
        }
    }, []);

    const emitActivityUpdated = useCallback((activityId: number, updates: any) => {
        if (socketRef.current && currentTripRef.current) {
            socketRef.current.emit('update_activity', {
                tripId: currentTripRef.current,
                activityId,
                updates
            });
        }
    }, []);

    const emitActivityDeleted = useCallback((activityId: number) => {
        if (socketRef.current && currentTripRef.current) {
            socketRef.current.emit('delete_activity', {
                tripId: currentTripRef.current,
                activityId
            });
        }
    }, []);

    const emitBudgetUpdated = useCallback((budgetData: any) => {
        if (socketRef.current && currentTripRef.current) {
            socketRef.current.emit('update_budget', {
                tripId: currentTripRef.current,
                budgetData
            });
        }
    }, []);

    const emitExpenseAdded = useCallback((expense: any) => {
        if (socketRef.current && currentTripRef.current) {
            socketRef.current.emit('add_expense', {
                tripId: currentTripRef.current,
                expense
            });
        }
    }, []);

    const sendChatMessage = useCallback((message: string) => {
        if (socketRef.current && currentTripRef.current) {
            socketRef.current.emit('chat_message', {
                tripId: currentTripRef.current,
                message
            });
        }
    }, []);

    const startTyping = useCallback((field: string) => {
        if (socketRef.current && currentTripRef.current) {
            socketRef.current.emit('typing_start', {
                tripId: currentTripRef.current,
                field
            });
        }
    }, []);

    const stopTyping = useCallback((field: string) => {
        if (socketRef.current && currentTripRef.current) {
            socketRef.current.emit('typing_stop', {
                tripId: currentTripRef.current,
                field
            });
        }
    }, []);

    return {
        isConnected,
        activeUsers,
        chatMessages,
        typingUsers,
        joinTrip,
        leaveTrip,
        emitStopAdded,
        emitStopUpdated,
        emitStopDeleted,
        emitStopsReordered,
        emitActivityAdded,
        emitActivityUpdated,
        emitActivityDeleted,
        emitBudgetUpdated,
        emitExpenseAdded,
        sendChatMessage,
        startTyping,
        stopTyping,
    };
}

export default useTripSocket;
