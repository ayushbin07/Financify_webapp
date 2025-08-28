import React from 'react';
import { Expense, Category } from '../types';

interface ExpenseGraphCardProps {
  expenses: Expense[];
  categories: Category[];
}

const getCategoryColor = (categoryName: string, categories: Category[]) => {
  const category = categories.find(c => c.name === categoryName);
  return category ? category.color : '#94a3b8'; // Default slate color
};

const ExpenseGraphCard: React.FC<ExpenseGraphCardProps> = ({ expenses, categories }) => {
  const data = React.useMemo(() => {
    if (!expenses || expenses.length === 0) return { categoryTotals: [], total: 0 };

    const categoryTotals = expenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {} as { [key: string]: number });

    const total = Object.values(categoryTotals).reduce((sum, amount) => sum + amount, 0);

    return { categoryTotals, total };
  }, [expenses]);

  const sortedCategories = React.useMemo(() => {
    return Object.entries(data.categoryTotals).sort(([, a], [, b]) => b - a);
  }, [data.categoryTotals]);

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <h2 className="text-xl font-bold p-4 border-b">Monthly Spending Habit</h2>
      {data.total > 0 ? (
        <div className="p-4 space-y-3">
          {sortedCategories.map(([category, amount]) => {
            const percentage = (amount / data.total) * 100;
            const color = getCategoryColor(category, categories);
            return (
              <div key={category} className="space-y-1">
                <div className="flex justify-between text-sm font-medium text-slate-600">
                  <span>{category}</span>
                  <span>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount)}</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3">
                  <div
                    className="h-3 rounded-full transition-all duration-500"
                    style={{ 
                        width: `${percentage}%`,
                        backgroundColor: color
                    }}
                    title={`${category}: ${percentage.toFixed(1)}%`}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="p-8 text-center text-slate-500">No expenses this month to show in the graph.</p>
      )}
    </div>
  );
};

export default ExpenseGraphCard;
