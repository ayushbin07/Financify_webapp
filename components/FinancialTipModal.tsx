import React from 'react';
import { LightbulbIcon } from './icons';

interface FinancialTipModalProps {
  isOpen: boolean;
  onClose: () => void;
  tip: string;
  isLoading: boolean;
}

const FinancialTipModal: React.FC<FinancialTipModalProps> = ({ isOpen, onClose, tip, isLoading }) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center transform transition-all duration-300 ease-out scale-95 opacity-0 animate-fade-in-scale"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
        style={{ animationFillMode: 'forwards' }}
      >
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-4">
          <LightbulbIcon className="h-8 w-8 text-red-500" />
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">Your AI Financial Tip</h3>
        <div className="my-6 min-h-[60px] flex items-center justify-center">
            {isLoading ? (
                <div className="flex flex-col items-center gap-2">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
                    <p className="text-slate-500">Generating your tip...</p>
                </div>
            ) : (
                <p className="text-lg text-slate-600">{tip}</p>
            )}
        </div>
        <button
          onClick={onClose}
          className="w-full px-4 py-2 bg-red-600 text-white font-semibold rounded-lg shadow-sm hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
        >
          Got it!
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

export default FinancialTipModal;