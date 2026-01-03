/**
 * Trips Service
 * CRUD operations for trips
 */
import { get, post, put, del, uploadFile } from './api';

export interface Trip {
    id: number;
    user_id: number;
    name: string;
    description?: string;
    start_date?: string;
    end_date?: string;
    total_budget: number;
    currency_code: string;
    is_public: boolean;
    cover_image_url?: string;
    status: 'draft' | 'planning' | 'booked' | 'ongoing' | 'completed' | 'archived';
    traveler_count: number;
    created_at: string;
    updated_at: string;
    duration_days?: number;
    stop_count?: number;
    first_destination?: string;
}

export interface TripStop {
    id: number;
    trip_id: number;
    city_id: number;
    city_name?: string;
    city_image?: string;
    country_name?: string;
    arrival_date?: string;
    departure_date?: string;
    order_index: number;
    accommodation_name?: string;
    accommodation_budget: number;
    transport_mode?: string;
    transport_budget: number;
    notes?: string;
    activities?: TripActivity[];
}

export interface TripActivity {
    id: number;
    trip_stop_id: number;
    activity_id?: number;
    activity_name?: string;
    activity_image?: string;
    custom_activity_name?: string;
    scheduled_date?: string;
    scheduled_time?: string;
    duration_minutes: number;
    estimated_cost: number;
    actual_cost?: number;
    notes?: string;
    status: 'planned' | 'booked' | 'completed' | 'cancelled';
    booking_reference?: string;
}

export interface TripDetails extends Trip {
    stops: TripStop[];
    budgets: any[];
    sharedWith: any[];
    owner_name?: string;
}

export interface CreateTripData {
    name: string;
    description?: string;
    start_date?: string;
    end_date?: string;
    total_budget?: number;
    currency_code?: string;
    is_public?: boolean;
    traveler_count?: number;
}

/**
 * Get all trips for current user
 */
export async function getTrips(params?: {
    status?: string;
    sort?: string;
    order?: string;
    page?: number;
    limit?: number;
}): Promise<{ success: boolean; data?: { trips: Trip[]; pagination: any }; message?: string }> {
    const queryParams = new URLSearchParams();
    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined) {
                queryParams.append(key, String(value));
            }
        });
    }

    const endpoint = `/trips${queryParams.toString() ? `?${queryParams}` : ''}`;
    return get(endpoint);
}

/**
 * Get single trip with full details
 */
export async function getTrip(tripId: number): Promise<{ success: boolean; data?: TripDetails; message?: string }> {
    return get(`/trips/${tripId}`);
}

/**
 * Create a new trip
 */
export async function createTrip(data: CreateTripData): Promise<{ success: boolean; data?: Trip; message?: string }> {
    return post('/trips', data);
}

/**
 * Update trip
 */
export async function updateTrip(tripId: number, data: Partial<Trip>): Promise<{ success: boolean; data?: Trip; message?: string }> {
    return put(`/trips/${tripId}`, data);
}

/**
 * Delete trip
 */
export async function deleteTrip(tripId: number): Promise<{ success: boolean; message?: string }> {
    return del(`/trips/${tripId}`);
}

/**
 * Duplicate trip
 */
export async function duplicateTrip(tripId: number): Promise<{ success: boolean; data?: Trip; message?: string }> {
    return post(`/trips/${tripId}/duplicate`);
}

/**
 * Upload trip cover image
 */
export async function uploadTripCover(tripId: number, file: File): Promise<{ success: boolean; data?: { cover_image_url: string }; message?: string }> {
    const response = await uploadFile(`/trips/${tripId}/cover`, file, 'cover');
    return response as { success: boolean; data?: { cover_image_url: string }; message?: string };
}

// ===================
// TRIP STOPS
// ===================

/**
 * Add city to trip
 */
export async function addTripStop(tripId: number, data: {
    city_id: number;
    arrival_date?: string;
    departure_date?: string;
    accommodation_budget?: number;
    notes?: string;
}): Promise<{ success: boolean; data?: TripStop; message?: string }> {
    return post(`/trips/${tripId}/stops`, data);
}

/**
 * Update trip stop
 */
export async function updateTripStop(tripId: number, stopId: number, data: Partial<TripStop>): Promise<{ success: boolean; data?: TripStop; message?: string }> {
    return put(`/trips/${tripId}/stops/${stopId}`, data);
}

/**
 * Remove city from trip
 */
export async function removeTripStop(tripId: number, stopId: number): Promise<{ success: boolean; message?: string }> {
    return del(`/trips/${tripId}/stops/${stopId}`);
}

/**
 * Reorder trip stops
 */
export async function reorderTripStops(tripId: number, order: { stopId: number; orderIndex: number }[]): Promise<{ success: boolean; message?: string }> {
    return put(`/trips/${tripId}/stops/reorder`, { order });
}

// ===================
// TRIP ACTIVITIES
// ===================

/**
 * Add activity to trip stop
 */
export async function addTripActivity(tripId: number, stopId: number, data: {
    activity_id?: number;
    custom_activity_name?: string;
    scheduled_date?: string;
    scheduled_time?: string;
    duration_minutes?: number;
    estimated_cost?: number;
    notes?: string;
}): Promise<{ success: boolean; data?: TripActivity; message?: string }> {
    return post(`/trips/${tripId}/stops/${stopId}/activities`, data);
}

/**
 * Update trip activity
 */
export async function updateTripActivity(tripId: number, activityId: number, data: Partial<TripActivity>): Promise<{ success: boolean; data?: TripActivity; message?: string }> {
    return put(`/trips/${tripId}/activities/${activityId}`, data);
}

/**
 * Remove activity from trip
 */
export async function removeTripActivity(tripId: number, activityId: number): Promise<{ success: boolean; message?: string }> {
    return del(`/trips/${tripId}/activities/${activityId}`);
}

export default {
    getTrips,
    getTrip,
    createTrip,
    updateTrip,
    deleteTrip,
    duplicateTrip,
    uploadTripCover,
    addTripStop,
    updateTripStop,
    removeTripStop,
    reorderTripStops,
    addTripActivity,
    updateTripActivity,
    removeTripActivity
};
