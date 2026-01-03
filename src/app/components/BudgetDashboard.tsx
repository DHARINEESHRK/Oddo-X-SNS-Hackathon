import { Card } from './ui/card';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { DollarSign, TrendingUp, AlertCircle, Hotel, Utensils, Plane, Camera } from 'lucide-react';
import { Badge } from './ui/badge';

interface BudgetDashboardProps {
  trip: {
    budget: number;
    spent: number;
    currency: string;
  };
}

export function BudgetDashboard({ trip }: BudgetDashboardProps) {
  const remaining = trip.budget - trip.spent;
  const spentPercentage = (trip.spent / trip.budget) * 100;
  const isOverBudget = trip.spent > trip.budget;

  // Category breakdown data
  const categoryData = [
    { name: 'Accommodation', value: 1200, percentage: 40, color: '#3B82F6', icon: Hotel },
    { name: 'Activities', value: 800, percentage: 27, color: '#8B5CF6', icon: Camera },
    { name: 'Food', value: 600, percentage: 20, color: '#10B981', icon: Utensils },
    { name: 'Transport', value: 400, percentage: 13, color: '#F59E0B', icon: Plane },
  ];

  // Daily spending trend
  const dailySpending = [
    { day: 'Mon', amount: 150 },
    { day: 'Tue', amount: 280 },
    { day: 'Wed', amount: 190 },
    { day: 'Thu', amount: 340 },
    { day: 'Fri', amount: 220 },
    { day: 'Sat', amount: 410 },
    { day: 'Sun', amount: 180 },
  ];

  const dailyAverage = trip.spent / 7; // Simplified for demo

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gt-text-secondary mb-1">Total Budget</p>
              <p className="text-3xl font-bold text-gt-text-primary">
                {trip.currency}{trip.budget.toLocaleString()}
              </p>
            </div>
            <div className="p-3 bg-gt-primary/10 rounded-lg">
              <DollarSign className="w-6 h-6 text-gt-primary" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gt-text-secondary mb-1">Total Spent</p>
              <p className={`text-3xl font-bold ${isOverBudget ? 'text-gt-error' : 'text-gt-text-primary'}`}>
                {trip.currency}{trip.spent.toLocaleString()}
              </p>
              <p className="text-sm text-gt-text-secondary mt-1">
                {spentPercentage.toFixed(1)}% of budget
              </p>
            </div>
            <div className={`p-3 rounded-lg ${isOverBudget ? 'bg-gt-error/10' : 'bg-gt-accent/10'}`}>
              <TrendingUp className={`w-6 h-6 ${isOverBudget ? 'text-gt-error' : 'text-gt-accent'}`} />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gt-text-secondary mb-1">Remaining</p>
              <p className={`text-3xl font-bold ${remaining < 0 ? 'text-gt-error' : 'text-gt-text-primary'}`}>
                {trip.currency}{Math.abs(remaining).toLocaleString()}
              </p>
              <p className="text-sm text-gt-text-secondary mt-1">
                {trip.currency}{dailyAverage.toFixed(0)}/day average
              </p>
            </div>
            <div className={`p-3 rounded-lg ${remaining < 0 ? 'bg-gt-error/10' : 'bg-gt-secondary/10'}`}>
              <DollarSign className={`w-6 h-6 ${remaining < 0 ? 'text-gt-error' : 'text-gt-secondary'}`} />
            </div>
          </div>
        </Card>
      </div>

      {/* Alerts */}
      {isOverBudget && (
        <Card className="p-4 bg-gt-error/5 border-gt-error">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-gt-error mt-0.5" />
            <div>
              <h4 className="font-semibold text-gt-error mb-1">Over Budget Alert</h4>
              <p className="text-sm text-gt-text-secondary">
                You've exceeded your budget by {trip.currency}{(trip.spent - trip.budget).toLocaleString()}. 
                Consider adjusting your spending or increasing your budget.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart - Category Breakdown */}
        <Card className="p-6">
          <h3 className="font-semibold text-gt-text-primary mb-4">Spending by Category</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percentage }) => `${name} ${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `${trip.currency}${value.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Bar Chart - Daily Spending */}
        <Card className="p-6">
          <h3 className="font-semibold text-gt-text-primary mb-4">Daily Spending Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailySpending}>
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip formatter={(value: number) => `${trip.currency}${value}`} />
                <Bar dataKey="amount" fill="#3B82F6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Category Cards */}
      <div>
        <h3 className="font-semibold text-gt-text-primary mb-4">Category Breakdown</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {categoryData.map((category, index) => {
            const Icon = category.icon;
            return (
              <Card key={index} className="p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="p-2 rounded-lg" style={{ backgroundColor: `${category.color}15` }}>
                    <Icon className="w-5 h-5" style={{ color: category.color }} />
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {category.percentage}%
                  </Badge>
                </div>
                <h4 className="text-sm text-gt-text-secondary mb-1">{category.name}</h4>
                <p className="text-xl font-bold text-gt-text-primary">
                  {trip.currency}{category.value.toLocaleString()}
                </p>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
