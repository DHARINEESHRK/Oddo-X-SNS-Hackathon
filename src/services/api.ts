/**
 * API Client - Base configuration for backend API calls
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Get stored auth token
 */
function getAuthToken(): string | null {
    return localStorage.getItem('accessToken');
}

/**
 * Get stored refresh token
 */
function getRefreshToken(): string | null {
    return localStorage.getItem('refreshToken');
}

/**
 * Store auth tokens
 */
export function setAuthTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
}

/**
 * Clear auth tokens
 */
export function clearAuthTokens(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
}

/**
 * Store user data
 */
export function setUser(user: any): void {
    localStorage.setItem('user', JSON.stringify(user));
}

/**
 * Get stored user
 */
export function getUser(): any | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
    return !!getAuthToken();
}

/**
 * Refresh access token
 */
async function refreshAccessToken(): Promise<string | null> {
    const refreshToken = getRefreshToken();
    if (!refreshToken) {
        return null;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken })
        });

        if (!response.ok) {
            clearAuthTokens();
            return null;
        }

        const data = await response.json();
        if (data.success) {
            setAuthTokens(data.data.accessToken, data.data.refreshToken);
            return data.data.accessToken;
        }

        return null;
    } catch (error) {
        console.error('Token refresh failed:', error);
        clearAuthTokens();
        return null;
    }
}

/**
 * API request wrapper with automatic token refresh
 */
export async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<{ success: boolean; data?: T; message?: string; errors?: any[] }> {
    const url = `${API_BASE_URL}${endpoint}`;

    // Set default headers
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...options.headers as Record<string, string>
    };

    // Add auth token if available
    const token = getAuthToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        let response = await fetch(url, {
            ...options,
            headers
        });

        // Parse response body once
        let responseData: any;
        try {
            responseData = await response.json();
        } catch (err) {
            responseData = null;
        }

        // Handle token expiration (use parsed body)
        if (response.status === 401 && responseData && responseData.code === 'TOKEN_EXPIRED') {
            const newToken = await refreshAccessToken();
            if (newToken) {
                // Retry request with new token
                headers['Authorization'] = `Bearer ${newToken}`;
                response = await fetch(url, {
                    ...options,
                    headers
                });
                responseData = await response.json();
            } else {
                // Redirect to login
                window.location.href = '/';
                return { success: false, message: 'Session expired' };
            }
        }

        if (!response.ok) {
            return {
                success: false,
                message: (responseData && responseData.message) || 'Request failed',
                errors: responseData && responseData.errors
            };
        }

        return responseData;
    } catch (error) {
        console.error('API request error:', error);
        return {
            success: false,
            message: 'Network error. Please try again.'
        };
    }
}

/**
 * API GET request
 */
export async function get<T>(endpoint: string): Promise<{ success: boolean; data?: T; message?: string }> {
    return apiRequest<T>(endpoint, { method: 'GET' });
}

/**
 * API POST request
 */
export async function post<T>(endpoint: string, data?: any): Promise<{ success: boolean; data?: T; message?: string }> {
    return apiRequest<T>(endpoint, {
        method: 'POST',
        body: data ? JSON.stringify(data) : undefined
    });
}

/**
 * API PUT request
 */
export async function put<T>(endpoint: string, data?: any): Promise<{ success: boolean; data?: T; message?: string }> {
    return apiRequest<T>(endpoint, {
        method: 'PUT',
        body: data ? JSON.stringify(data) : undefined
    });
}

/**
 * API DELETE request
 */
export async function del<T>(endpoint: string): Promise<{ success: boolean; data?: T; message?: string }> {
    return apiRequest<T>(endpoint, { method: 'DELETE' });
}

/**
 * API file upload
 */
export async function uploadFile<T>(
    endpoint: string,
    file: File,
    fieldName: string = 'file'
): Promise<{ success: boolean; data?: T; message?: string }> {
    const formData = new FormData();
    formData.append(fieldName, file);

    const token = getAuthToken();
    const headers: Record<string, string> = {};
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'POST',
            headers,
            body: formData
        });

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Upload error:', error);
        return { success: false, message: 'Upload failed' };
    }
}

export default {
    get,
    post,
    put,
    del,
    uploadFile,
    isAuthenticated,
    getUser,
    setUser,
    setAuthTokens,
    clearAuthTokens
};
