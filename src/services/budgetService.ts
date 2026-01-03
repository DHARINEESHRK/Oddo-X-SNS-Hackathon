/**
 * Budget Service
 * Budget management and expense tracking
 */
import { get, post, put, del } from './api';

export interface Budget {
    id: number;
    trip_id: number;
    category: 'transport' | 'accommodation' | 'food' | 'activities' | 'shopping' | 'emergency' | 'misc';
    allocated_amount: number;
    spent_amount: number;
    currency_code: string;
    notes?: string;
}

export interface Expense {
    id: number;
    trip_id: number;
    budget_id?: number;
    trip_activity_id?: number;
    description: string;
    amount: number;
    currency_code: string;
    expense_date: string;
    payment_method?: string;
    receipt_url?: string;
    notes?: string;
    category?: string;
    created_at: string;
}

export interface BudgetOverview {
    trip_budget: number;
    currency: string;
    categories: Budget[];
    totals: {
        total_allocated: number;
        total_spent: number;
        remaining: number;
        percentUsed: number;
    };
    dailySpending: { expense_date: string; daily_total: number; expense_count: number }[];
    recentExpenses: Expense[];
}

export interface BudgetAnalytics {
    byCategory: {
        category: string;
        allocated_amount: number;
        spent_amount: number;
        percent_used: number;
    }[];
    dailyStats: {
        days_with_expenses: number;
        avg_daily_spending: number;
    };
    highestDays: { expense_date: string; total: number }[];
    trend: { expense_date: string; total: number }[];
}

/**
 * Get budget overview for a trip
 */
export async function getTripBudget(tripId: number): Promise<{ success: boolean; data?: BudgetOverview; message?: string }> {
    return get(`/budgets/trip/${tripId}`);
}

/**
 * Update budget category allocation
 */
export async function updateBudget(budgetId: number, data: {
    allocated_amount?: number;
    notes?: string;
}): Promise<{ success: boolean; data?: Budget; message?: string }> {
    return put(`/budgets/${budgetId}`, data);
}

/**
 * Add expense to trip
 */
export async function addExpense(tripId: number, data: {
    description: string;
    amount: number;
    expense_date: string;
    category: Budget['category'];
    payment_method?: string;
    notes?: string;
    trip_activity_id?: number;
}): Promise<{ success: boolean; data?: Expense; message?: string }> {
    return post(`/budgets/trip/${tripId}/expenses`, data);
}

/**
 * Get all expenses for a trip
 */
export async function getTripExpenses(tripId: number, params?: {
    category?: string;
    start_date?: string;
    end_date?: string;
    page?: number;
    limit?: number;
}): Promise<{ success: boolean; data?: { expenses: Expense[]; pagination: any }; message?: string }> {
    const queryParams = new URLSearchParams();
    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined) {
                queryParams.append(key, String(value));
            }
        });
    }

    return get(`/budgets/trip/${tripId}/expenses${queryParams.toString() ? `?${queryParams}` : ''}`);
}

/**
 * Update expense
 */
export async function updateExpense(expenseId: number, data: Partial<Expense>): Promise<{ success: boolean; data?: Expense; message?: string }> {
    return put(`/budgets/expenses/${expenseId}`, data);
}

/**
 * Delete expense
 */
export async function deleteExpense(expenseId: number): Promise<{ success: boolean; message?: string }> {
    return del(`/budgets/expenses/${expenseId}`);
}

/**
 * Get budget analytics for a trip
 */
export async function getBudgetAnalytics(tripId: number): Promise<{ success: boolean; data?: BudgetAnalytics; message?: string }> {
    return get(`/budgets/trip/${tripId}/analytics`);
}

export default {
    getTripBudget,
    updateBudget,
    addExpense,
    getTripExpenses,
    updateExpense,
    deleteExpense,
    getBudgetAnalytics
};
