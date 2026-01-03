/**
 * Budget Service
 * Business logic for trip budget calculations and analytics
 */
const db = require('../config/database');

/**
 * Calculate complete budget breakdown for a trip
 * Aggregates all costs from stops, activities, and expenses
 * 
 * @param {number} tripId - Trip ID
 * @returns {object} Structured budget breakdown
 */
async function calculateTripBudget(tripId) {
    // Get trip details
    const trip = await db.findOne(
        `SELECT id, name, total_budget, currency_code, start_date, end_date,
                DATEDIFF(end_date, start_date) + 1 as duration_days
         FROM trips WHERE id = ?`,
        [tripId]
    );

    if (!trip) {
        throw new Error('Trip not found');
    }

    // Get budget categories with allocated/spent
    const categories = await db.query(
        `SELECT 
            category,
            allocated_amount,
            spent_amount,
            CASE WHEN allocated_amount > 0 
                THEN ROUND((spent_amount / allocated_amount) * 100, 1)
                ELSE 0 
            END as percent_used
         FROM budgets WHERE trip_id = ?`,
        [tripId]
    );

    // Calculate accommodation costs from trip_stops
    const accommodationCosts = await db.findOne(
        `SELECT COALESCE(SUM(accommodation_budget), 0) as total
         FROM trip_stops WHERE trip_id = ?`,
        [tripId]
    );

    // Calculate transport costs from trip_stops
    const transportCosts = await db.findOne(
        `SELECT COALESCE(SUM(transport_budget), 0) as total
         FROM trip_stops WHERE trip_id = ?`,
        [tripId]
    );

    // Calculate estimated activity costs
    const activityCosts = await db.findOne(
        `SELECT COALESCE(SUM(ta.estimated_cost), 0) as estimated,
                COALESCE(SUM(ta.actual_cost), 0) as actual
         FROM trip_activities ta
         JOIN trip_stops ts ON ta.trip_stop_id = ts.id
         WHERE ts.trip_id = ?`,
        [tripId]
    );

    // Get actual expenses by category
    const expensesByCategory = await db.query(
        `SELECT 
            b.category,
            COALESCE(SUM(e.amount), 0) as total_spent,
            COUNT(e.id) as expense_count
         FROM budgets b
         LEFT JOIN expenses e ON b.id = e.budget_id
         WHERE b.trip_id = ?
         GROUP BY b.category`,
        [tripId]
    );

    // Get spending by day
    const dailyBreakdown = await db.query(
        `SELECT 
            e.expense_date as date,
            b.category,
            SUM(e.amount) as amount
         FROM expenses e
         LEFT JOIN budgets b ON e.budget_id = b.id
         WHERE e.trip_id = ?
         GROUP BY e.expense_date, b.category
         ORDER BY e.expense_date`,
        [tripId]
    );

    // Get spending by stop (city)
    const spendingByStop = await db.query(
        `SELECT 
            ts.id as stop_id,
            c.name as city_name,
            ts.accommodation_budget,
            ts.transport_budget,
            COALESCE(SUM(ta.estimated_cost), 0) as estimated_activities,
            COALESCE(SUM(ta.actual_cost), 0) as actual_activities
         FROM trip_stops ts
         JOIN cities c ON ts.city_id = c.id
         LEFT JOIN trip_activities ta ON ts.id = ta.trip_stop_id
         WHERE ts.trip_id = ?
         GROUP BY ts.id
         ORDER BY ts.order_index`,
        [tripId]
    );

    // Calculate totals
    const totalAllocated = categories.reduce((sum, c) => sum + parseFloat(c.allocated_amount || 0), 0);
    const totalSpent = categories.reduce((sum, c) => sum + parseFloat(c.spent_amount || 0), 0);
    const totalEstimated = parseFloat(accommodationCosts.total) +
        parseFloat(transportCosts.total) +
        parseFloat(activityCosts.estimated);

    // Build result
    return {
        tripId: trip.id,
        tripName: trip.name,
        currency: trip.currency_code,
        duration: trip.duration_days || 0,
        dates: {
            start: trip.start_date,
            end: trip.end_date
        },

        // Overall summary
        summary: {
            totalBudget: parseFloat(trip.total_budget || 0),
            totalAllocated,
            totalEstimated,
            totalSpent,
            remaining: parseFloat(trip.total_budget || 0) - totalSpent,
            percentUsed: trip.total_budget > 0
                ? Math.round((totalSpent / trip.total_budget) * 100)
                : 0,
            dailyAverage: trip.duration_days > 0
                ? Math.round(totalSpent / trip.duration_days)
                : 0,
            dailyBudget: trip.duration_days > 0 && trip.total_budget > 0
                ? Math.round(trip.total_budget / trip.duration_days)
                : 0,
            isOverBudget: totalSpent > parseFloat(trip.total_budget || 0),
            variance: totalEstimated - parseFloat(trip.total_budget || 0)
        },

        // Breakdown by category
        byCategory: categories.map(cat => ({
            category: cat.category,
            allocated: parseFloat(cat.allocated_amount || 0),
            spent: parseFloat(cat.spent_amount || 0),
            remaining: parseFloat(cat.allocated_amount || 0) - parseFloat(cat.spent_amount || 0),
            percentUsed: parseFloat(cat.percent_used || 0),
            status: getSpendingStatus(cat.allocated_amount, cat.spent_amount)
        })),

        // Estimated costs from itinerary planning
        estimatedFromItinerary: {
            accommodation: parseFloat(accommodationCosts.total || 0),
            transport: parseFloat(transportCosts.total || 0),
            activities: parseFloat(activityCosts.estimated || 0),
            activitiesActual: parseFloat(activityCosts.actual || 0),
            total: totalEstimated
        },

        // Expenses grouped by category
        expensesByCategory: expensesByCategory.map(e => ({
            category: e.category,
            totalSpent: parseFloat(e.total_spent || 0),
            expenseCount: e.expense_count
        })),

        // Spending by city/stop
        byStop: spendingByStop.map(stop => ({
            stopId: stop.stop_id,
            cityName: stop.city_name,
            accommodation: parseFloat(stop.accommodation_budget || 0),
            transport: parseFloat(stop.transport_budget || 0),
            activitiesEstimated: parseFloat(stop.estimated_activities || 0),
            activitiesActual: parseFloat(stop.actual_activities || 0),
            total: parseFloat(stop.accommodation_budget || 0) +
                parseFloat(stop.transport_budget || 0) +
                parseFloat(stop.estimated_activities || 0)
        })),

        // Daily breakdown for charts
        dailyBreakdown: processDailyBreakdown(dailyBreakdown),

        // Budget alerts
        alerts: generateBudgetAlerts(categories, trip.total_budget, totalSpent)
    };
}

/**
 * Get spending status based on percent used
 */
function getSpendingStatus(allocated, spent) {
    if (!allocated || allocated <= 0) return 'unallocated';
    const percent = (spent / allocated) * 100;
    if (percent > 100) return 'over';
    if (percent > 90) return 'critical';
    if (percent > 75) return 'warning';
    return 'good';
}

/**
 * Process daily breakdown for chart display
 */
function processDailyBreakdown(data) {
    const byDate = {};

    data.forEach(row => {
        const dateKey = row.date
            ? (row.date instanceof Date ? row.date.toISOString().split('T')[0] : row.date)
            : 'unscheduled';

        if (!byDate[dateKey]) {
            byDate[dateKey] = {
                date: dateKey,
                total: 0,
                categories: {}
            };
        }

        const category = row.category || 'misc';
        byDate[dateKey].categories[category] = parseFloat(row.amount || 0);
        byDate[dateKey].total += parseFloat(row.amount || 0);
    });

    return Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Generate budget alerts based on spending patterns
 */
function generateBudgetAlerts(categories, totalBudget, totalSpent) {
    const alerts = [];

    // Overall budget alert
    const overallPercent = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

    if (overallPercent > 100) {
        alerts.push({
            type: 'danger',
            category: 'overall',
            message: `You've exceeded your total budget by ${Math.round(overallPercent - 100)}%`,
            icon: '🚨'
        });
    } else if (overallPercent > 90) {
        alerts.push({
            type: 'warning',
            category: 'overall',
            message: `You've used ${Math.round(overallPercent)}% of your total budget`,
            icon: '⚠️'
        });
    } else if (overallPercent > 75) {
        alerts.push({
            type: 'info',
            category: 'overall',
            message: `You've used ${Math.round(overallPercent)}% of your budget`,
            icon: '💡'
        });
    }

    // Category-specific alerts
    categories.forEach(cat => {
        const allocated = parseFloat(cat.allocated_amount || 0);
        const spent = parseFloat(cat.spent_amount || 0);

        if (allocated > 0) {
            const percentUsed = (spent / allocated) * 100;

            if (spent > allocated) {
                alerts.push({
                    type: 'danger',
                    category: cat.category,
                    message: `${formatCategoryName(cat.category)} is over budget by ${Math.round(percentUsed - 100)}%`,
                    overage: spent - allocated,
                    icon: '🔴'
                });
            } else if (percentUsed > 90) {
                alerts.push({
                    type: 'warning',
                    category: cat.category,
                    message: `${formatCategoryName(cat.category)} is at ${Math.round(percentUsed)}% of allocated budget`,
                    remaining: allocated - spent,
                    icon: '🟡'
                });
            }
        }
    });

    return alerts;
}

/**
 * Format category name for display
 */
function formatCategoryName(category) {
    return category.charAt(0).toUpperCase() + category.slice(1);
}

/**
 * Calculate recommended budget allocation based on trip details
 */
async function suggestBudgetAllocation(tripId) {
    const trip = await db.findOne(
        `SELECT total_budget, currency_code,
                DATEDIFF(end_date, start_date) + 1 as duration_days
         FROM trips WHERE id = ?`,
        [tripId]
    );

    if (!trip || !trip.total_budget) {
        return null;
    }

    const totalBudget = parseFloat(trip.total_budget);

    // Standard allocation percentages (can be adjusted)
    const allocations = {
        accommodation: 0.30,  // 30%
        transport: 0.20,     // 20%
        food: 0.25,          // 25%
        activities: 0.15,    // 15%
        shopping: 0.05,      // 5%
        misc: 0.05           // 5%
    };

    return {
        totalBudget,
        duration: trip.duration_days,
        dailyBudget: Math.round(totalBudget / (trip.duration_days || 1)),
        suggestions: Object.entries(allocations).map(([category, percent]) => ({
            category,
            suggestedAmount: Math.round(totalBudget * percent),
            percentage: percent * 100,
            dailyAmount: Math.round((totalBudget * percent) / (trip.duration_days || 1))
        }))
    };
}

/**
 * Get budget comparison with similar trips (for AI insights)
 */
async function getBudgetInsights(tripId) {
    const trip = await db.findOne(
        `SELECT t.total_budget, t.currency_code,
                DATEDIFF(t.end_date, t.start_date) + 1 as duration_days,
                COUNT(DISTINCT ts.id) as stop_count
         FROM trips t
         LEFT JOIN trip_stops ts ON t.id = ts.trip_id
         WHERE t.id = ?
         GROUP BY t.id`,
        [tripId]
    );

    if (!trip) return null;

    // Get spending efficiency
    const budgetData = await calculateTripBudget(tripId);

    const insights = {
        efficiency: budgetData.summary.percentUsed < 100
            ? 'under_budget'
            : budgetData.summary.percentUsed === 100
                ? 'on_budget'
                : 'over_budget',
        topSpendingCategory: budgetData.byCategory
            .sort((a, b) => b.spent - a.spent)[0]?.category || 'none',
        savingOpportunities: [],
        recommendations: []
    };

    // Find saving opportunities
    budgetData.byCategory.forEach(cat => {
        if (cat.status === 'over' || cat.status === 'critical') {
            insights.savingOpportunities.push({
                category: cat.category,
                message: `Consider reducing ${cat.category} expenses`,
                potentialSavings: cat.spent - cat.allocated
            });
        }
    });

    // Add recommendations
    if (budgetData.summary.dailyAverage > budgetData.summary.dailyBudget) {
        insights.recommendations.push({
            type: 'warning',
            message: `Your daily spending ($${budgetData.summary.dailyAverage}) exceeds your daily budget ($${budgetData.summary.dailyBudget})`
        });
    }

    return insights;
}

module.exports = {
    calculateTripBudget,
    suggestBudgetAllocation,
    getBudgetInsights
};
