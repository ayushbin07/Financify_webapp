import React, { useState, FormEvent, useEffect } from 'react';
import { useExpenses } from '../context/ExpensesContext';
import { ScheduledExpense } from '../types';

interface AddScheduledExpenseScreenProps {
  onNavigateToHome: () => void;
  scheduledExpenseId?: string;
}

const AddScheduledExpenseScreen: React.FC<AddScheduledExpenseScreenProps> = ({ onNavigateToHome, scheduledExpenseId }) => {
  const { categories, scheduledExpenses, addScheduledExpense, updateScheduledExpense } = useExpenses();
  const isEditMode = scheduledExpenseId !== undefined;

  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(categories[0]?.name || '');
  const [nextDueDate, setNextDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [isRecurring, setIsRecurring] = useState(false);
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEditMode) {
      const expenseToEdit = scheduledExpenses.find(e => e.id === scheduledExpenseId);
      if (expenseToEdit) {
        setName(expenseToEdit.name);
        setAmount(expenseToEdit.amount.toString());
        setCategory(expenseToEdit.category);
        setNextDueDate(expenseToEdit.nextDueDate);
        setIsRecurring(expenseToEdit.isRecurring);
        setRemarks(expenseToEdit.remarks);
      }
    }
  }, [isEditMode, scheduledExpenseId, scheduledExpenses]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!name.trim() || !amount.trim() || isNaN(parsedAmount) || parsedAmount <= 0 || !category || !nextDueDate) {
      setError('Please fill in all required fields with valid values.');
      return;
    }
    setError('');

    const scheduledExpenseData: Omit<ScheduledExpense, 'id'> = {
      name,
      amount: parsedAmount,
      category,
      nextDueDate,
      isRecurring,
      remarks,
    };

    if (isEditMode) {
      updateScheduledExpense({ ...scheduledExpenseData, id: scheduledExpenseId! });
    } else {
      addScheduledExpense(scheduledExpenseData);
    }
    
    onNavigateToHome();
  };

  const inputClasses = "mt-1 block w-full rounded-xl border-2 border-slate-200 bg-slate-50 p-3 text-slate-900 placeholder-slate-400 transition-all duration-300 ease-out focus:outline-none focus:ring-0 focus:border-red-500 focus:bg-white focus:shadow-lg focus:shadow-red-500/20 hover:rounded-3xl hover:border-slate-300";
  const primaryButtonClasses = "px-6 py-3 text-sm font-semibold text-white bg-red-600 rounded-xl shadow-sm hover:bg-red-700 transition-all duration-300 ease-out transform hover:scale-105 hover:rounded-2xl";
  const secondaryButtonClasses = "px-6 py-3 text-sm font-semibold text-red-700 bg-red-100 rounded-xl hover:bg-red-200 transition-all duration-300 ease-out transform hover:scale-105 hover:rounded-2xl";

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 md:p-8 rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-slate-800">
        {isEditMode ? 'Edit Scheduled Expense' : 'Add Scheduled Expense'}
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && <p className="text-red-500 bg-red-100 p-3 rounded-md">{error}</p>}
        
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-slate-700">Name / Description</label>
          <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} required className={inputClasses}/>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-slate-700">Amount (₹)</label>
            <input type="number" id="amount" value={amount} onChange={e => setAmount(e.target.value)} required step="0.01" min="0.01" className={inputClasses}/>
          </div>
          <div>
            <label htmlFor="nextDueDate" className="block text-sm font-medium text-slate-700">
                {isRecurring ? 'Next Due Date' : 'Payment Date'}
            </label>
            <input type="date" id="nextDueDate" value={nextDueDate} onChange={e => setNextDueDate(e.target.value)} required className={inputClasses}/>
          </div>
        </div>
        
        <div>
            <label className="block text-sm font-medium text-slate-700">Category</label>
            <select id="category" value={category} onChange={e => setCategory(e.target.value)} required className={inputClasses}>
                <option value="" disabled>Select a category</option>
                {categories.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
            </select>
        </div>

        <div>
          <label className="flex items-center space-x-3 cursor-pointer">
              <input 
                  type="checkbox"
                  checked={isRecurring}
                  onChange={e => setIsRecurring(e.target.checked)}
                  className="hidden"
              />
              <span className={`w-14 h-8 rounded-full flex items-center p-1 transition-colors duration-300 ${isRecurring ? 'bg-red-500' : 'bg-slate-300'}`}>
                  <span className={`w-6 h-6 bg-white rounded-full shadow-md transform transition-transform duration-300 ${isRecurring ? 'translate-x-6' : 'translate-x-0'}`}></span>
              </span>
              <span className="font-medium text-slate-700">Recurring Monthly Expense (e.g., Subscription)</span>
          </label>
        </div>
        
        <div>
          <label htmlFor="remarks" className="block text-sm font-medium text-slate-700">Remarks (Optional)</label>
          <textarea id="remarks" value={remarks} onChange={e => setRemarks(e.target.value)} rows={3} className={inputClasses}></textarea>
        </div>
        
        <div className="flex items-center justify-end gap-4 pt-4">
          <button type="button" onClick={onNavigateToHome} className={secondaryButtonClasses}>
            Cancel
          </button>
          <button type="submit" className={primaryButtonClasses}>
            {isEditMode ? 'Update Expense' : 'Save Expense'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddScheduledExpenseScreen;
