
import React from 'react';
import { useExpenses } from '../context/ExpensesContext';
import { PlusIcon, PencilIcon, TrashIcon, ScheduledIcon } from './icons';
import { InfoTooltip } from './common';

const ScheduledExpensesSection: React.FC<{
  onNavigateToAdd: () => void;
  onNavigateToEdit: (id: string) => void;
  isInteractive: boolean;
}> = ({ onNavigateToAdd, onNavigateToEdit, isInteractive }) => {
  const { scheduledExpenses, deleteScheduledExpense } = useExpenses();
  
  const handleDelete = (id: string, name: string) => {
      if (window.confirm(`Are you sure you want to delete the scheduled expense "${name}"?`)) {
          deleteScheduledExpense(id);
      }
  };

  const sortedScheduledExpenses = [...scheduledExpenses].sort((a, b) => new Date(a.nextDueDate).getTime() - new Date(b.nextDueDate).getTime());

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold">Scheduled Expenses</h2>
          <InfoTooltip text="Add one-time or recurring monthly expenses like bills or subscriptions. They will be automatically added to your expenses on the due date." />
        </div>
        <button onClick={onNavigateToAdd} className="flex items-center gap-1 px-3 py-1.5 bg-red-100 text-red-700 font-semibold rounded-lg hover:bg-red-200 transition-colors text-sm">
          <PlusIcon className="h-4 w-4" />
          <span>Schedule New</span>
        </button>
      </div>

      {sortedScheduledExpenses.length > 0 ? (
        <ul className="divide-y divide-slate-200">
          {sortedScheduledExpenses.map(expense => (
            <li key={expense.id} className={`flex items-center justify-between p-4 transition-colors ${isInteractive ? 'group hover:bg-slate-50' : ''}`}>
              <div className="flex-1 min-w-0">
                <p className="text-md font-semibold text-slate-800 truncate">{expense.name}</p>
                <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
                  <span>Due: {expense.nextDueDate}</span>
                  {expense.isRecurring && (
                    <span className="flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                        <ScheduledIcon className="h-3 w-3" />
                        Recurring
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 ml-4">
                <p className="text-lg font-bold text-slate-700">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(expense.amount)}</p>
                <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => onNavigateToEdit(expense.id)} className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-100 rounded-full" aria-label="Edit scheduled expense">
                        <PencilIcon className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(expense.id, expense.name)} className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-100 rounded-full" aria-label="Delete scheduled expense">
                        <TrashIcon className="h-4 w-4" />
                    </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="p-8 text-center text-slate-500">
          No upcoming expenses. Schedule one-time or recurring payments here.
        </p>
      )}
    </div>
  );
};

export default ScheduledExpensesSection;
