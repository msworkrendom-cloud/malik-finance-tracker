export type TransactionType = 'income' | 'expense' | 'transfer';

export type WalletType = 'bank' | 'mobile_money' | 'cash' | 'custom' | 'credit';

export interface Wallet {
  id: string;
  name: string;
  type: WalletType;
  balance: number;
  initialBalance: number;
  currency: string;
  color: string;
  spendingLimit?: number;
  description?: string;
}

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: string;
  walletId: string;
  targetWalletId?: string;
  date: string; // ISO string
  notes?: string;
  receiptUrl?: string; // Mock URL or Base64
  isMeal?: boolean;
  mealType?: 'breakfast' | 'lunch' | 'dinner';
}

export interface UserSettings {
  currency: string;
  email: string;
  notificationsEnabled: boolean;
  budgetLimit: number;
  theme: 'light' | 'dark';
}

export interface Reminder {
  id: string;
  title: string;
  amount: number;
  date: string;
  type: 'bill' | 'subscription' | 'goal';
  completed: boolean;
}

export interface FinancialHealth {
  score: number;
  status: 'Critical' | 'Fair' | 'Good' | 'Excellent';
  savingsRate: number;
}
