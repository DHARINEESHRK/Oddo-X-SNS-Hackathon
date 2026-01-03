/**
 * AI Service - Google Gemini Integration
 * Provides intelligent travel planning features
 */
const fetch = require('node-fetch');

class AIService {
    constructor() {
        this.apiKey = process.env.GEMINI_API_KEY;
        this.baseURL = 'https://generativelanguage.googleapis.com/v1beta';
        this.model = 'gemini-1.5-flash';
    }

    /**
     * Make a request to Gemini API
     */
    async generateContent(prompt, options = {}) {
        if (!this.apiKey) {
            throw new Error('Gemini API key not configured');
        }

        const url = `${this.baseURL}/models/${this.model}:generateContent?key=${this.apiKey}`;

        const requestBody = {
            contents: [{
                parts: [{ text: prompt }]
            }],
            generationConfig: {
                temperature: options.temperature || 0.7,
                maxOutputTokens: options.maxTokens || 2048,
                topP: options.topP || 0.95,
                topK: options.topK || 40
            },
            safetySettings: [
                { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
                { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
                { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
                { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" }
            ]
        };

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error?.message || 'Gemini API request failed');
            }

            const data = await response.json();

            if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
                return data.candidates[0].content.parts[0].text;
            }

            throw new Error('No response generated');
        } catch (error) {
            console.error('Gemini API Error:', error.message);
            throw error;
        }
    }

    /**
     * Parse JSON from AI response (handles markdown code blocks)
     */
    parseJSONResponse(text) {
        try {
            // Try direct parse first
            return JSON.parse(text);
        } catch {
            // Extract JSON from markdown code blocks
            const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[1].trim());
            }
            // Try finding JSON object/array in text
            const objectMatch = text.match(/\{[\s\S]*\}/);
            const arrayMatch = text.match(/\[[\s\S]*\]/);
            if (objectMatch) return JSON.parse(objectMatch[0]);
            if (arrayMatch) return JSON.parse(arrayMatch[0]);
            throw new Error('Could not parse JSON from response');
        }
    }

    // ==========================================
    // ITINERARY SUGGESTIONS
    // ==========================================

    /**
     * Generate smart itinerary suggestions
     */
    async generateItinerarySuggestions(params) {
        const {
            destinations,
            startDate,
            endDate,
            travelers,
            budget,
            interests,
            travelStyle
        } = params;

        const prompt = `You are an expert travel planner. Create a detailed itinerary suggestion.

INPUT DATA:
- Destinations: ${destinations.join(', ')}
- Travel Dates: ${startDate} to ${endDate}
- Number of Travelers: ${travelers}
- Budget: ${budget} ${params.currency || 'USD'}
- Interests: ${interests?.join(', ') || 'General sightseeing'}
- Travel Style: ${travelStyle || 'Balanced'}

TASK:
Create an optimized day-by-day itinerary. Consider:
1. Geographic proximity for efficient routing
2. Local weather and best times to visit
3. Opening hours and peak times
4. Budget allocation per day
5. Rest and travel time between activities

RESPONSE FORMAT (JSON):
{
    "overview": {
        "totalDays": number,
        "estimatedBudget": number,
        "highlights": ["string"]
    },
    "dailyPlan": [
        {
            "day": 1,
            "date": "YYYY-MM-DD",
            "city": "string",
            "theme": "string",
            "activities": [
                {
                    "time": "09:00",
                    "name": "string",
                    "duration": "2 hours",
                    "estimatedCost": number,
                    "tips": "string"
                }
            ],
            "meals": {
                "breakfast": "recommendation",
                "lunch": "recommendation",
                "dinner": "recommendation"
            },
            "dailyBudget": number,
            "transportNotes": "string"
        }
    ],
    "budgetBreakdown": {
        "accommodation": number,
        "transport": number,
        "food": number,
        "activities": number,
        "misc": number
    },
    "travelTips": ["string"],
    "packingList": ["string"]
}

Respond ONLY with valid JSON.`;

        const response = await this.generateContent(prompt, { temperature: 0.6, maxTokens: 4096 });
        return this.parseJSONResponse(response);
    }

    /**
     * Suggest optimal city order for a trip
     */
    async optimizeCityOrder(cities) {
        const prompt = `You are a travel logistics expert. Optimize the visiting order for these cities.

CITIES TO VISIT:
${cities.map((c, i) => `${i + 1}. ${c.name}, ${c.country}`).join('\n')}

Consider:
1. Geographic proximity and travel efficiency
2. Available transportation options
3. Minimizing backtracking
4. Logical travel flow

RESPONSE FORMAT (JSON):
{
    "optimizedOrder": [
        {
            "order": 1,
            "cityName": "string",
            "reason": "string",
            "travelToNext": {
                "method": "flight/train/bus/car",
                "estimatedTime": "2 hours",
                "estimatedCost": number
            }
        }
    ],
    "totalTravelTime": "string",
    "savings": "string"
}

Respond ONLY with valid JSON.`;

        const response = await this.generateContent(prompt, { temperature: 0.4 });
        return this.parseJSONResponse(response);
    }

    // ==========================================
    // BUDGET OPTIMIZATION
    // ==========================================

    /**
     * Analyze and optimize trip budget
     */
    async optimizeBudget(tripData) {
        const {
            totalBudget,
            destinations,
            days,
            travelers,
            priorities,
            currentPlan
        } = tripData;

        const prompt = `You are a travel budget optimization expert. Analyze and optimize this trip budget.

TRIP DETAILS:
- Total Budget: ${totalBudget} ${tripData.currency || 'USD'}
- Destinations: ${destinations.join(', ')}
- Duration: ${days} days
- Travelers: ${travelers}
- Priorities: ${priorities?.join(', ') || 'Balanced experience'}

CURRENT SPENDING PLAN:
${JSON.stringify(currentPlan || {}, null, 2)}

TASK:
1. Analyze if the budget is realistic
2. Identify areas for potential savings
3. Suggest cost-effective alternatives
4. Provide a balanced budget allocation

RESPONSE FORMAT (JSON):
{
    "analysis": {
        "isRealistic": boolean,
        "budgetRating": "Tight/Moderate/Comfortable/Luxurious",
        "warningAreas": ["string"],
        "recommendations": ["string"]
    },
    "optimizedBudget": {
        "accommodation": {
            "allocated": number,
            "perNight": number,
            "suggestion": "string"
        },
        "transport": {
            "allocated": number,
            "breakdown": "string",
            "savingTips": ["string"]
        },
        "food": {
            "allocated": number,
            "perDay": number,
            "suggestion": "string"
        },
        "activities": {
            "allocated": number,
            "prioritized": ["string"],
            "freeAlternatives": ["string"]
        },
        "emergency": {
            "allocated": number,
            "percentage": number
        }
    },
    "savingTips": [
        {
            "tip": "string",
            "potentialSavings": number
        }
    ],
    "splurgeWorthy": ["string"]
}

Respond ONLY with valid JSON.`;

        const response = await this.generateContent(prompt, { temperature: 0.5 });
        return this.parseJSONResponse(response);
    }

    /**
     * Predict trip costs based on destination and style
     */
    async predictTripCosts(params) {
        const { destination, days, travelers, travelStyle } = params;

        const prompt = `Estimate travel costs for this trip.

TRIP:
- Destination: ${destination}
- Duration: ${days} days
- Travelers: ${travelers}
- Style: ${travelStyle || 'Mid-range'}

Provide cost estimates in USD.

RESPONSE FORMAT (JSON):
{
    "destination": "${destination}",
    "estimates": {
        "budget": {
            "daily": number,
            "total": number,
            "description": "string"
        },
        "midRange": {
            "daily": number,
            "total": number,
            "description": "string"
        },
        "luxury": {
            "daily": number,
            "total": number,
            "description": "string"
        }
    },
    "breakdown": {
        "accommodation": { "budget": number, "midRange": number, "luxury": number },
        "food": { "budget": number, "midRange": number, "luxury": number },
        "transport": { "budget": number, "midRange": number, "luxury": number },
        "activities": { "budget": number, "midRange": number, "luxury": number }
    },
    "costSavingSeasons": ["string"],
    "expensivePeriods": ["string"]
}

Respond ONLY with valid JSON.`;

        const response = await this.generateContent(prompt, { temperature: 0.5 });
        return this.parseJSONResponse(response);
    }

    // ==========================================
    // PERSONALIZED RECOMMENDATIONS
    // ==========================================

    /**
     * Get personalized destination recommendations
     */
    async getDestinationRecommendations(userProfile) {
        const {
            previousTrips,
            interests,
            budgetRange,
            preferredClimate,
            travelStyle,
            avoidCrowds
        } = userProfile;

        const prompt = `You are a travel recommendation expert. Suggest destinations based on this traveler profile.

TRAVELER PROFILE:
- Previous Destinations: ${previousTrips?.join(', ') || 'None specified'}
- Interests: ${interests?.join(', ') || 'General travel'}
- Budget Range: ${budgetRange || 'Mid-range'}
- Preferred Climate: ${preferredClimate || 'Any'}
- Travel Style: ${travelStyle || 'Balanced'}
- Avoid Crowds: ${avoidCrowds ? 'Yes' : 'No'}

TASK:
Recommend 5 destinations they haven't visited that match their profile.

RESPONSE FORMAT (JSON):
{
    "recommendations": [
        {
            "destination": "string",
            "country": "string",
            "matchScore": 95,
            "whyRecommended": "string",
            "bestTimeToVisit": "string",
            "estimatedDailyCost": number,
            "highlights": ["string"],
            "matchedInterests": ["string"],
            "imageSearchTerm": "string"
        }
    ],
    "hiddenGems": [
        {
            "destination": "string",
            "country": "string",
            "description": "string"
        }
    ]
}

Respond ONLY with valid JSON.`;

        const response = await this.generateContent(prompt, { temperature: 0.8 });
        return this.parseJSONResponse(response);
    }

    /**
     * Get activity recommendations for a specific city
     */
    async getActivityRecommendations(params) {
        const { city, country, interests, budget, duration, travelersType } = params;

        const prompt = `Recommend activities for a trip to ${city}, ${country}.

TRAVELER INFO:
- Interests: ${interests?.join(', ') || 'General sightseeing'}
- Budget Level: ${budget || 'Mid-range'}
- Duration: ${duration || '3 days'}
- Traveler Type: ${travelersType || 'Solo traveler'}

TASK:
Recommend 10 activities categorized by type.

RESPONSE FORMAT (JSON):
{
    "city": "${city}",
    "mustDo": [
        {
            "name": "string",
            "category": "string",
            "duration": "string",
            "cost": "Free/$/$$/$$",
            "bestTime": "string",
            "tips": "string"
        }
    ],
    "hiddenGems": [
        {
            "name": "string",
            "description": "string",
            "whySpecial": "string"
        }
    ],
    "foodExperiences": [
        {
            "name": "string",
            "type": "string",
            "priceRange": "string",
            "mustTry": "string"
        }
    ],
    "dayTrips": [
        {
            "destination": "string",
            "distance": "string",
            "highlights": "string"
        }
    ]
}

Respond ONLY with valid JSON.`;

        const response = await this.generateContent(prompt, { temperature: 0.7 });
        return this.parseJSONResponse(response);
    }

    // ==========================================
    // CONTENT GENERATION
    // ==========================================

    /**
     * Generate trip description/summary
     */
    async generateTripDescription(tripData) {
        const { name, destinations, startDate, endDate, highlights, activities } = tripData;

        const prompt = `Write an engaging trip description for this journey.

TRIP DETAILS:
- Name: ${name}
- Destinations: ${destinations.join(' → ')}
- Dates: ${startDate} to ${endDate}
- Key Highlights: ${highlights?.join(', ') || 'Multiple attractions'}
- Activities Planned: ${activities?.length || 'Various'}

Write 2-3 paragraphs that:
1. Create excitement about the journey
2. Mention key destinations and highlights
3. Set the tone for the adventure

RESPONSE FORMAT (JSON):
{
    "shortDescription": "One-liner (50 words max)",
    "fullDescription": "2-3 paragraphs",
    "hashtags": ["#tag1", "#tag2"],
    "emoji": "🌍"
}

Respond ONLY with valid JSON.`;

        const response = await this.generateContent(prompt, { temperature: 0.8 });
        return this.parseJSONResponse(response);
    }

    /**
     * Generate activity summary
     */
    async generateActivitySummary(activity) {
        const prompt = `Write a brief, engaging summary for this activity.

ACTIVITY: ${activity.name}
LOCATION: ${activity.city}, ${activity.country}
CATEGORY: ${activity.category}
DURATION: ${activity.duration}
DETAILS: ${activity.description || 'No additional details'}

Write a 2-3 sentence summary that:
1. Captures what makes it special
2. Mentions practical info
3. Creates interest

RESPONSE FORMAT (JSON):
{
    "summary": "string",
    "highlights": ["string"],
    "proTip": "string",
    "bestFor": ["string"]
}

Respond ONLY with valid JSON.`;

        const response = await this.generateContent(prompt, { temperature: 0.7 });
        return this.parseJSONResponse(response);
    }

    /**
     * Generate travel tips for a destination
     */
    async generateTravelTips(destination) {
        const prompt = `Provide essential travel tips for visiting ${destination}.

Cover these categories:
1. Before You Go (preparation)
2. Getting Around (transport)
3. Money & Budget
4. Safety & Health
5. Cultural Tips & Etiquette
6. Best Times & Weather
7. What to Pack
8. Common Scams to Avoid

RESPONSE FORMAT (JSON):
{
    "destination": "${destination}",
    "tips": {
        "beforeYouGo": ["string"],
        "gettingAround": ["string"],
        "moneyAndBudget": ["string"],
        "safetyAndHealth": ["string"],
        "culturalTips": ["string"],
        "bestTimes": {
            "peak": "string",
            "shoulder": "string",
            "offPeak": "string",
            "recommendation": "string"
        },
        "packingList": ["string"],
        "scamsToAvoid": ["string"]
    },
    "quickFacts": {
        "language": "string",
        "currency": "string",
        "timezone": "string",
        "plugType": "string"
    }
}

Respond ONLY with valid JSON.`;

        const response = await this.generateContent(prompt, { temperature: 0.6 });
        return this.parseJSONResponse(response);
    }

    /**
     * Generate social media caption for sharing
     */
    async generateSocialCaption(params) {
        const { tripName, destination, highlights, platform, mood } = params;

        const prompt = `Create a social media caption for sharing a trip.

TRIP: ${tripName}
DESTINATION: ${destination}
HIGHLIGHTS: ${highlights?.join(', ') || 'Amazing experiences'}
PLATFORM: ${platform || 'Instagram'}
MOOD: ${mood || 'Excited'}

Create captions for different platforms.

RESPONSE FORMAT (JSON):
{
    "instagram": {
        "caption": "string (with emojis)",
        "hashtags": ["string"]
    },
    "twitter": {
        "tweet": "string (under 280 chars)"
    },
    "facebook": {
        "post": "string"
    },
    "linkedin": {
        "post": "string (professional tone)"
    }
}

Respond ONLY with valid JSON.`;

        const response = await this.generateContent(prompt, { temperature: 0.9 });
        return this.parseJSONResponse(response);
    }

    // ==========================================
    // CHAT ASSISTANT
    // ==========================================

    /**
     * Travel planning chat assistant
     */
    async chat(userMessage, conversationHistory = [], tripContext = null) {
        const systemContext = `You are GlobeTrotter AI, an expert travel planning assistant. 
You help users plan trips, suggest destinations, optimize budgets, and provide travel advice.
Be friendly, helpful, and provide specific, actionable recommendations.
${tripContext ? `Current trip context: ${JSON.stringify(tripContext)}` : ''}`;

        const messages = [
            { role: 'system', content: systemContext },
            ...conversationHistory.slice(-10), // Last 10 messages for context
            { role: 'user', content: userMessage }
        ];

        const prompt = messages.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n\n');

        const response = await this.generateContent(prompt, { temperature: 0.7, maxTokens: 1024 });

        return {
            message: response,
            suggestions: this.extractSuggestions(response)
        };
    }

    /**
     * Extract actionable suggestions from response
     */
    extractSuggestions(text) {
        const suggestions = [];

        // Look for numbered lists or bullet points
        const listItems = text.match(/(?:^|\n)[\d•\-\*]\s*(.+)/g);
        if (listItems) {
            listItems.slice(0, 5).forEach(item => {
                suggestions.push(item.replace(/^[\d•\-\*\.\s]+/, '').trim());
            });
        }

        return suggestions;
    }
}

// Singleton instance
const aiService = new AIService();

module.exports = aiService;
