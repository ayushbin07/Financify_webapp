import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Expense, Category, Budget, ScheduledExpense } from '../types';
import { DEFAULT_CATEGORIES } from '../constants';

// Helper to get data from localStorage
const getFromStorage = <T,>(key: string, defaultValue: T): T => {
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading from localStorage key “${key}”:`, error);
    return defaultValue;
  }
};

// Helper to set data to localStorage
const setInStorage = <T,>(key: string, value: T) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing to localStorage key “${key}”:`, error);
  }
};

interface ExpensesContextType {
  userName: string | null;
  setUserName: (name: string) => void;
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  updateExpense: (expense: Expense) => void;
  deleteExpense: (id: string) => void;
  categories: Category[];
  addCategory: (category: Category) => void;
  getCategoryColor: (categoryName: string) => string;
  budgets: Budget[];
  addBudget: (budget: Omit<Budget, 'id'>) => void;
  updateBudget: (budget: Budget) => void;
  deleteBudget: (id: string) => void;
  updateBudgetOrder: (budgets: Budget[]) => void;
  scheduledExpenses: ScheduledExpense[];
  addScheduledExpense: (expense: Omit<ScheduledExpense, 'id'>) => void;
  updateScheduledExpense: (expense: ScheduledExpense) => void;
  deleteScheduledExpense: (id: string) => void;
}

const ExpensesContext = createContext<ExpensesContextType | undefined>(undefined);

export const ExpensesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [userName, setUserNameState] = useState<string | null>(() => getFromStorage('financify_userName', null));
  const [expenses, setExpenses] = useState<Expense[]>(() => getFromStorage('financify_expenses', []));
  const [categories, setCategories] = useState<Category[]>(() => getFromStorage('financify_categories', DEFAULT_CATEGORIES));
  const [budgets, setBudgets] = useState<Budget[]>(() => getFromStorage('financify_budgets', []));
  const [scheduledExpenses, setScheduledExpenses] = useState<ScheduledExpense[]>(() => getFromStorage('financify_scheduledExpenses', []));

  // --- Persistence Effects ---
  useEffect(() => setInStorage('financify_userName', userName), [userName]);
  useEffect(() => setInStorage('financify_expenses', expenses), [expenses]);
  useEffect(() => setInStorage('financify_categories', categories), [categories]);
  useEffect(() => setInStorage('financify_budgets', budgets), [budgets]);
  useEffect(() => setInStorage('financify_scheduledExpenses', scheduledExpenses), [scheduledExpenses]);

  // --- Scheduled Expenses Processing ---
  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize to start of day
    const dueExpenses = scheduledExpenses.filter(e => new Date(e.nextDueDate) <= today);
    
    if (dueExpenses.length > 0) {
      const newExpenses: Omit<Expense, 'id'>[] = [];
      const updatedScheduled = [...scheduledExpenses];

      dueExpenses.forEach(due => {
        // Add to expenses
        newExpenses.push({
          name: due.name,
          amount: due.amount,
          category: due.category,
          date: due.nextDueDate,
          remarks: due.remarks,
        });

        const scheduledIndex = updatedScheduled.findIndex(s => s.id === due.id);
        if (scheduledIndex !== -1) {
          if (due.isRecurring) {
            // Update next due date for recurring expenses
            const nextDate = new Date(due.nextDueDate);
            nextDate.setMonth(nextDate.getMonth() + 1);
            updatedScheduled[scheduledIndex].nextDueDate = nextDate.toISOString().split('T')[0];
          } else {
            // Remove one-time expense
            updatedScheduled.splice(scheduledIndex, 1);
          }
        }
      });

      if (newExpenses.length > 0) {
        setExpenses(prev => [...prev, ...newExpenses.map(e => ({ ...e, id: crypto.randomUUID() }))]);
        setScheduledExpenses(updatedScheduled);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only on initial app load


  // --- Actions ---
  const setUserName = useCallback((name: string) => setUserNameState(name), []);
  
  const addExpense = useCallback((expense: Omit<Expense, 'id'>) => {
    setExpenses(prev => [{ ...expense, id: crypto.randomUUID() }, ...prev]);
  }, []);

  const updateExpense = useCallback((updatedExpense: Expense) => {
    setExpenses(prev => prev.map(e => (e.id === updatedExpense.id ? updatedExpense : e)));
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  }, []);

  const addCategory = useCallback((category: Category) => {
    if (!categories.some(c => c.name.toLowerCase() === category.name.toLowerCase())) {
        setCategories(prev => [...prev, category]);
    }
  }, [categories]);

  const getCategoryColor = useCallback((categoryName: string) => {
    return categories.find(c => c.name === categoryName)?.color || '#94a3b8';
  }, [categories]);

  const addBudget = useCallback((budget: Omit<Budget, 'id'>) => {
    setBudgets(prev => [...prev, { ...budget, id: crypto.randomUUID() }]);
  }, []);

  const updateBudget = useCallback((updatedBudget: Budget) => {
    setBudgets(prev => prev.map(b => (b.id === updatedBudget.id ? updatedBudget : b)));
  }, []);

  const deleteBudget = useCallback((id: string) => {
    setBudgets(prev => prev.filter(b => b.id !== id));
  }, []);

  const updateBudgetOrder = useCallback((newOrder: Budget[]) => {
    setBudgets(newOrder);
  }, []);

  const addScheduledExpense = useCallback((expense: Omit<ScheduledExpense, 'id'>) => {
    setScheduledExpenses(prev => [...prev, { ...expense, id: crypto.randomUUID() }]);
  }, []);
  
  const updateScheduledExpense = useCallback((updatedExpense: ScheduledExpense) => {
    setScheduledExpenses(prev => prev.map(e => (e.id === updatedExpense.id ? updatedExpense : e)));
  }, []);

  const deleteScheduledExpense = useCallback((id: string) => {
    setScheduledExpenses(prev => prev.filter(e => e.id !== id));
  }, []);

  const value = {
    userName, setUserName,
    expenses, addExpense, updateExpense, deleteExpense,
    categories, addCategory, getCategoryColor,
    budgets, addBudget, updateBudget, deleteBudget, updateBudgetOrder,
    scheduledExpenses, addScheduledExpense, updateScheduledExpense, deleteScheduledExpense,
  };

  return <ExpensesContext.Provider value={value}>{children}</ExpensesContext.Provider>;
};

export const useExpenses = (): ExpensesContextType => {
  const context = useContext(ExpensesContext);
  if (context === undefined) {
    throw new Error('useExpenses must be used within an ExpensesProvider');
  }
  return context;
};
