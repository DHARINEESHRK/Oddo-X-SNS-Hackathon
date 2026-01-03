/**
 * Authentication Context
 * Manages user authentication state across the app
 */
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';

// ==========================================
// Types
// ==========================================

export interface User {
    id: number;
    email: string;
    full_name: string;
    phone?: string;
    bio?: string;
    profile_picture_url?: string;
    is_admin?: boolean;
    email_verified?: boolean;
    created_at?: string;
    last_login?: string;
    stats?: {
        total_trips: number;
        completed_trips: number;
        cities_visited: number;
        reviews_written: number;
    };
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
    register: (data: RegisterData) => Promise<{ success: boolean; message?: string }>;
    logout: () => Promise<void>;
    updateProfile: (data: Partial<User>) => Promise<{ success: boolean; message?: string }>;
    refreshUser: () => Promise<void>;
}

interface RegisterData {
    email: string;
    password: string;
    full_name: string;
    phone?: string;
}

// ==========================================
// API Configuration
// ==========================================

const API_BASE_URL = 'http://localhost:5000/api';

// ==========================================
// Context
// ==========================================

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ==========================================
// Provider Component
// ==========================================

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    /**
     * Get stored tokens
     */
    const getTokens = () => ({
        accessToken: localStorage.getItem('accessToken'),
        refreshToken: localStorage.getItem('refreshToken')
    });

    /**
     * Store tokens
     */
    const setTokens = (accessToken: string, refreshToken: string) => {
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
    };

    /**
     * Clear tokens and user
     */
    const clearAuth = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        setUser(null);
    };

    /**
     * Make authenticated API request
     */
    const authFetch = async (endpoint: string, options: RequestInit = {}) => {
        const { accessToken } = getTokens();

        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            ...(options.headers as Record<string, string>)
        };

        if (accessToken) {
            headers['Authorization'] = `Bearer ${accessToken}`;
        }

        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers
        });

        // Handle token expiration
        if (response.status === 401) {
            const data = await response.json();
            if (data.code === 'TOKEN_EXPIRED') {
                const refreshed = await refreshToken();
                if (refreshed) {
                    // Retry request with new token
                    headers['Authorization'] = `Bearer ${localStorage.getItem('accessToken')}`;
                    return fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers });
                } else {
                    clearAuth();
                    window.location.href = '/';
                }
            }
        }

        return response;
    };

    /**
     * Refresh access token
     */
    const refreshToken = async (): Promise<boolean> => {
        const { refreshToken: token } = getTokens();
        if (!token) return false;

        try {
            const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken: token })
            });

            if (!response.ok) return false;

            const data = await response.json();
            if (data.success) {
                setTokens(data.data.accessToken, data.data.refreshToken);
                return true;
            }
            return false;
        } catch {
            return false;
        }
    };

    /**
     * Login user
     */
    const login = async (email: string, password: string): Promise<{ success: boolean; message?: string }> => {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (data.success) {
                setTokens(data.data.accessToken, data.data.refreshToken);
                setUser(data.data.user);
                localStorage.setItem('user', JSON.stringify(data.data.user));
                return { success: true };
            }

            return { success: false, message: data.message || 'Login failed' };
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: 'Network error. Please try again.' };
        }
    };

    /**
     * Register new user
     */
    const register = async (data: RegisterData): Promise<{ success: boolean; message?: string }> => {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                setTokens(result.data.accessToken, result.data.refreshToken);
                setUser(result.data.user);
                localStorage.setItem('user', JSON.stringify(result.data.user));
                return { success: true };
            }

            return { success: false, message: result.message || 'Registration failed' };
        } catch (error) {
            console.error('Register error:', error);
            return { success: false, message: 'Network error. Please try again.' };
        }
    };

    /**
     * Logout user
     */
    const logout = async (): Promise<void> => {
        try {
            const { refreshToken: token } = getTokens();
            if (token) {
                await authFetch('/auth/logout', {
                    method: 'POST',
                    body: JSON.stringify({ refreshToken: token })
                });
            }
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            clearAuth();
        }
    };

    /**
     * Update user profile
     */
    const updateProfile = async (data: Partial<User>): Promise<{ success: boolean; message?: string }> => {
        try {
            const response = await authFetch('/users/me', {
                method: 'PUT',
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                const updatedUser = { ...user, ...result.data };
                setUser(updatedUser);
                localStorage.setItem('user', JSON.stringify(updatedUser));
                return { success: true };
            }

            return { success: false, message: result.message };
        } catch (error) {
            console.error('Update profile error:', error);
            return { success: false, message: 'Failed to update profile' };
        }
    };

    /**
     * Refresh user data from server
     */
    const refreshUser = useCallback(async (): Promise<void> => {
        try {
            const response = await authFetch('/auth/profile');
            const result = await response.json();

            if (result.success) {
                setUser(result.data);
                localStorage.setItem('user', JSON.stringify(result.data));
            }
        } catch (error) {
            console.error('Refresh user error:', error);
        }
    }, []);

    /**
     * Initialize auth state on mount
     */
    useEffect(() => {
        const initAuth = async () => {
            const { accessToken } = getTokens();
            const storedUser = localStorage.getItem('user');

            if (accessToken && storedUser) {
                try {
                    setUser(JSON.parse(storedUser));
                    // Verify token is still valid
                    await refreshUser();
                } catch {
                    clearAuth();
                }
            }

            setIsLoading(false);
        };

        initAuth();
    }, [refreshUser]);

    const value: AuthContextType = {
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
        refreshUser
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

// ==========================================
// Hook
// ==========================================

export function useAuth(): AuthContextType {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

// ==========================================
// Protected Route Wrapper
// ==========================================

interface ProtectedRouteProps {
    children: ReactNode;
    fallback?: ReactNode;
}

export function ProtectedRoute({ children, fallback }: ProtectedRouteProps) {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                background: 'var(--bg-primary)'
            }}>
                <div className="loading-spinner" />
            </div>
        );
    }

    if (!isAuthenticated) {
        return fallback || null;
    }

    return <>{children}</>;
}

export default AuthContext;
