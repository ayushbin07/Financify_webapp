import React, { useState, FormEvent, useCallback, useEffect } from 'react';
import { useExpenses } from '../context/ExpensesContext';

interface AddExpenseScreenProps {
  onNavigateToHome: () => void;
  expenseId?: string;
}

const AddExpenseScreen: React.FC<AddExpenseScreenProps> = ({ onNavigateToHome, expenseId }) => {
  const { expenses, categories, addExpense, updateExpense, addCategory } = useExpenses();
  const isEditMode = expenseId !== undefined;

  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState(categories[0]?.name || '');
  const [remarks, setRemarks] = useState('');
  
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryColor, setNewCategoryColor] = useState('#475569'); // slate-600
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);
  
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEditMode) {
      const expenseToEdit = expenses.find(e => e.id === expenseId);
      if (expenseToEdit) {
        setName(expenseToEdit.name);
        setAmount(expenseToEdit.amount.toString());
        setDate(expenseToEdit.date);
        setCategory(expenseToEdit.category);
        setRemarks(expenseToEdit.remarks);
      }
    }
  }, [expenseId, expenses, isEditMode]);

  const handleAddCategory = useCallback(() => {
    const trimmedCategory = newCategoryName.trim();
    if (trimmedCategory) {
      const newCat = { name: trimmedCategory, color: newCategoryColor };
      addCategory(newCat);
      setCategory(trimmedCategory);
      setNewCategoryName('');
      setNewCategoryColor('#475569');
      setShowNewCategoryInput(false);
    }
  }, [newCategoryName, newCategoryColor, addCategory]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!name.trim() || !amount.trim() || isNaN(parsedAmount) || parsedAmount <= 0 || !category) {
      setError('Please fill in a valid name, a positive amount, and select a category.');
      return;
    }
    setError('');

    const expenseData = {
      name,
      amount: parsedAmount,
      date,
      category,
      remarks,
    };

    if (isEditMode) {
        updateExpense({ ...expenseData, id: expenseId });
    } else {
        addExpense(expenseData);
    }
    
    onNavigateToHome();
  };

  const inputClasses = "mt-1 block w-full rounded-xl border-2 border-slate-200 bg-slate-50 p-3 text-slate-900 placeholder-slate-400 transition-all duration-300 ease-out focus:outline-none focus:ring-0 focus:border-red-500 focus:bg-white focus:shadow-lg focus:shadow-red-500/20 hover:rounded-3xl hover:border-slate-300";
  const primaryButtonClasses = "px-6 py-3 text-sm font-semibold text-white bg-red-600 rounded-xl shadow-sm hover:bg-red-700 transition-all duration-300 ease-out transform hover:scale-105 hover:rounded-2xl";
  const secondaryButtonClasses = "px-6 py-3 text-sm font-semibold text-red-700 bg-red-100 rounded-xl hover:bg-red-200 transition-all duration-300 ease-out transform hover:scale-105 hover:rounded-2xl";

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 md:p-8 rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-slate-800">
        {isEditMode ? 'Edit Expense' : 'Add New Expense'}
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
            <label htmlFor="date" className="block text-sm font-medium text-slate-700">Date</label>
            <input type="date" id="date" value={date} onChange={e => setDate(e.target.value)} required className={inputClasses}/>
          </div>
        </div>

        <div>
            <label className="block text-sm font-medium text-slate-700">Category</label>
            <div className="mt-2 flex flex-wrap gap-2">
                {categories.map(c => (
                    <button
                        key={c.name}
                        type="button"
                        onClick={() => setCategory(c.name)}
                        className={`px-3 py-1.5 text-sm font-semibold rounded-full transition-all duration-200 ${category === c.name ? 'ring-2 ring-offset-2' : 'shadow-sm'}`}
                        style={{
                            backgroundColor: c.color,
                            color: 'white',
                            textShadow: '0 1px 2px rgba(0,0,0,0.2)',
                            borderColor: category === c.name ? c.color : 'transparent',
                        }}
                    >
                        {c.name}
                    </button>
                ))}
                 <button type="button" onClick={() => setShowNewCategoryInput(!showNewCategoryInput)} className="px-3 py-1.5 bg-slate-200 rounded-full hover:bg-slate-300 text-slate-600 transition-all duration-300 text-sm font-bold">
                    {showNewCategoryInput ? '×' : '+ New'}
                 </button>
            </div>
        </div>

        {showNewCategoryInput && (
          <div className="p-4 bg-slate-50 rounded-lg space-y-3">
            <h4 className="font-semibold">Add New Category</h4>
            <div className="flex flex-col sm:flex-row items-center gap-3">
                <input type="text" value={newCategoryName} onChange={e => setNewCategoryName(e.target.value)} placeholder="Category name" className={`flex-grow ${inputClasses} mt-0`}/>
                <div className="flex items-center gap-2">
                    <input type="color" value={newCategoryColor} onChange={e => setNewCategoryColor(e.target.value)} className="w-10 h-10 rounded-lg cursor-pointer"/>
                    <input type="text" value={newCategoryColor} onChange={e => setNewCategoryColor(e.target.value)} className={`${inputClasses} mt-0 w-28`} />
                </div>
            </div>
             <button type="button" onClick={handleAddCategory} className="w-full sm:w-auto px-4 py-2 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 transition-all duration-300">Add Category</button>
          </div>
        )}
        
        <div>
          <label htmlFor="remarks" className="block text-sm font-medium text-slate-700">Remarks (Optional)</label>
          <textarea id="remarks" value={remarks} onChange={e => setRemarks(e.target.value)} rows={3} className={inputClasses}></textarea>
        </div>
        
        <div className="flex items-center justify-end gap-4 pt-4">
          <button type="button" onClick={onNavigateToHome} className={secondaryButtonClasses}>
            Cancel
          </button>
          <button type="submit" className={primaryButtonClasses}>
            {isEditMode ? 'Update Expense' : 'Add Expense'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddExpenseScreen;
