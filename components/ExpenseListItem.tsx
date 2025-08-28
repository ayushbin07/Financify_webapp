
import React from 'react';
import { Expense } from '../types';
import { TagIcon, CalendarIcon, PencilIcon, TrashIcon } from './icons';

interface ExpenseListItemProps {
  expense: Expense;
  onEdit: () => void;
  onDelete: () => void;
  isInteractive: boolean;
}

const ExpenseListItem: React.FC<ExpenseListItemProps> = ({ expense, onEdit, onDelete, isInteractive }) => {
  const formattedAmount = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(expense.amount);

  return (
    <li className={`flex items-center justify-between p-4 transition-colors ${isInteractive ? 'group hover:bg-slate-50' : ''}`}>
      <div className="flex-1 min-w-0">
        <p className="text-md font-semibold text-slate-800 truncate">{expense.name}</p>
        <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
          <div className="flex items-center gap-1">
            <TagIcon className="h-4 w-4" />
            <span>{expense.category}</span>
          </div>
          <div className="flex items-center gap-1">
            <CalendarIcon className="h-4 w-4" />
            <span>{expense.date}</span>
          </div>
        </div>
        {expense.remarks && <p className="text-xs text-slate-400 truncate max-w-[200px] mt-1">{expense.remarks}</p>}
      </div>
      <div className="flex items-center gap-2 ml-4">
        <div className="text-right">
            <p className="text-lg font-bold text-red-600">{formattedAmount}</p>
        </div>
        <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={onEdit} className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-100 rounded-full" aria-label="Edit expense">
                <PencilIcon className="h-4 w-4" />
            </button>
            <button onClick={onDelete} className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-100 rounded-full" aria-label="Delete expense">
                <TrashIcon className="h-4 w-4" />
            </button>
        </div>
      </div>
    </li>
  );
};

export default React.memo(ExpenseListItem);
