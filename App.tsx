import React, { useState, useCallback } from 'react';
import { ExpensesProvider } from './context/ExpensesContext';
import HomeScreen from './components/HomeScreen';
import AddExpenseScreen from './components/AddExpenseScreen';
import { MailIcon, WhatsAppIcon } from './components/icons';

// Suggestion Modal Component
const SuggestionModal: React.FC<{ isOpen: boolean; onClose: () => void; }> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-8 text-center transform transition-all duration-300 ease-out scale-95 opacity-0 animate-fade-in-scale"
        onClick={(e) => e.stopPropagation()}
        style={{ animationFillMode: 'forwards' }}
      >
        <h3 className="text-xl font-bold text-slate-800 mb-6">Give a Suggestion</h3>
        <div className="space-y-4">
            <a
              href="mailto:ayushbin.07@gmail.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-slate-100 text-slate-800 font-semibold rounded-lg shadow-sm hover:bg-slate-200 transition-all duration-300 ease-out transform hover:scale-105"
            >
              <MailIcon className="h-6 w-6" />
              Send an Email
            </a>
            <a
              href="https://wa.me/9779812294101"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-green-100 text-green-800 font-semibold rounded-lg shadow-sm hover:bg-green-200 transition-all duration-300 ease-out transform hover:scale-105"
            >
              <WhatsAppIcon className="h-6 w-6" />
              Chat on WhatsApp
            </a>
        </div>
        <button
          onClick={onClose}
          className="mt-8 w-full px-4 py-2 bg-red-600 text-white font-semibold rounded-lg shadow-sm hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
        >
          Close
        </button>
      </div>
      <style>{`
        @keyframes fade-in-scale {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-fade-in-scale {
          animation-name: fade-in-scale;
          animation-duration: 0.3s;
        }
      `}</style>
    </div>
  );
};

type View = 
  | { name: 'home' }
  | { name: 'add' }
  | { name: 'edit', expenseId: string };

const App: React.FC = () => {
  const [view, setView] = useState<View>({ name: 'home' });
  const [isSuggestionModalOpen, setIsSuggestionModalOpen] = useState(false);

  const navigateToAdd = useCallback(() => setView({ name: 'add' }), []);
  const navigateToHome = useCallback(() => setView({ name: 'home' }), []);
  const navigateToEdit = useCallback((expenseId: string) => setView({ name: 'edit', expenseId }), []);

  const renderContent = () => {
    switch (view.name) {
      case 'home':
        return <HomeScreen onNavigateToAdd={navigateToAdd} onNavigateToEdit={navigateToEdit} />;
      case 'add':
        return <AddExpenseScreen onNavigateToHome={navigateToHome} />;
      case 'edit':
        return <AddExpenseScreen onNavigateToHome={navigateToHome} expenseId={view.expenseId} />;
      default:
        return <HomeScreen onNavigateToAdd={navigateToAdd} onNavigateToEdit={navigateToEdit} />;
    }
  }

  return (
    <ExpensesProvider>
      <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
        <header className="bg-white shadow-sm sticky top-0 z-20">
            <div className="container mx-auto px-4 py-3 flex items-center justify-center">
                <h1 
                    className="text-3xl font-bold text-slate-800"
                    style={{ fontFamily: "'Poppins', sans-serif" }}
                >
                    Financify
                </h1>
            </div>
        </header>

        <main className="container mx-auto p-4 md:p-6 flex-grow">
          {renderContent()}
        </main>

        <footer className="text-center py-4 text-slate-500 text-sm">
            <span>Made with ❤️ by Ayush.</span>
            <button 
                onClick={() => setIsSuggestionModalOpen(true)}
                className="ml-2 underline hover:text-red-600 transition-colors"
            >
                Give suggestion
            </button>
        </footer>
        
        <SuggestionModal 
            isOpen={isSuggestionModalOpen}
            onClose={() => setIsSuggestionModalOpen(false)}
        />
      </div>
    </ExpensesProvider>
  );
};

export default App;
