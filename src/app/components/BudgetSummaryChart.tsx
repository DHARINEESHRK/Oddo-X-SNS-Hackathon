/**
 * BudgetSummaryChart - Premium Budget Visualization Component
 * Features: Animated pie chart, progress bars, and spending breakdown
 */
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import {
    Wallet,
    TrendingUp,
    TrendingDown,
    AlertTriangle,
    CheckCircle,
    DollarSign,
    Plane,
    Home,
    Utensils,
    Camera,
    ShoppingBag,
    HelpCircle
} from 'lucide-react';

interface BudgetCategory {
    category: string;
    allocated: number;
    spent: number;
    percentUsed: number;
}

interface BudgetSummary {
    totalBudget: number;
    totalAllocated: number;
    totalSpent: number;
    remaining: number;
    percentUsed: number;
    isOverBudget: boolean;
}

interface BudgetSummaryChartProps {
    summary: BudgetSummary;
    categories: BudgetCategory[];
    currency?: string;
    className?: string;
}

// Category configurations
const categoryConfig: Record<string, { icon: React.ReactNode; color: string; gradient: string }> = {
    transport: {
        icon: <Plane className="w-4 h-4" />,
        color: '#3B82F6',
        gradient: 'from-blue-500 to-blue-600'
    },
    accommodation: {
        icon: <Home className="w-4 h-4" />,
        color: '#8B5CF6',
        gradient: 'from-purple-500 to-purple-600'
    },
    food: {
        icon: <Utensils className="w-4 h-4" />,
        color: '#F59E0B',
        gradient: 'from-amber-500 to-amber-600'
    },
    activities: {
        icon: <Camera className="w-4 h-4" />,
        color: '#10B981',
        gradient: 'from-emerald-500 to-emerald-600'
    },
    shopping: {
        icon: <ShoppingBag className="w-4 h-4" />,
        color: '#EC4899',
        gradient: 'from-pink-500 to-pink-600'
    },
    misc: {
        icon: <HelpCircle className="w-4 h-4" />,
        color: '#6B7280',
        gradient: 'from-gray-500 to-gray-600'
    },
    emergency: {
        icon: <AlertTriangle className="w-4 h-4" />,
        color: '#EF4444',
        gradient: 'from-red-500 to-red-600'
    }
};

// Format currency
function formatCurrency(amount: number, currency: string = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

// Custom tooltip for pie chart
const CustomTooltip = ({ active, payload, currency }: any) => {
    if (!active || !payload?.length) return null;

    const data = payload[0];
    return (
        <div className="bg-white/95 backdrop-blur-sm rounded-lg shadow-xl border border-gray-100 px-4 py-3">
            <p className="font-medium text-gray-900 capitalize">{data.name}</p>
            <p className="text-sm text-gray-600">
                Spent: <span className="font-semibold text-gray-900">{formatCurrency(data.value, currency)}</span>
            </p>
            <p className="text-xs text-gray-400">{Math.round(data.percent * 100)}% of total</p>
        </div>
    );
};

// Animated progress bar
function AnimatedProgressBar({
    percent,
    color,
    height = 8,
    showGlow = false
}: {
    percent: number;
    color: string;
    height?: number;
    showGlow?: boolean;
}) {
    const clampedPercent = Math.min(100, Math.max(0, percent));
    const isOver = percent > 100;

    return (
        <div
            className="relative w-full bg-gray-100 rounded-full overflow-hidden"
            style={{ height }}
        >
            <motion.div
                className={`absolute inset-y-0 left-0 rounded-full ${isOver ? 'bg-red-500' : ''}`}
                style={{
                    backgroundColor: isOver ? undefined : color,
                    boxShadow: showGlow ? `0 0 10px ${color}40` : undefined
                }}
                initial={{ width: 0 }}
                animate={{ width: `${clampedPercent}%` }}
                transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
            />
            {/* Shimmer effect */}
            <motion.div
                className="absolute inset-y-0 w-20 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                animate={{ x: [-80, 300] }}
                transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
            />
        </div>
    );
}

// Spending status indicator
function SpendingStatus({ percentUsed, isOverBudget }: { percentUsed: number; isOverBudget: boolean }) {
    if (isOverBudget) {
        return (
            <div className="flex items-center gap-2 text-red-600">
                <TrendingUp className="w-5 h-5" />
                <span className="font-medium">Over Budget</span>
            </div>
        );
    }
    if (percentUsed > 80) {
        return (
            <div className="flex items-center gap-2 text-amber-600">
                <AlertTriangle className="w-5 h-5" />
                <span className="font-medium">Near Limit</span>
            </div>
        );
    }
    return (
        <div className="flex items-center gap-2 text-green-600">
            <CheckCircle className="w-5 h-5" />
            <span className="font-medium">On Track</span>
        </div>
    );
}

export function BudgetSummaryChart({
    summary,
    categories,
    currency = 'USD',
    className = ''
}: BudgetSummaryChartProps) {
    const [activeIndex, setActiveIndex] = useState<number | null>(null);

    // Prepare pie chart data
    const pieData = useMemo(() =>
        categories
            .filter(c => c.spent > 0)
            .map(c => ({
                name: c.category,
                value: c.spent,
                color: categoryConfig[c.category]?.color || '#6B7280'
            })),
        [categories]
    );

    // Sort categories by spent amount
    const sortedCategories = useMemo(() =>
        [...categories].sort((a, b) => b.spent - a.spent),
        [categories]
    );

    return (
        <div className={`bg-white rounded-2xl border border-gray-100 shadow-lg overflow-hidden ${className}`}>
            {/* Header */}
            <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-xl">
                            <Wallet className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900">Budget Overview</h3>
                            <p className="text-sm text-gray-500">Track your spending</p>
                        </div>
                    </div>
                    <SpendingStatus
                        percentUsed={summary.percentUsed}
                        isOverBudget={summary.isOverBudget}
                    />
                </div>
            </div>

            <div className="p-6">
                {/* Main stats grid */}
                <div className="grid grid-cols-3 gap-6 mb-8">
                    {/* Total Budget */}
                    <motion.div
                        className="text-center p-4 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50"
                        whileHover={{ scale: 1.02 }}
                    >
                        <p className="text-sm text-blue-600 font-medium mb-1">Total Budget</p>
                        <p className="text-2xl font-bold text-gray-900">
                            {formatCurrency(summary.totalBudget, currency)}
                        </p>
                    </motion.div>

                    {/* Total Spent */}
                    <motion.div
                        className={`text-center p-4 rounded-xl ${summary.isOverBudget
                                ? 'bg-gradient-to-br from-red-50 to-red-100/50'
                                : 'bg-gradient-to-br from-amber-50 to-amber-100/50'
                            }`}
                        whileHover={{ scale: 1.02 }}
                    >
                        <p className={`text-sm font-medium mb-1 ${summary.isOverBudget ? 'text-red-600' : 'text-amber-600'
                            }`}>Total Spent</p>
                        <p className="text-2xl font-bold text-gray-900">
                            {formatCurrency(summary.totalSpent, currency)}
                        </p>
                        <p className={`text-xs ${summary.isOverBudget ? 'text-red-500' : 'text-gray-500'}`}>
                            {summary.percentUsed}% used
                        </p>
                    </motion.div>

                    {/* Remaining */}
                    <motion.div
                        className={`text-center p-4 rounded-xl ${summary.remaining < 0
                                ? 'bg-gradient-to-br from-red-50 to-red-100/50'
                                : 'bg-gradient-to-br from-green-50 to-green-100/50'
                            }`}
                        whileHover={{ scale: 1.02 }}
                    >
                        <p className={`text-sm font-medium mb-1 ${summary.remaining < 0 ? 'text-red-600' : 'text-green-600'
                            }`}>Remaining</p>
                        <p className="text-2xl font-bold text-gray-900">
                            {formatCurrency(Math.abs(summary.remaining), currency)}
                        </p>
                        {summary.remaining < 0 && (
                            <p className="text-xs text-red-500">Over budget</p>
                        )}
                    </motion.div>
                </div>

                {/* Overall progress bar */}
                <div className="mb-8">
                    <div className="flex justify-between text-sm mb-2">
                        <span className="text-gray-600">Overall Progress</span>
                        <span className={`font-medium ${summary.isOverBudget ? 'text-red-600' : 'text-gray-900'}`}>
                            {summary.percentUsed}%
                        </span>
                    </div>
                    <AnimatedProgressBar
                        percent={summary.percentUsed}
                        color="#3B82F6"
                        height={12}
                        showGlow
                    />
                </div>

                {/* Two column layout: Pie chart + Category breakdown */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Pie Chart */}
                    <div className="flex flex-col items-center">
                        <h4 className="text-sm font-medium text-gray-700 mb-4">Spending Distribution</h4>
                        <div className="w-full h-64">
                            {pieData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={90}
                                            paddingAngle={4}
                                            dataKey="value"
                                            onMouseEnter={(_, index) => setActiveIndex(index)}
                                            onMouseLeave={() => setActiveIndex(null)}
                                        >
                                            {pieData.map((entry, index) => (
                                                <Cell
                                                    key={`cell-${index}`}
                                                    fill={entry.color}
                                                    stroke="white"
                                                    strokeWidth={2}
                                                    style={{
                                                        filter: activeIndex === index
                                                            ? 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))'
                                                            : undefined,
                                                        transform: activeIndex === index
                                                            ? 'scale(1.05)'
                                                            : 'scale(1)',
                                                        transformOrigin: 'center',
                                                        transition: 'all 0.2s ease-out'
                                                    }}
                                                />
                                            ))}
                                        </Pie>
                                        <Tooltip content={<CustomTooltip currency={currency} />} />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-gray-400">
                                    <div className="text-center">
                                        <DollarSign className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                        <p>No expenses yet</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Category Breakdown */}
                    <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-4">By Category</h4>
                        <div className="space-y-4">
                            {sortedCategories.map((category, index) => {
                                const config = categoryConfig[category.category] || categoryConfig.misc;
                                const isOver = category.spent > category.allocated && category.allocated > 0;

                                return (
                                    <motion.div
                                        key={category.category}
                                        className="group"
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className={`p-1.5 rounded-lg bg-gradient-to-br ${config.gradient} text-white`}
                                                >
                                                    {config.icon}
                                                </div>
                                                <span className="text-sm font-medium text-gray-700 capitalize">
                                                    {category.category}
                                                </span>
                                            </div>
                                            <div className="text-right">
                                                <span className={`text-sm font-semibold ${isOver ? 'text-red-600' : 'text-gray-900'}`}>
                                                    {formatCurrency(category.spent, currency)}
                                                </span>
                                                {category.allocated > 0 && (
                                                    <span className="text-xs text-gray-400 ml-1">
                                                        / {formatCurrency(category.allocated, currency)}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <AnimatedProgressBar
                                            percent={category.percentUsed}
                                            color={config.color}
                                            height={6}
                                        />
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default BudgetSummaryChart;
