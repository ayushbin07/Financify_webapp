
import React from 'react';

interface ExpenseCardProps {
  title: string;
  amount: number;
  tileShape: 'square' | 'rectangle';
}

const ExpenseCard: React.FC<ExpenseCardProps> = ({ title, amount, tileShape }) => {
  const formattedAmount = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

  if (tileShape === 'rectangle') {
    return (
      <div className="bg-white p-4 rounded-xl shadow-md flex items-center justify-between">
        <h3 className="text-md font-semibold text-slate-600">{title}</h3>
        <p className="text-xl md:text-2xl font-bold text-slate-800">{formattedAmount}</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 rounded-xl shadow-md flex flex-col items-center justify-center text-center aspect-square">
      <h3 className="text-md font-semibold text-slate-600 mb-2">{title}</h3>
      <p className="text-2xl md:text-3xl font-bold text-slate-800 break-words">{formattedAmount}</p>
    </div>
  );
};

export default ExpenseCard;
