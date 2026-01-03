/**
 * Services Index
 * Export all services for easy importing
 */

// API utilities
export {
    apiRequest,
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
} from './api';

// Auth service
export {
    login,
    register,
    logout,
    getProfile,
    forgotPassword,
    resetPassword,
    checkAuth,
    getCurrentUser
} from './authService';

export type { User, LoginCredentials, RegisterData, AuthResponse } from './authService';

// Trips service
export {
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
} from './tripsService';

export type { Trip, TripStop, TripActivity, TripDetails, CreateTripData } from './tripsService';

// Cities service
export {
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
} from './citiesService';

export type { City, Activity, ActivityCategory, Country } from './citiesService';

// Budget service
export {
    getTripBudget,
    updateBudget,
    addExpense,
    getTripExpenses,
    updateExpense,
    deleteExpense,
    getBudgetAnalytics
} from './budgetService';

export type { Budget, Expense, BudgetOverview, BudgetAnalytics } from './budgetService';

// AI service
export {
    generateItinerarySuggestions,
    optimizeCityOrder,
    optimizeBudget,
    predictTripCosts,
    getDestinationRecommendations,
    getActivityRecommendations,
    generateTripDescription,
    generateTravelTips,
    generateSocialCaption,
    chatWithAI,
    getQuickActivitySuggestions
} from './aiService';

export type {
    ItinerarySuggestion,
    BudgetOptimization,
    DestinationRecommendation,
    ActivityRecommendation,
    TravelTips,
    ChatResponse
} from './aiService';
