import React, { createContext, useState, useContext, ReactNode, useCallback, useEffect } from 'react';
import { Expense, Category } from '../types';
import { DEFAULT_CATEGORIES } from '../constants';

interface ExpensesContextType {
  expenses: Expense[];
  categories: Category[];
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  updateExpense: (expense: Expense) => void;
  deleteExpense: (id: string) => void;
  addCategory: (category: Category) => void;
  getCategoryColor: (categoryName: string) => string;
}

const ExpensesContext = createContext<ExpensesContextType | undefined>(undefined);

export const ExpensesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    try {
      const savedExpenses = window.localStorage.getItem('expenses');
      return savedExpenses ? JSON.parse(savedExpenses) : [];
    } catch (error) {
      console.error("Error parsing expenses from localStorage", error);
      return [];
    }
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    try {
      const savedCategories = window.localStorage.getItem('categories');
      if (savedCategories) {
        const parsed = JSON.parse(savedCategories);
        // Migration logic: if the stored data is a simple array of strings, convert it.
        if (parsed.length > 0 && typeof parsed[0] === 'string') {
            const migratedCategories: Category[] = [...DEFAULT_CATEGORIES];
            parsed.forEach((catName: string) => {
                if (!migratedCategories.find(c => c.name.toLowerCase() === catName.toLowerCase())) {
                    // Assign a random color to old custom categories for a smooth transition.
                    const randomColor = `#${Math.floor(Math.random()*16777215).toString(16).padStart(6, '0')}`;
                    migratedCategories.push({ name: catName, color: randomColor });
                }
            });
            return migratedCategories;
        }
        return parsed; // It's already in the new format
      }
      return DEFAULT_CATEGORIES;
    } catch (error) {
      console.error("Error parsing categories from localStorage", error);
      return DEFAULT_CATEGORIES;
    }
  });

  useEffect(() => {
    window.localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    window.localStorage.setItem('categories', JSON.stringify(categories));
  }, [categories]);

  const addExpense = useCallback((expense: Omit<Expense, 'id'>) => {
    const newExpense: Expense = { ...expense, id: new Date().toISOString() + Math.random() };
    setExpenses(prevExpenses => [newExpense, ...prevExpenses]);
  }, []);

  const updateExpense = useCallback((updatedExpense: Expense) => {
    setExpenses(prevExpenses => prevExpenses.map(expense => expense.id === updatedExpense.id ? updatedExpense : expense));
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses(prevExpenses => prevExpenses.filter(expense => expense.id !== id));
  }, []);

  const addCategory = useCallback((category: Category) => {
    if (category.name && !categories.find(c => c.name.toLowerCase() === category.name.toLowerCase())) {
      setCategories(prevCategories => [...prevCategories, category]);
    }
  }, [categories]);
  
  const getCategoryColor = useCallback((categoryName: string): string => {
      const category = categories.find(c => c.name === categoryName);
      return category ? category.color : '#94a3b8'; // Default to 'Other' color
  }, [categories]);

  return (
    <ExpensesContext.Provider value={{ expenses, categories, addExpense, updateExpense, deleteExpense, addCategory, getCategoryColor }}>
      {children}
    </ExpensesContext.Provider>
  );
};

export const useExpenses = (): ExpensesContextType => {
  const context = useContext(ExpensesContext);
  if (!context) {
    throw new Error('useExpenses must be used within an ExpensesProvider');
  }
  return context;
};
