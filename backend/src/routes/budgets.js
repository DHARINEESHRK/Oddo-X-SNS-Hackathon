/**
 * Budget Routes
 * Budget management and expense tracking
 */
const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');

const db = require('../config/database');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

/**
 * GET /api/budgets/trip/:tripId
 * Get complete budget overview for a trip
 */
router.get('/trip/:tripId', async (req, res, next) => {
    try {
        const tripId = req.params.tripId;

        // Verify ownership
        const trip = await db.findOne(
            'SELECT id, total_budget, currency_code FROM trips WHERE id = ? AND user_id = ?',
            [tripId, req.user.userId]
        );

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: 'Trip not found'
            });
        }

        // Get budget categories
        const categories = await db.query(
            'SELECT * FROM budgets WHERE trip_id = ?',
            [tripId]
        );

        // Get total allocated and spent
        const totals = await db.findOne(
            `SELECT 
                COALESCE(SUM(allocated_amount), 0) as total_allocated,
                COALESCE(SUM(spent_amount), 0) as total_spent
             FROM budgets WHERE trip_id = ?`,
            [tripId]
        );

        // Get spending by day
        const dailySpending = await db.query(
            `SELECT 
                expense_date,
                SUM(amount) as daily_total,
                COUNT(*) as expense_count
             FROM expenses
             WHERE trip_id = ?
             GROUP BY expense_date
             ORDER BY expense_date`,
            [tripId]
        );

        // Get recent expenses
        const recentExpenses = await db.query(
            `SELECT e.*, b.category
             FROM expenses e
             LEFT JOIN budgets b ON e.budget_id = b.id
             WHERE e.trip_id = ?
             ORDER BY e.expense_date DESC, e.created_at DESC
             LIMIT 10`,
            [tripId]
        );

        res.json({
            success: true,
            data: {
                trip_budget: trip.total_budget,
                currency: trip.currency_code,
                categories,
                totals: {
                    ...totals,
                    remaining: trip.total_budget - totals.total_spent,
                    percentUsed: trip.total_budget > 0
                        ? Math.round((totals.total_spent / trip.total_budget) * 100)
                        : 0
                },
                dailySpending,
                recentExpenses
            }
        });

    } catch (error) {
        next(error);
    }
});

/**
 * PUT /api/budgets/:id
 * Update budget category allocation
 */
router.put('/:id',
    [
        body('allocated_amount').optional().isFloat({ min: 0 }),
        body('notes').optional().isLength({ max: 500 })
    ],
    async (req, res, next) => {
        try {
            const budgetId = req.params.id;
            const { allocated_amount, notes } = req.body;

            // Verify ownership through trip
            const budget = await db.findOne(
                `SELECT b.id FROM budgets b
                 JOIN trips t ON b.trip_id = t.id
                 WHERE b.id = ? AND t.user_id = ?`,
                [budgetId, req.user.userId]
            );

            if (!budget) {
                return res.status(404).json({
                    success: false,
                    message: 'Budget not found'
                });
            }

            await db.update(
                `UPDATE budgets SET
                    allocated_amount = COALESCE(?, allocated_amount),
                    notes = COALESCE(?, notes)
                 WHERE id = ?`,
                [allocated_amount, notes, budgetId]
            );

            const updated = await db.findOne('SELECT * FROM budgets WHERE id = ?', [budgetId]);

            res.json({
                success: true,
                message: 'Budget updated',
                data: updated
            });

        } catch (error) {
            next(error);
        }
    }
);

/**
 * POST /api/budgets/trip/:tripId/expenses
 * Add an expense
 */
router.post('/trip/:tripId/expenses',
    [
        body('description').trim().isLength({ min: 1, max: 255 }),
        body('amount').isFloat({ min: 0.01 }),
        body('expense_date').isISO8601(),
        body('category').isIn(['transport', 'accommodation', 'food', 'activities', 'shopping', 'emergency', 'misc'])
    ],
    async (req, res, next) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    errors: errors.array()
                });
            }

            const tripId = req.params.tripId;
            const { description, amount, expense_date, category, payment_method, notes, trip_activity_id } = req.body;

            // Verify ownership
            const trip = await db.findOne(
                'SELECT id, currency_code FROM trips WHERE id = ? AND user_id = ?',
                [tripId, req.user.userId]
            );

            if (!trip) {
                return res.status(404).json({
                    success: false,
                    message: 'Trip not found'
                });
            }

            // Get budget ID for category
            const budget = await db.findOne(
                'SELECT id FROM budgets WHERE trip_id = ? AND category = ?',
                [tripId, category]
            );

            // Create expense
            const expenseId = await db.insert(
                `INSERT INTO expenses 
                 (trip_id, budget_id, trip_activity_id, description, amount, currency_code, 
                  expense_date, payment_method, notes)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [tripId, budget?.id, trip_activity_id || null, description, amount,
                    trip.currency_code, expense_date, payment_method, notes]
            );

            // Update spent amount in budget
            if (budget) {
                await db.update(
                    'UPDATE budgets SET spent_amount = spent_amount + ? WHERE id = ?',
                    [amount, budget.id]
                );
            }

            const expense = await db.findOne('SELECT * FROM expenses WHERE id = ?', [expenseId]);

            res.status(201).json({
                success: true,
                message: 'Expense added',
                data: expense
            });

        } catch (error) {
            next(error);
        }
    }
);

/**
 * GET /api/budgets/trip/:tripId/expenses
 * Get all expenses for a trip
 */
router.get('/trip/:tripId/expenses', async (req, res, next) => {
    try {
        const tripId = req.params.tripId;
        const { category, start_date, end_date, page = 1, limit = 50 } = req.query;
        const offset = (page - 1) * limit;

        // Verify ownership
        const trip = await db.findOne(
            'SELECT id FROM trips WHERE id = ? AND user_id = ?',
            [tripId, req.user.userId]
        );

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: 'Trip not found'
            });
        }

        let whereConditions = ['e.trip_id = ?'];
        const params = [tripId];

        if (category) {
            whereConditions.push('b.category = ?');
            params.push(category);
        }

        if (start_date) {
            whereConditions.push('e.expense_date >= ?');
            params.push(start_date);
        }

        if (end_date) {
            whereConditions.push('e.expense_date <= ?');
            params.push(end_date);
        }

        const whereClause = 'WHERE ' + whereConditions.join(' AND ');

        const expenses = await db.query(
            `SELECT e.*, b.category
             FROM expenses e
             LEFT JOIN budgets b ON e.budget_id = b.id
             ${whereClause}
             ORDER BY e.expense_date DESC, e.created_at DESC
             LIMIT ? OFFSET ?`,
            [...params, parseInt(limit), parseInt(offset)]
        );

        const countResult = await db.findOne(
            `SELECT COUNT(*) as total
             FROM expenses e
             LEFT JOIN budgets b ON e.budget_id = b.id
             ${whereClause}`,
            params
        );

        res.json({
            success: true,
            data: {
                expenses,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: countResult.total
                }
            }
        });

    } catch (error) {
        next(error);
    }
});

/**
 * PUT /api/budgets/expenses/:id
 * Update an expense
 */
router.put('/expenses/:id', async (req, res, next) => {
    try {
        const expenseId = req.params.id;
        const updates = req.body;

        // Verify ownership
        const expense = await db.findOne(
            `SELECT e.id, e.amount, e.budget_id
             FROM expenses e
             JOIN trips t ON e.trip_id = t.id
             WHERE e.id = ? AND t.user_id = ?`,
            [expenseId, req.user.userId]
        );

        if (!expense) {
            return res.status(404).json({
                success: false,
                message: 'Expense not found'
            });
        }

        // If amount changed, update budget spent
        if (updates.amount !== undefined && expense.budget_id) {
            const difference = updates.amount - expense.amount;
            await db.update(
                'UPDATE budgets SET spent_amount = spent_amount + ? WHERE id = ?',
                [difference, expense.budget_id]
            );
        }

        await db.update(
            `UPDATE expenses SET
                description = COALESCE(?, description),
                amount = COALESCE(?, amount),
                expense_date = COALESCE(?, expense_date),
                payment_method = COALESCE(?, payment_method),
                notes = COALESCE(?, notes)
             WHERE id = ?`,
            [updates.description, updates.amount, updates.expense_date,
            updates.payment_method, updates.notes, expenseId]
        );

        const updated = await db.findOne('SELECT * FROM expenses WHERE id = ?', [expenseId]);

        res.json({
            success: true,
            message: 'Expense updated',
            data: updated
        });

    } catch (error) {
        next(error);
    }
});

/**
 * DELETE /api/budgets/expenses/:id
 * Delete an expense
 */
router.delete('/expenses/:id', async (req, res, next) => {
    try {
        const expenseId = req.params.id;

        // Get expense details first
        const expense = await db.findOne(
            `SELECT e.id, e.amount, e.budget_id
             FROM expenses e
             JOIN trips t ON e.trip_id = t.id
             WHERE e.id = ? AND t.user_id = ?`,
            [expenseId, req.user.userId]
        );

        if (!expense) {
            return res.status(404).json({
                success: false,
                message: 'Expense not found'
            });
        }

        // Update budget spent amount
        if (expense.budget_id) {
            await db.update(
                'UPDATE budgets SET spent_amount = GREATEST(spent_amount - ?, 0) WHERE id = ?',
                [expense.amount, expense.budget_id]
            );
        }

        await db.update('DELETE FROM expenses WHERE id = ?', [expenseId]);

        res.json({
            success: true,
            message: 'Expense deleted'
        });

    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/budgets/trip/:tripId/analytics
 * Get budget analytics for a trip
 */
router.get('/trip/:tripId/analytics', async (req, res, next) => {
    try {
        const tripId = req.params.tripId;

        // Verify ownership
        const trip = await db.findOne(
            'SELECT id, total_budget, start_date, end_date FROM trips WHERE id = ? AND user_id = ?',
            [tripId, req.user.userId]
        );

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: 'Trip not found'
            });
        }

        // Spending by category
        const byCategory = await db.query(
            `SELECT 
                b.category,
                b.allocated_amount,
                b.spent_amount,
                CASE WHEN b.allocated_amount > 0 
                    THEN ROUND((b.spent_amount / b.allocated_amount) * 100, 1)
                    ELSE 0 END as percent_used
             FROM budgets b
             WHERE b.trip_id = ?
             ORDER BY b.spent_amount DESC`,
            [tripId]
        );

        // Daily average
        const dailyStats = await db.findOne(
            `SELECT 
                COUNT(DISTINCT expense_date) as days_with_expenses,
                ROUND(AVG(daily_total), 2) as avg_daily_spending
             FROM (
                SELECT expense_date, SUM(amount) as daily_total
                FROM expenses
                WHERE trip_id = ?
                GROUP BY expense_date
             ) as daily`,
            [tripId]
        );

        // Highest spending days
        const highestDays = await db.query(
            `SELECT expense_date, SUM(amount) as total
             FROM expenses
             WHERE trip_id = ?
             GROUP BY expense_date
             ORDER BY total DESC
             LIMIT 5`,
            [tripId]
        );

        // Spending trend (last 7 entries)
        const trend = await db.query(
            `SELECT expense_date, SUM(amount) as total
             FROM expenses
             WHERE trip_id = ?
             GROUP BY expense_date
             ORDER BY expense_date DESC
             LIMIT 7`,
            [tripId]
        );

        res.json({
            success: true,
            data: {
                byCategory,
                dailyStats,
                highestDays,
                trend: trend.reverse()
            }
        });

    } catch (error) {
        next(error);
    }
});

// ===================
// BUDGET CALCULATION SERVICE ENDPOINTS
// ===================

const { calculateTripBudget, suggestBudgetAllocation, getBudgetInsights } = require('../services/budgetService');

/**
 * GET /api/budgets/trip/:tripId/calculate
 * Get complete calculated budget breakdown
 */
router.get('/trip/:tripId/calculate', async (req, res, next) => {
    try {
        const tripId = req.params.tripId;

        // Verify ownership
        const trip = await db.findOne(
            'SELECT id FROM trips WHERE id = ? AND user_id = ?',
            [tripId, req.user.userId]
        );

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: 'Trip not found'
            });
        }

        const budgetBreakdown = await calculateTripBudget(tripId);

        res.json({
            success: true,
            data: budgetBreakdown
        });

    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/budgets/trip/:tripId/suggestions
 * Get AI-suggested budget allocation
 */
router.get('/trip/:tripId/suggestions', async (req, res, next) => {
    try {
        const tripId = req.params.tripId;

        // Verify ownership
        const trip = await db.findOne(
            'SELECT id FROM trips WHERE id = ? AND user_id = ?',
            [tripId, req.user.userId]
        );

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: 'Trip not found'
            });
        }

        const suggestions = await suggestBudgetAllocation(tripId);

        if (!suggestions) {
            return res.status(400).json({
                success: false,
                message: 'Please set a total budget first'
            });
        }

        res.json({
            success: true,
            data: suggestions
        });

    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/budgets/trip/:tripId/insights
 * Get budget insights and recommendations
 */
router.get('/trip/:tripId/insights', async (req, res, next) => {
    try {
        const tripId = req.params.tripId;

        // Verify ownership
        const trip = await db.findOne(
            'SELECT id FROM trips WHERE id = ? AND user_id = ?',
            [tripId, req.user.userId]
        );

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: 'Trip not found'
            });
        }

        const insights = await getBudgetInsights(tripId);

        res.json({
            success: true,
            data: insights
        });

    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/budgets/trip/:tripId/auto-allocate
 * Apply suggested budget allocation
 */
router.post('/trip/:tripId/auto-allocate', async (req, res, next) => {
    try {
        const tripId = req.params.tripId;

        // Verify ownership
        const trip = await db.findOne(
            'SELECT id, total_budget FROM trips WHERE id = ? AND user_id = ?',
            [tripId, req.user.userId]
        );

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: 'Trip not found'
            });
        }

        if (!trip.total_budget || trip.total_budget <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Please set a total budget first'
            });
        }

        const suggestions = await suggestBudgetAllocation(tripId);

        // Apply suggested allocations
        for (const suggestion of suggestions.suggestions) {
            await db.update(
                'UPDATE budgets SET allocated_amount = ? WHERE trip_id = ? AND category = ?',
                [suggestion.suggestedAmount, tripId, suggestion.category]
            );
        }

        // Get updated budgets
        const updatedBudgets = await db.query(
            'SELECT * FROM budgets WHERE trip_id = ?',
            [tripId]
        );

        res.json({
            success: true,
            message: 'Budget allocation applied',
            data: {
                totalBudget: suggestions.totalBudget,
                categories: updatedBudgets
            }
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
