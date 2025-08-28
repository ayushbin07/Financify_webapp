import React from 'react';
import { Expense, Category } from '../types';

interface PieChartCardProps {
  expenses: Expense[];
  categories: Category[];
}

const PieChartCard: React.FC<PieChartCardProps> = ({ expenses, categories }) => {
  const { categoryTotals, total, gradientStops } = React.useMemo(() => {
    if (!expenses || expenses.length === 0) {
      return { categoryTotals: {}, total: 0, gradientStops: '' };
    }

    const totals: { [key: string]: number } = expenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {} as { [key: string]: number });

    const grandTotal = Object.values(totals).reduce((sum, amount) => sum + amount, 0);

    let cumulativePercentage = 0;
    const stops = Object.entries(totals)
      .sort(([, a], [, b]) => b - a)
      .map(([categoryName, amount]) => {
        const category = categories.find(c => c.name === categoryName) || { color: '#94a3b8' };
        const percentage = (amount / grandTotal) * 100;
        const stop = `${category.color} ${cumulativePercentage}% ${cumulativePercentage + percentage}%`;
        cumulativePercentage += percentage;
        return stop;
      }).join(', ');
      
    return { categoryTotals: totals, total: grandTotal, gradientStops: stops };
  }, [expenses, categories]);

  if (total === 0) {
    return null; // Don't render the card if there are no expenses
  }
  
  const sortedCategoryEntries = Object.entries(categoryTotals).sort(([, a], [, b]) => b - a);

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <h2 className="text-xl font-bold p-4 border-b">Expense Distribution</h2>
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div className="relative w-full max-w-[250px] mx-auto aspect-square">
            <div
                className="w-full h-full rounded-full"
                style={{ background: `conic-gradient(${gradientStops})` }}
            ></div>
        </div>
        <div className="space-y-2">
            {sortedCategoryEntries.map(([categoryName, amount]) => {
                const category = categories.find(c => c.name === categoryName) || { color: '#94a3b8' };
                const percentage = (amount / total * 100).toFixed(1);
                return (
                    <div key={categoryName} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: category.color }}></span>
                            <span className="font-medium text-slate-700">{categoryName}</span>
                        </div>
                        <div className="font-semibold text-slate-800">
                           {percentage}%
                        </div>
                    </div>
                )
            })}
        </div>
      </div>
    </div>
  );
};

export default PieChartCard;
