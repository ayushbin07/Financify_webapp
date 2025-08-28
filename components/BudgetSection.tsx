
import React, { useState, useMemo, FormEvent, useEffect, useRef } from 'react';
import { useExpenses } from '../context/ExpensesContext';
import { Budget, Expense } from '../types';
import { PlusIcon, PencilIcon, TrashIcon } from './icons';
import { InfoTooltip } from './common';

const CircularProgress: React.FC<{ percentage: number; color: string }> = ({ percentage, color }) => {
    const sqSize = 100;
    const strokeWidth = 10;
    const radius = (sqSize - strokeWidth) / 2;
    const viewBox = `0 0 ${sqSize} ${sqSize}`;
    const dashArray = radius * Math.PI * 2;
    const dashOffset = dashArray - dashArray * (percentage / 100);

    return (
        <svg width="100%" height="100%" viewBox={viewBox} className="transform -rotate-90">
            <circle className="text-slate-200" strokeWidth={strokeWidth} stroke="currentColor" fill="transparent" r={radius} cx={sqSize / 2} cy={sqSize / 2} />
            <circle
                className="transition-all duration-500 ease-out"
                strokeWidth={strokeWidth}
                stroke={color}
                fill="transparent"
                r={radius}
                cx={sqSize / 2}
                cy={sqSize / 2}
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
            />
        </svg>
    );
};

const BudgetTile: React.FC<{
    budget: Budget;
    spent: number;
    color: string;
    onEdit: () => void;
    onDelete: () => void;
    isDragging: boolean;
    onDragStart: (e: React.DragEvent<HTMLDivElement>) => void;
    onDragEnter: (e: React.DragEvent<HTMLDivElement>) => void;
    onDragEnd: (e: React.DragEvent<HTMLDivElement>) => void;
    isRearrangeMode: boolean;
    tileShape: 'square' | 'rectangle';
}> = ({ budget, spent, color, onEdit, onDelete, isDragging, onDragStart, onDragEnter, onDragEnd, isRearrangeMode, tileShape }) => {
    const percentage = budget.amount > 0 ? Math.min((spent / budget.amount) * 100, 100) : 0;
    const remaining = budget.amount - spent;
    const isOverBudget = remaining < 0;

    if (tileShape === 'rectangle') {
        return (
            <div
                draggable={isRearrangeMode}
                onDragStart={isRearrangeMode ? onDragStart : undefined}
                onDragEnter={isRearrangeMode ? onDragEnter : undefined}
                onDragEnd={isRearrangeMode ? onDragEnd : undefined}
                className={`col-span-2 md:col-span-1 bg-white p-3 rounded-xl shadow flex items-center justify-between relative group transition-all duration-300 ${isRearrangeMode ? 'cursor-grab' : ''} ${isDragging ? 'opacity-50 scale-95' : 'opacity-100'}`}
            >
                <div className="flex items-center gap-3">
                    <div className="relative w-14 h-14 flex-shrink-0">
                        <CircularProgress percentage={percentage} color={color} />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-lg font-bold" style={{ color }}>{Math.round(percentage)}%</span>
                        </div>
                    </div>
                    <div>
                        <h4 className="text-md font-semibold text-slate-800 text-left">{budget.category}</h4>
                        <p className={`text-sm font-medium text-left ${isOverBudget ? 'text-red-500' : 'text-slate-500'}`}>
                            {isOverBudget
                                ? `${new Intl.NumberFormat('en-IN').format(Math.abs(remaining))} over`
                                : `${new Intl.NumberFormat('en-IN').format(remaining)} left`
                            }
                        </p>
                    </div>
                </div>
                <div className="flex flex-col items-center opacity-0 group-hover:opacity-100 transition-opacity self-start">
                    <button onClick={onEdit} className="p-1 text-slate-400 hover:text-blue-600"><PencilIcon className="h-4 w-4" /></button>
                    <button onClick={onDelete} className="p-1 text-slate-400 hover:text-red-600"><TrashIcon className="h-4 w-4" /></button>
                </div>
            </div>
        );
    }

    return (
        <div
            draggable={isRearrangeMode}
            onDragStart={isRearrangeMode ? onDragStart : undefined}
            onDragEnter={isRearrangeMode ? onDragEnter : undefined}
            onDragEnd={isRearrangeMode ? onDragEnd : undefined}
            className={`bg-white p-4 rounded-xl shadow flex flex-col items-center justify-center text-center aspect-square relative group transition-all duration-300 ${isRearrangeMode ? 'cursor-grab' : ''} w-full max-w-[180px] mx-auto ${isDragging ? 'opacity-50 scale-95' : 'opacity-100'}`}
        >
            <div className="absolute top-1 right-1 flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={onEdit} className="p-1 text-slate-400 hover:text-blue-600"><PencilIcon className="h-4 w-4" /></button>
                <button onClick={onDelete} className="p-1 text-slate-400 hover:text-red-600"><TrashIcon className="h-4 w-4" /></button>
            </div>
            <div className="relative w-24 h-24 mb-2">
                <CircularProgress percentage={percentage} color={color} />
                <div className="absolute inset-0 flex items-center justify-center flex-col">
                    <span className="text-2xl font-bold" style={{ color }}>{Math.round(percentage)}%</span>
                </div>
            </div>
            <h4 className="text-md font-semibold text-slate-800">{budget.category}</h4>
            <p className={`text-sm font-medium ${isOverBudget ? 'text-red-500' : 'text-slate-500'}`}>
                {isOverBudget
                    ? `${new Intl.NumberFormat('en-IN').format(Math.abs(remaining))} over`
                    : `${new Intl.NumberFormat('en-IN').format(remaining)} left`
                }
            </p>
        </div>
    );
};

const BudgetModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (budget: Omit<Budget, 'id'>) => void;
    existingBudget?: Budget | null;
}> = ({ isOpen, onClose, onSubmit, existingBudget }) => {
    const { categories, budgets } = useExpenses();
    const [category, setCategory] = useState('');
    const [amount, setAmount] = useState('');
    const isEditMode = !!existingBudget;

    useEffect(() => {
        if (existingBudget) {
            setCategory(existingBudget.category);
            setAmount(existingBudget.amount.toString());
        } else {
            // Reset form for new budget
            setCategory(categories.find(c => !budgets.some(b => b.category === c.name))?.name || '');
            setAmount('');
        }
    }, [existingBudget, categories, budgets, isOpen]);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const parsedAmount = parseFloat(amount);
        if (category && parsedAmount > 0) {
            onSubmit({ category, amount: parsedAmount });
            onClose();
        }
    };
    
    if (!isOpen) return null;
    
    const availableCategories = categories.filter(c => 
      isEditMode ? c.name === existingBudget.category : !budgets.some(b => b.category === c.name)
    );
    
    const inputClasses = "mt-1 block w-full rounded-xl border-2 border-slate-200 bg-slate-50 p-3 text-slate-900 placeholder-slate-400 transition-all duration-300 ease-out focus:outline-none focus:ring-0 focus:border-red-500 focus:bg-white focus:shadow-lg focus:shadow-red-500/20";
    const primaryButtonClasses = "px-4 py-2 text-sm font-semibold text-white bg-red-600 rounded-xl shadow-sm hover:bg-red-700 transition-all duration-300 ease-out transform hover:scale-105";
    const secondaryButtonClasses = "px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 transition-all duration-300 ease-out transform hover:scale-105";

    return (
        <div className="fixed inset-0 bg-slate-900 bg-opacity-70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm transform transition-all duration-300 ease-out scale-95 opacity-0 animate-fade-in-scale" onClick={e => e.stopPropagation()} style={{ animationFillMode: 'forwards' }}>
                <h3 className="text-xl font-bold mb-4 text-slate-800">{isEditMode ? 'Edit Budget' : 'Set New Budget'}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="budget-category" className="block text-sm font-medium text-slate-700">Category</label>
                        <select id="budget-category" value={category} onChange={e => setCategory(e.target.value)} required className={inputClasses} disabled={isEditMode}>
                            <option value="" disabled>Select a category</option>
                            {availableCategories.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                        </select>
                         {!isEditMode && availableCategories.length === 0 && <p className="text-xs text-slate-500 mt-1">All categories have a budget.</p>}
                    </div>
                    <div>
                        <label htmlFor="budget-amount" className="block text-sm font-medium text-slate-700">Monthly Budget (₹)</label>
                        <input type="number" id="budget-amount" value={amount} onChange={e => setAmount(e.target.value)} required min="1" className={inputClasses}/>
                    </div>
                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={onClose} className={secondaryButtonClasses}>Cancel</button>
                        <button type="submit" className={primaryButtonClasses}>Save Budget</button>
                    </div>
                </form>
            </div>
            <style>{`@keyframes fade-in-scale { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } } .animate-fade-in-scale { animation-name: fade-in-scale; animation-duration: 0.3s; }`}</style>
        </div>
    );
};


const BudgetSection: React.FC<{
    monthlyExpenses: Expense[];
    isRearrangeMode: boolean;
    tileShape: 'square' | 'rectangle';
    onModalToggle: (isOpen: boolean) => void;
}> = ({ monthlyExpenses, isRearrangeMode, tileShape, onModalToggle }) => {
  const { budgets, addBudget, updateBudget, deleteBudget, getCategoryColor, updateBudgetOrder } = useExpenses();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

  const dragItem = useRef<string | null>(null);
  const dragOverItem = useRef<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    onModalToggle(isModalOpen);
  }, [isModalOpen, onModalToggle]);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, id: string) => {
    dragItem.current = id;
    setTimeout(() => setIsDragging(true), 0);
  };
  
  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>, id: string) => {
    dragOverItem.current = id;
    const newOrder = [...budgets];
    const dragItemData = newOrder.find(b => b.id === dragItem.current!);
    const dragOverItemIndex = newOrder.findIndex(b => b.id === dragOverItem.current!);

    if (!dragItemData || dragOverItemIndex === -1) return;

    const newBudgets = newOrder.filter(b => b.id !== dragItem.current!);
    newBudgets.splice(dragOverItemIndex, 0, dragItemData);
    
    updateBudgetOrder(newBudgets);
  };

  const handleDragEnd = () => {
    dragItem.current = null;
    dragOverItem.current = null;
    setIsDragging(false);
  };

  const categorySpending = useMemo(() => {
    return monthlyExpenses.reduce((acc, expense) => {
        acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
        return acc;
    }, {} as {[key: string]: number});
  }, [monthlyExpenses]);

  const handleAddClick = () => {
    setEditingBudget(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (budget: Budget) => {
    setEditingBudget(budget);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string, category: string) => {
    if (window.confirm(`Are you sure you want to delete the budget for "${category}"?`)) {
        deleteBudget(id);
    }
  };

  const handleFormSubmit = (budgetData: Omit<Budget, 'id'>) => {
    if (editingBudget) {
        updateBudget({ ...budgetData, id: editingBudget.id });
    } else {
        addBudget(budgetData);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold">Monthly Budgets</h2>
            <InfoTooltip text="Set a budget for different spending categories and track your progress throughout the month." />
        </div>
        <button onClick={handleAddClick} className="flex items-center gap-1 px-3 py-1.5 bg-red-100 text-red-700 font-semibold rounded-lg hover:bg-red-200 transition-colors text-sm">
          <PlusIcon className="h-4 w-4" />
          <span>Set Budget</span>
        </button>
      </div>

      {budgets.length > 0 ? (
        <div className={`p-4 grid gap-4 ${tileShape === 'square' ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4' : 'grid-cols-2'}`}>
          {budgets.map(budget => (
            <BudgetTile
              key={budget.id}
              budget={budget}
              spent={categorySpending[budget.category] || 0}
              color={getCategoryColor(budget.category)}
              onEdit={() => handleEditClick(budget)}
              onDelete={() => handleDelete(budget.id, budget.category)}
              isRearrangeMode={isRearrangeMode}
              tileShape={tileShape}
              isDragging={isDragging && dragItem.current === budget.id}
              onDragStart={(e) => handleDragStart(e, budget.id)}
              onDragEnter={(e) => handleDragEnter(e, budget.id)}
              onDragEnd={handleDragEnd}
            />
          ))}
        </div>
      ) : (
        <p className="p-8 text-center text-slate-500">
          You haven't set any budgets yet. Click "Set Budget" to start planning!
        </p>
      )}

      <BudgetModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleFormSubmit}
        existingBudget={editingBudget}
      />
    </div>
  );
};

export default BudgetSection;
