
export interface Category {
  name: string;
  color: string;
}

export interface Expense {
  id: string;
  name: string;
  amount: number;
  category: string; // This is the category name
  date: string; // YYYY-MM-DD
  remarks: string;
}
