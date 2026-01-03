/**
 * AI Service - Frontend client for AI-powered travel planning
 */
import { get, post } from './api';

// ==========================================
// TYPES
// ==========================================

export interface ItinerarySuggestion {
    overview: {
        totalDays: number;
        estimatedBudget: number;
        highlights: string[];
    };
    dailyPlan: {
        day: number;
        date: string;
        city: string;
        theme: string;
        activities: {
            time: string;
            name: string;
            duration: string;
            estimatedCost: number;
            tips: string;
        }[];
        meals: {
            breakfast: string;
            lunch: string;
            dinner: string;
        };
        dailyBudget: number;
        transportNotes: string;
    }[];
    budgetBreakdown: {
        accommodation: number;
        transport: number;
        food: number;
        activities: number;
        misc: number;
    };
    travelTips: string[];
    packingList: string[];
}

export interface BudgetOptimization {
    analysis: {
        isRealistic: boolean;
        budgetRating: string;
        warningAreas: string[];
        recommendations: string[];
    };
    optimizedBudget: {
        accommodation: { allocated: number; perNight: number; suggestion: string };
        transport: { allocated: number; breakdown: string; savingTips: string[] };
        food: { allocated: number; perDay: number; suggestion: string };
        activities: { allocated: number; prioritized: string[]; freeAlternatives: string[] };
        emergency: { allocated: number; percentage: number };
    };
    savingTips: { tip: string; potentialSavings: number }[];
    splurgeWorthy: string[];
}

export interface DestinationRecommendation {
    destination: string;
    country: string;
    matchScore: number;
    whyRecommended: string;
    bestTimeToVisit: string;
    estimatedDailyCost: number;
    highlights: string[];
    matchedInterests: string[];
    imageSearchTerm: string;
}

export interface ActivityRecommendation {
    city: string;
    mustDo: {
        name: string;
        category: string;
        duration: string;
        cost: string;
        bestTime: string;
        tips: string;
    }[];
    hiddenGems: {
        name: string;
        description: string;
        whySpecial: string;
    }[];
    foodExperiences: {
        name: string;
        type: string;
        priceRange: string;
        mustTry: string;
    }[];
    dayTrips: {
        destination: string;
        distance: string;
        highlights: string;
    }[];
}

export interface TravelTips {
    destination: string;
    tips: {
        beforeYouGo: string[];
        gettingAround: string[];
        moneyAndBudget: string[];
        safetyAndHealth: string[];
        culturalTips: string[];
        bestTimes: {
            peak: string;
            shoulder: string;
            offPeak: string;
            recommendation: string;
        };
        packingList: string[];
        scamsToAvoid: string[];
    };
    quickFacts: {
        language: string;
        currency: string;
        timezone: string;
        plugType: string;
    };
}

export interface ChatResponse {
    message: string;
    suggestions: string[];
}

// ==========================================
// ITINERARY SUGGESTIONS
// ==========================================

/**
 * Generate smart itinerary suggestions
 */
export async function generateItinerarySuggestions(params: {
    destinations: string[];
    startDate: string;
    endDate: string;
    travelers?: number;
    budget?: number;
    currency?: string;
    interests?: string[];
    travelStyle?: string;
}): Promise<{ success: boolean; data?: ItinerarySuggestion; message?: string }> {
    return post('/ai/itinerary/suggest', params);
}

/**
 * Optimize city visiting order
 */
export async function optimizeCityOrder(cities: { name: string; country: string }[]): Promise<{
    success: boolean;
    data?: {
        optimizedOrder: {
            order: number;
            cityName: string;
            reason: string;
            travelToNext: {
                method: string;
                estimatedTime: string;
                estimatedCost: number;
            };
        }[];
        totalTravelTime: string;
        savings: string;
    };
    message?: string;
}> {
    return post('/ai/itinerary/optimize-order', { cities });
}

// ==========================================
// BUDGET OPTIMIZATION
// ==========================================

/**
 * Optimize trip budget
 */
export async function optimizeBudget(params: {
    totalBudget: number;
    destinations: string[];
    days: number;
    travelers?: number;
    priorities?: string[];
    currentPlan?: any;
    currency?: string;
}): Promise<{ success: boolean; data?: BudgetOptimization; message?: string }> {
    return post('/ai/budget/optimize', params);
}

/**
 * Predict trip costs
 */
export async function predictTripCosts(params: {
    destination: string;
    days: number;
    travelers?: number;
    travelStyle?: string;
}): Promise<{
    success: boolean;
    data?: {
        destination: string;
        estimates: {
            budget: { daily: number; total: number; description: string };
            midRange: { daily: number; total: number; description: string };
            luxury: { daily: number; total: number; description: string };
        };
        breakdown: {
            accommodation: { budget: number; midRange: number; luxury: number };
            food: { budget: number; midRange: number; luxury: number };
            transport: { budget: number; midRange: number; luxury: number };
            activities: { budget: number; midRange: number; luxury: number };
        };
        costSavingSeasons: string[];
        expensivePeriods: string[];
    };
    message?: string;
}> {
    return post('/ai/budget/predict', params);
}

// ==========================================
// PERSONALIZED RECOMMENDATIONS
// ==========================================

/**
 * Get personalized destination recommendations
 */
export async function getDestinationRecommendations(params?: {
    interests?: string;
    budgetRange?: string;
    climate?: string;
    style?: string;
    avoidCrowds?: boolean;
}): Promise<{
    success: boolean;
    data?: {
        recommendations: DestinationRecommendation[];
        hiddenGems: { destination: string; country: string; description: string }[];
    };
    message?: string;
}> {
    const queryParams = new URLSearchParams();
    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined) {
                queryParams.append(key, String(value));
            }
        });
    }
    return get(`/ai/recommendations/destinations${queryParams.toString() ? `?${queryParams}` : ''}`);
}

/**
 * Get activity recommendations for a city
 */
export async function getActivityRecommendations(params: {
    city: string;
    country?: string;
    interests?: string[];
    budget?: string;
    duration?: string;
    travelersType?: string;
}): Promise<{ success: boolean; data?: ActivityRecommendation; message?: string }> {
    return post('/ai/recommendations/activities', params);
}

// ==========================================
// CONTENT GENERATION
// ==========================================

/**
 * Generate trip description
 */
export async function generateTripDescription(params: {
    name: string;
    destinations: string[];
    startDate?: string;
    endDate?: string;
    highlights?: string[];
    activities?: any[];
}): Promise<{
    success: boolean;
    data?: {
        shortDescription: string;
        fullDescription: string;
        hashtags: string[];
        emoji: string;
    };
    message?: string;
}> {
    return post('/ai/content/trip-description', params);
}

/**
 * Generate travel tips for a destination
 */
export async function generateTravelTips(destination: string): Promise<{
    success: boolean;
    data?: TravelTips;
    message?: string;
}> {
    return post('/ai/content/travel-tips', { destination });
}

/**
 * Generate social media caption
 */
export async function generateSocialCaption(params: {
    tripName: string;
    destination: string;
    highlights?: string[];
    platform?: string;
    mood?: string;
}): Promise<{
    success: boolean;
    data?: {
        instagram: { caption: string; hashtags: string[] };
        twitter: { tweet: string };
        facebook: { post: string };
        linkedin: { post: string };
    };
    message?: string;
}> {
    return post('/ai/content/social-caption', params);
}

// ==========================================
// CHAT ASSISTANT
// ==========================================

/**
 * Chat with AI travel assistant
 */
export async function chatWithAI(params: {
    message: string;
    history?: { role: string; content: string }[];
    tripId?: number;
}): Promise<{ success: boolean; data?: ChatResponse; message?: string }> {
    return post('/ai/chat', params);
}

// ==========================================
// QUICK ACTIONS
// ==========================================

/**
 * Get quick activity suggestions for a trip stop
 */
export async function getQuickActivitySuggestions(params: {
    tripId: number;
    stopId: number;
    interests?: string[];
    budget?: string;
}): Promise<{ success: boolean; data?: ActivityRecommendation & { tripStopId: number }; message?: string }> {
    return post('/ai/quick/suggest-activities', params);
}

// ==========================================
// EXPORT DEFAULT
// ==========================================

export default {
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
};
