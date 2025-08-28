import React, { useState, useMemo, useCallback } from 'react';
import { useExpenses } from '../context/ExpensesContext';
import ExpenseCard from './ExpenseCard';
import ExpenseListItem from './ExpenseListItem';
import FinancialTipModal from './FinancialTipModal';
import ExpenseGraphCard from './ExpenseGraphCard';
import PieChartCard from './PieChartCard';
import { PlusIcon, LightbulbIcon, SearchIcon } from './icons';
import { getFinancialTip } from '../services/geminiService';

interface HomeScreenProps {
  onNavigateToAdd: () => void;
  onNavigateToEdit: (expenseId: string) => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigateToAdd, onNavigateToEdit }) => {
  const { expenses, categories, deleteExpense } = useExpenses();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [financialTip, setFinancialTip] = useState('');
  const [isLoadingTip, setIsLoadingTip] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());

  const handleGetTip = async () => {
    setIsModalOpen(true);
    setIsLoadingTip(true);
    const tip = await getFinancialTip(expenses);
    setFinancialTip(tip);
    setIsLoadingTip(false);
  };
  
  const todaysTotal = useMemo(() => {
    const todayStr = today.toISOString().split('T')[0];
    return expenses
      .filter(e => e.date === todayStr)
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  const monthlyExpenses = useMemo(() => {
    return expenses
      .filter(e => {
        const expenseDate = new Date(e.date);
        return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
      });
  }, [expenses, currentMonth, currentYear]);

  const monthlyTotal = useMemo(() => {
    return monthlyExpenses.reduce((sum, e) => sum + e.amount, 0);
  }, [monthlyExpenses]);

  const monthOptions = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(0);
    d.setMonth(i);
    return { value: i, label: d.toLocaleString('default', { month: 'long' }) };
  });

  const yearOptions = Array.from({ length: 5 }, (_, i) => {
    const year = today.getFullYear() - i;
    return { value: year, label: year.toString() };
  });
  
  const filteredAndSortedExpenses = useMemo(() => {
      return expenses
        .filter(expense => 
            expense.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses, searchQuery]);
  
  const handleDelete = useCallback((id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
        deleteExpense(id);
    }
  }, [deleteExpense]);

  const handleEdit = useCallback((id: string) => {
    onNavigateToEdit(id);
  }, [onNavigateToEdit]);


  const selectClasses = "rounded-xl border-2 border-slate-200 bg-slate-100 p-2 text-slate-800 transition-all duration-300 ease-out focus:outline-none focus:ring-0 focus:border-red-500 focus:bg-white focus:shadow-lg focus:shadow-red-500/20 hover:rounded-3xl hover:border-slate-300";
  const searchInputClasses = "w-full rounded-xl border-2 border-slate-200 bg-slate-100 p-2 pl-10 text-slate-800 transition-all duration-300 ease-out focus:outline-none focus:ring-0 focus:border-red-500 focus:bg-white focus:shadow-lg focus:shadow-red-500/20 hover:rounded-3xl hover:border-slate-300";

  return (
    <div className="space-y-6 relative pb-24">
      {/* Summary Cards */}
      <div className="max-w-xl mx-auto">
        <div className="grid grid-cols-2 gap-4 md:gap-6">
            <ExpenseCard title="Today's Expenses" amount={todaysTotal} />
            <ExpenseCard title="Monthly Expenses" amount={monthlyTotal} />
        </div>
      </div>
      
      {/* Controls */}
       <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-white rounded-lg shadow">
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full flex-grow">
            <div className="relative w-full sm:w-auto sm:flex-grow max-w-sm">
                <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none" />
                <input
                    type="text"
                    placeholder="Search all expenses..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={searchInputClasses}
                />
            </div>
            <div className="flex items-center gap-2">
                <span className="font-semibold text-sm whitespace-nowrap">View for:</span>
                <select
                value={currentMonth}
                onChange={(e) => setCurrentMonth(parseInt(e.target.value))}
                className={selectClasses}
                >
                {monthOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
                <select
                value={currentYear}
                onChange={(e) => setCurrentYear(parseInt(e.target.value))}
                className={selectClasses}
                >
                {yearOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
            </div>
          </div>
          <button 
              onClick={handleGetTip}
              className="flex-shrink-0 flex items-center gap-2 px-4 py-3 bg-red-100 text-red-800 font-semibold rounded-xl shadow-sm hover:bg-red-200 transition-all duration-300 ease-out transform hover:scale-105 hover:rounded-2xl w-full sm:w-auto"
          >
              <LightbulbIcon className="h-5 w-5"/>
              Get Financial Tip
          </button>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Expense Graph */}
        <ExpenseGraphCard expenses={monthlyExpenses} categories={categories} />

        {/* Recent Expenses List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
            <h2 className="text-xl font-bold p-4 border-b">Recent Expenses</h2>
            {filteredAndSortedExpenses.length > 0 ? (
            <ul className="divide-y divide-slate-200">
                {filteredAndSortedExpenses.map(expense => (
                <ExpenseListItem 
                  key={expense.id} 
                  expense={expense}
                  onDelete={() => handleDelete(expense.id, expense.name)}
                  onEdit={() => handleEdit(expense.id)}
                />
                ))}
            </ul>
            ) : (
            <p className="p-8 text-center text-slate-500">
                {searchQuery && expenses.length > 0
                ? `No expenses found for "${searchQuery}".`
                : "No expenses logged yet. Tap the '+' to add one!"
                }
            </p>
            )}
        </div>
      </div>
      
      <PieChartCard expenses={monthlyExpenses} categories={categories} />


      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-10">
        <button
          onClick={onNavigateToAdd}
          className="bg-red-600 text-white rounded-2xl p-4 shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-600 transition-all duration-300 ease-in-out transform hover:scale-110 hover:rounded-full hover:bg-red-700"
          aria-label="Add new expense"
        >
          <PlusIcon className="h-8 w-8" />
        </button>
      </div>

      <FinancialTipModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        tip={financialTip}
        isLoading={isLoadingTip}
      />
    </div>
  );
};

export default HomeScreen;