
import React, { useState, useMemo, useCallback } from 'react';
import { useExpenses } from '../context/ExpensesContext';
import ExpenseCard from './ExpenseCard';
import ExpenseListItem from './ExpenseListItem';
import FinancialTipModal from './FinancialTipModal';
import ExpenseGraphCard from './ExpenseGraphCard';
import PieChartCard from './PieChartCard';
import BudgetSection from './BudgetSection';
import ScheduledExpensesSection from './ScheduledExpensesSection';
import { PlusIcon, LightbulbIcon, SearchIcon } from './icons';
import { getFinancialTip } from '../services/geminiService';

interface HomeScreenProps {
  onNavigateToAdd: () => void;
  onNavigateToEdit: (expenseId: string) => void;
  onNavigateToAddScheduled: () => void;
  onNavigateToEditScheduled: (expenseId: string) => void;
  userName: string | null;
  isAppModalActive?: boolean;
}

const DraggableCard: React.FC<{
    id: string;
    onDragStart: (e: React.DragEvent<HTMLDivElement>, id: string) => void;
    onDragEnter: (e: React.DragEvent<HTMLDivElement>, id: string) => void;
    onDragEnd: (e: React.DragEvent<HTMLDivElement>) => void;
    children: React.ReactNode;
    isDragging: boolean;
    isDraggable: boolean;
    isAnyModalOpen: boolean;
}> = ({ id, onDragStart, onDragEnter, onDragEnd, children, isDragging, isDraggable, isAnyModalOpen }) => (
    <div
        id={id}
        draggable={isDraggable}
        onDragStart={(e) => isDraggable && onDragStart(e, id)}
        onDragEnter={(e) => isDraggable && onDragEnter(e, id)}
        onDragEnd={(e) => isDraggable && onDragEnd(e)}
        className={`relative transition-all duration-300 ${!isAnyModalOpen ? 'group' : ''} ${isDraggable ? 'cursor-grab' : ''} ${isDragging ? 'opacity-50 scale-95' : 'opacity-100'}`}
    >
        <div className={`transition-all duration-300 ease-out ${!isAnyModalOpen ? 'group-hover:shadow-lg group-hover:shadow-red-500/20 group-hover:scale-[1.01]' : ''} rounded-lg`}>
            {children}
        </div>
    </div>
);


const HomeScreen: React.FC<HomeScreenProps> = ({ userName, onNavigateToAdd, onNavigateToEdit, onNavigateToAddScheduled, onNavigateToEditScheduled, isAppModalActive = false }) => {
  const { expenses, categories, deleteExpense } = useExpenses();
  const [isTipModalOpen, setIsTipModalOpen] = useState(false);
  const [financialTip, setFinancialTip] = useState('');
  const [isLoadingTip, setIsLoadingTip] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isHomeModalActive, setIsHomeModalActive] = useState(false);
  const isAnyModalOpen = isAppModalActive || isHomeModalActive;

  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());

  const [cardOrder, setCardOrder] = useState<string[]>(['summary', 'controls', 'budgets', 'scheduled', 'graph', 'pie', 'list']);
  const dragItem = React.useRef<string | null>(null);
  const dragOverItem = React.useRef<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [isRearrangeMode, setIsRearrangeMode] = useState(false);
  const [tileShape, setTileShape] = useState<'square' | 'rectangle'>('square');

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, id: string) => {
    dragItem.current = id;
    setTimeout(() => setIsDragging(true), 0);
  };
  
  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>, id: string) => {
    dragOverItem.current = id;
    const newOrder = [...cardOrder];
    const dragItemIndex = newOrder.indexOf(dragItem.current!);
    const dragOverItemIndex = newOrder.indexOf(dragOverItem.current!);
    
    if (dragItemIndex === -1 || dragOverItemIndex === -1) return;
    
    const [reorderedItem] = newOrder.splice(dragItemIndex, 1);
    newOrder.splice(dragOverItemIndex, 0, reorderedItem);
    
    dragItem.current = dragOverItem.current; // Update ref to follow the item
    setCardOrder(newOrder);
  };

  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
    dragItem.current = null;
    dragOverItem.current = null;
    setIsDragging(false);
  };

  const handleGetTip = async () => {
    setIsTipModalOpen(true);
    setIsHomeModalActive(true);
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
  }, [expenses, today]);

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
    const d = new Date(currentYear, i);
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


  const selectClasses = "rounded-xl border-2 border-slate-200 bg-slate-100 p-2 text-slate-800 transition-all duration-300 ease-out focus:outline-none focus:ring-0 focus:border-red-500 focus:bg-white focus:shadow-lg focus:shadow-red-500/20 hover:border-slate-300";
  const searchInputClasses = "w-full rounded-xl border-2 border-slate-200 bg-slate-100 p-2 pl-10 text-slate-800 transition-all duration-300 ease-out focus:outline-none focus:ring-0 focus:border-red-500 focus:bg-white focus:shadow-lg focus:shadow-red-500/20 hover:border-slate-300";

  const cardComponents: { [key: string]: React.ReactNode } = {
    summary: (
      <div className="max-w-xl mx-auto">
        <div className={`grid gap-4 md:gap-6 ${tileShape === 'square' ? 'grid-cols-2' : 'grid-cols-1 md:grid-cols-2'}`}>
            <ExpenseCard title="Today's Expenses" amount={todaysTotal} tileShape={tileShape} />
            <ExpenseCard title="Monthly Expenses" amount={monthlyTotal} tileShape={tileShape} />
        </div>
      </div>
    ),
    controls: (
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
            className="flex-shrink-0 flex items-center gap-2 px-4 py-3 bg-red-100 text-red-800 font-semibold rounded-xl shadow-sm hover:bg-red-200 transition-all duration-300 ease-out transform hover:scale-105 w-full sm:w-auto"
        >
            <LightbulbIcon className="h-5 w-5"/>
            Get Financial Tip
        </button>
      </div>
    ),
    budgets: <BudgetSection monthlyExpenses={monthlyExpenses} isRearrangeMode={isRearrangeMode} tileShape={tileShape} onModalToggle={setIsHomeModalActive} />,
    scheduled: <ScheduledExpensesSection onNavigateToAdd={onNavigateToAddScheduled} onNavigateToEdit={onNavigateToEditScheduled} isInteractive={!isAnyModalOpen} />,
    graph: <ExpenseGraphCard expenses={monthlyExpenses} categories={categories} />,
    pie: <PieChartCard expenses={monthlyExpenses} categories={categories} />,
    list: (
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <h2 className="text-xl font-bold p-4 border-b">All Expenses</h2>
        {filteredAndSortedExpenses.length > 0 ? (
        <ul className="divide-y divide-slate-200">
            {filteredAndSortedExpenses.map(expense => (
            <ExpenseListItem 
              key={expense.id} 
              expense={expense}
              onDelete={() => handleDelete(expense.id, expense.name)}
              onEdit={() => handleEdit(expense.id)}
              isInteractive={!isAnyModalOpen}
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
    )
  };

  return (
    <div className="space-y-6 relative pb-24">
      {userName && (
        <h2 className="text-2xl font-bold text-slate-700 px-1">
            Welcome, {userName}!
        </h2>
      )}

      {cardOrder.map(cardId => (
        <DraggableCard 
            key={cardId}
            id={cardId}
            isDraggable={isRearrangeMode}
            onDragStart={handleDragStart}
            onDragEnter={handleDragEnter}
            onDragEnd={handleDragEnd}
            isDragging={isDragging && dragItem.current === cardId}
            isAnyModalOpen={isAnyModalOpen}
        >
          {cardComponents[cardId]}
        </DraggableCard>
      ))}
      
      <div className="flex flex-col items-center gap-4 py-6">
        <button 
            onClick={() => setIsRearrangeMode(prev => !prev)} 
            className="px-5 py-2 text-sm bg-slate-200 text-slate-700 font-semibold rounded-full hover:bg-slate-300 transition-all transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-slate-400"
        >
            {isRearrangeMode ? 'Done Rearranging' : 'Rearrange Tiles'}
        </button>
        {isRearrangeMode && (
            <div className="bg-white p-2 rounded-full shadow-md flex gap-2 transition-all duration-300 animate-fade-in-scale-fast">
                <p className="text-sm font-medium text-slate-600 self-center px-2">Tile Shape:</p>
                <button onClick={() => setTileShape('square')} className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${tileShape === 'square' ? 'bg-red-600 text-white shadow' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}>Square</button>
                <button onClick={() => setTileShape('rectangle')} className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${tileShape === 'rectangle' ? 'bg-red-600 text-white shadow' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}>Rectangle</button>
            </div>
        )}
      </div>
      <style>{`@keyframes fade-in-scale-fast { from { transform: scale(0.95) translateY(-10px); opacity: 0; } to { transform: scale(1) translateY(0); opacity: 1; } } .animate-fade-in-scale-fast { animation-name: fade-in-scale-fast; animation-duration: 0.3s; animation-fill-mode: forwards; }`}</style>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-10">
        <button
          onClick={onNavigateToAdd}
          className="bg-red-600 text-white rounded-2xl p-4 shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-600 transition-all duration-300 ease-in-out transform hover:scale-110 hover:rounded-3xl hover:bg-red-700"
          aria-label="Add new expense"
        >
          <PlusIcon className="h-8 w-8" />
        </button>
      </div>

      <FinancialTipModal
        isOpen={isTipModalOpen}
        onClose={() => {
          setIsTipModalOpen(false)
          setIsHomeModalActive(false);
        }}
        tip={financialTip}
        isLoading={isLoadingTip}
      />
    </div>
  );
};

export default HomeScreen;
