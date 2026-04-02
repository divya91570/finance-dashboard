export interface Transaction {
  id: string;
  date: Date;
  amount: number;
  category: string;
  description: string;
  type: 'income' | 'expense';
}

export interface FinancialSummary {
  totalBalance: number;
  totalIncome: number;
  totalExpenses: number;
  monthlyChange: number;
}

export interface SpendingCategory {
  category: string;
  amount: number;
  percentage: number;
}

export interface BalanceTrend {
  date: string;
  balance: number;
}

export type UserRole = 'viewer' | 'admin';

export interface FilterOptions {
  category: string;
  type: 'income' | 'expense' | 'all';
  dateRange: {
    start: Date;
    end: Date;
  };
  searchTerm: string;
}
