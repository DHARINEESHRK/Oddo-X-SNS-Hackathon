/**
 * Cities Service
 * Search and retrieve city/destination data
 */
import { get, post } from './api';

export interface City {
    id: number;
    name: string;
    state_province?: string;
    country_code: string;
    country_name: string;
    latitude?: number;
    longitude?: number;
    timezone?: string;
    cost_index: number;
    popularity_score: number;
    description?: string;
    image_url?: string;
    currency_code?: string;
    currency_symbol?: string;
    activity_count?: number;
}

export interface Activity {
    id: number;
    city_id: number;
    category_id: number;
    name: string;
    description?: string;
    address?: string;
    latitude?: number;
    longitude?: number;
    duration_minutes: number;
    cost_range_min: number;
    cost_range_max: number;
    currency_code: string;
    image_url?: string;
    website_url?: string;
    rating_average: number;
    review_count: number;
    is_must_see: boolean;
    category_name?: string;
    category_icon?: string;
    category_color?: string;
    city_name?: string;
}

export interface ActivityCategory {
    id: number;
    name: string;
    icon: string;
    color: string;
    description?: string;
    activity_count?: number;
}

export interface Country {
    id: number;
    code: string;
    name: string;
    currency_code?: string;
    currency_symbol?: string;
    city_count?: number;
}

/**
 * Search cities
 */
export async function searchCities(params?: {
    search?: string;
    country?: string;
    cost_index?: number;
    sort?: string;
    order?: string;
    page?: number;
    limit?: number;
}): Promise<{ success: boolean; data?: { cities: City[]; pagination: any }; message?: string }> {
    const queryParams = new URLSearchParams();
    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined) {
                queryParams.append(key, String(value));
            }
        });
    }

    return get(`/cities${queryParams.toString() ? `?${queryParams}` : ''}`);
}

/**
 * Get popular cities
 */
export async function getPopularCities(limit: number = 10): Promise<{ success: boolean; data?: City[]; message?: string }> {
    return get(`/cities/popular?limit=${limit}`);
}

/**
 * Get city details
 */
export async function getCity(cityId: number): Promise<{
    success: boolean;
    data?: City & {
        activityStats: any[];
        topActivities: Activity[];
        isFavorite: boolean;
    };
    message?: string
}> {
    return get(`/cities/${cityId}`);
}

/**
 * Get activities for a city
 */
export async function getCityActivities(cityId: number, params?: {
    category?: string;
    min_rating?: number;
    max_cost?: number;
    sort?: string;
    order?: string;
    page?: number;
    limit?: number;
}): Promise<{ success: boolean; data?: { activities: Activity[]; pagination: any }; message?: string }> {
    const queryParams = new URLSearchParams();
    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined) {
                queryParams.append(key, String(value));
            }
        });
    }

    return get(`/cities/${cityId}/activities${queryParams.toString() ? `?${queryParams}` : ''}`);
}

/**
 * Get all countries with cities
 */
export async function getCountries(): Promise<{ success: boolean; data?: Country[]; message?: string }> {
    return get('/cities/meta/countries');
}

// ===================
// ACTIVITIES
// ===================

/**
 * Search all activities
 */
export async function searchActivities(params?: {
    search?: string;
    city_id?: number;
    category?: string;
    min_rating?: number;
    max_cost?: number;
    is_must_see?: boolean;
    sort?: string;
    order?: string;
    page?: number;
    limit?: number;
}): Promise<{ success: boolean; data?: { activities: Activity[]; pagination: any }; message?: string }> {
    const queryParams = new URLSearchParams();
    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined) {
                queryParams.append(key, String(value));
            }
        });
    }

    return get(`/activities${queryParams.toString() ? `?${queryParams}` : ''}`);
}

/**
 * Get activity categories
 */
export async function getActivityCategories(): Promise<{ success: boolean; data?: ActivityCategory[]; message?: string }> {
    return get('/activities/categories');
}

/**
 * Get activity details
 */
export async function getActivity(activityId: number): Promise<{
    success: boolean;
    data?: Activity & {
        reviews: any[];
        similar: Activity[];
        isFavorite: boolean;
    };
    message?: string
}> {
    return get(`/activities/${activityId}`);
}

/**
 * Toggle activity favorite
 */
export async function toggleActivityFavorite(activityId: number): Promise<{ success: boolean; data?: { isFavorite: boolean }; message?: string }> {
    return post(`/activities/${activityId}/favorite`);
}

/**
 * Add review to activity
 */
export async function addActivityReview(activityId: number, data: {
    rating: number;
    title?: string;
    content?: string;
    visit_date?: string;
}): Promise<{ success: boolean; data?: any; message?: string }> {
    return post(`/activities/${activityId}/review`, data);
}

export default {
    searchCities,
    getPopularCities,
    getCity,
    getCityActivities,
    getCountries,
    searchActivities,
    getActivityCategories,
    getActivity,
    toggleActivityFavorite,
    addActivityReview
};
