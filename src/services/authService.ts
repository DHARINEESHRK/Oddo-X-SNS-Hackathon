/**
 * Authentication Service
 * Handles login, register, and session management
 */
import { post, get, setAuthTokens, clearAuthTokens, setUser, getUser, isAuthenticated } from './api';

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
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterData {
    email: string;
    password: string;
    full_name: string;
    phone?: string;
}

export interface AuthResponse {
    user: User;
    accessToken: string;
    refreshToken: string;
}

/**
 * Register a new user
 */
export async function register(data: RegisterData): Promise<{ success: boolean; user?: User; message?: string }> {
    const response = await post<AuthResponse>('/auth/register', data);

    if (response.success && response.data) {
        setAuthTokens(response.data.accessToken, response.data.refreshToken);
        setUser(response.data.user);
        return { success: true, user: response.data.user };
    }

    return { success: false, message: response.message };
}

/**
 * Login user
 */
export async function login(credentials: LoginCredentials): Promise<{ success: boolean; user?: User; message?: string }> {
    const response = await post<AuthResponse>('/auth/login', credentials);

    if (response.success && response.data) {
        setAuthTokens(response.data.accessToken, response.data.refreshToken);
        setUser(response.data.user);
        return { success: true, user: response.data.user };
    }

    return { success: false, message: response.message };
}

/**
 * Logout user
 */
export async function logout(): Promise<void> {
    const refreshToken = localStorage.getItem('refreshToken');

    // Call logout endpoint (optional, for server-side token invalidation)
    await post('/auth/logout', { refreshToken }).catch(() => { });

    // Clear local storage
    clearAuthTokens();
}

/**
 * Get current user profile
 */
export async function getProfile(): Promise<{ success: boolean; user?: User; message?: string }> {
    const response = await get<User & { stats: any }>('/auth/profile');

    if (response.success && response.data) {
        setUser(response.data);
        return { success: true, user: response.data };
    }

    return { success: false, message: response.message };
}

/**
 * Request password reset
 */
export async function forgotPassword(email: string): Promise<{ success: boolean; message?: string }> {
    return post('/auth/forgot-password', { email });
}

/**
 * Reset password with token
 */
export async function resetPassword(token: string, password: string): Promise<{ success: boolean; message?: string }> {
    return post('/auth/reset-password', { token, password });
}

/**
 * Check if user is logged in
 */
export function checkAuth(): boolean {
    return isAuthenticated();
}

/**
 * Get current user from storage
 */
export function getCurrentUser(): User | null {
    return getUser();
}

export default {
    register,
    login,
    logout,
    getProfile,
    forgotPassword,
    resetPassword,
    checkAuth,
    getCurrentUser
};
