import { Transaction, Wallet, UserSettings, Reminder } from '../types';
import { DB } from './db';

const KEYS = {
  TRANSACTIONS: 'finnova_transactions',
  WALLETS: 'finnova_wallets',
  SETTINGS: 'finnova_settings',
  REMINDERS: 'finnova_reminders',
};

// Seed Data
const INITIAL_WALLETS: Wallet[] = [
  { id: 'w1', name: 'Main Bank', type: 'bank', balance: 0, initialBalance: 0, currency: 'PKR', color: '#3b82f6', spendingLimit: 500000, description: 'Primary Savings Account' },
  { id: 'w2', name: 'Easypaisa', type: 'mobile_money', balance: 0, initialBalance: 0, currency: 'PKR', color: '#10b981', spendingLimit: 25000, description: 'For quick transfers' },
  { id: 'w3', name: 'Cash', type: 'cash', balance: 0, initialBalance: 0, currency: 'PKR', color: '#f59e0b', description: 'Pocket money' },
];

const INITIAL_SETTINGS: UserSettings = {
  currency: 'PKR',
  email: 'admin@example.com',
  notificationsEnabled: true,
  budgetLimit: 200000,
  theme: 'dark',
};

/**
 * Syncs the local storage state with IndexedDB for PWA durability
 */
const syncToDB = (key: string, data: any) => {
  DB.set(key, data).catch(console.error);
};

export const StorageService = {
  /**
   * Initializes the in-memory/localStorage state from IndexedDB if needed.
   * Called on app startup.
   */
  init: async () => {
    for (const key of Object.values(KEYS)) {
      const dbValue = await DB.get(key);
      if (dbValue) {
        localStorage.setItem(key, JSON.stringify(dbValue));
      }
    }
  },

  getWallets: (): Wallet[] => {
    const data = localStorage.getItem(KEYS.WALLETS);
    return data ? JSON.parse(data) : INITIAL_WALLETS;
  },

  saveWallets: (wallets: Wallet[]) => {
    localStorage.setItem(KEYS.WALLETS, JSON.stringify(wallets));
    syncToDB(KEYS.WALLETS, wallets);
  },

  addWallet: (wallet: Wallet) => {
    const wallets = StorageService.getWallets();
    wallets.push(wallet);
    StorageService.saveWallets(wallets);
  },

  updateWallet: (updatedWallet: Wallet) => {
    const wallets = StorageService.getWallets();
    const index = wallets.findIndex(w => w.id === updatedWallet.id);
    if (index !== -1) {
      wallets[index] = updatedWallet;
      StorageService.saveWallets(wallets);
    }
  },

  getTransactions: (): Transaction[] => {
    const data = localStorage.getItem(KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  },

  saveTransaction: (transaction: Transaction) => {
    const transactions = StorageService.getTransactions();
    const wallets = StorageService.getWallets();
    
    try {
      if (transaction.type === 'transfer' && transaction.targetWalletId) {
        const sourceIndex = wallets.findIndex(w => w.id === transaction.walletId);
        const targetIndex = wallets.findIndex(w => w.id === transaction.targetWalletId);

        if (sourceIndex === -1 || targetIndex === -1) throw new Error("Invalid wallets for transfer");
        if (wallets[sourceIndex].balance < transaction.amount) throw new Error("Insufficient funds");

        wallets[sourceIndex].balance -= transaction.amount;
        wallets[targetIndex].balance += transaction.amount;
      } else {
        const walletIndex = wallets.findIndex(w => w.id === transaction.walletId);
        if (walletIndex >= 0) {
          if (transaction.type === 'income') {
            wallets[walletIndex].balance += transaction.amount;
          } else {
            wallets[walletIndex].balance -= transaction.amount;
          }
        }
      }

      StorageService.saveWallets(wallets);
      transactions.unshift(transaction);
      localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(transactions));
      syncToDB(KEYS.TRANSACTIONS, transactions);
      
      return true;
    } catch (error) {
      console.error("Transaction failed:", error);
      return false;
    }
  },

  deleteTransaction: (id: string) => {
    const transactions = StorageService.getTransactions();
    const wallets = StorageService.getWallets();
    const tx = transactions.find(t => t.id === id);

    if (!tx) return false;

    const walletIndex = wallets.findIndex(w => w.id === tx.walletId);
    if (walletIndex >= 0) {
      if (tx.type === 'income') {
        wallets[walletIndex].balance -= tx.amount;
      } else if (tx.type === 'expense') {
        wallets[walletIndex].balance += tx.amount;
      } else if (tx.type === 'transfer' && tx.targetWalletId) {
         wallets[walletIndex].balance += tx.amount;
         const targetIndex = wallets.findIndex(w => w.id === tx.targetWalletId);
         if (targetIndex >= 0) {
           wallets[targetIndex].balance -= tx.amount;
         }
      }
    }

    const newTransactions = transactions.filter(t => t.id !== id);
    StorageService.saveWallets(wallets);
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(newTransactions));
    syncToDB(KEYS.TRANSACTIONS, newTransactions);
    return true;
  },

  getReminders: (): Reminder[] => {
    const data = localStorage.getItem(KEYS.REMINDERS);
    return data ? JSON.parse(data) : [];
  },

  saveReminder: (reminder: Reminder) => {
    const reminders = StorageService.getReminders();
    const existingIndex = reminders.findIndex(r => r.id === reminder.id);
    
    if (existingIndex >= 0) {
      reminders[existingIndex] = reminder;
    } else {
      reminders.push(reminder);
    }
    localStorage.setItem(KEYS.REMINDERS, JSON.stringify(reminders));
    syncToDB(KEYS.REMINDERS, reminders);
  },

  deleteReminder: (id: string) => {
    const reminders = StorageService.getReminders().filter(r => r.id !== id);
    localStorage.setItem(KEYS.REMINDERS, JSON.stringify(reminders));
    syncToDB(KEYS.REMINDERS, reminders);
  },

  getSettings: (): UserSettings => {
    const data = localStorage.getItem(KEYS.SETTINGS);
    return data ? JSON.parse(data) : INITIAL_SETTINGS;
  },

  saveSettings: (settings: UserSettings) => {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
    syncToDB(KEYS.SETTINGS, settings);
  }
};