import React, { useState, useMemo } from 'react';
import { Transaction, Wallet } from '../types';
import { StorageService } from '../services/storage';
import { Search, ArrowUpCircle, ArrowDownCircle, ArrowRightLeft, SlidersHorizontal, Trash2, AlertCircle } from 'lucide-react';

interface Props {
  transactions: Transaction[];
  wallets: Wallet[];
  onUpdate?: () => void;
}

const TransactionList: React.FC<Props> = ({ transactions, wallets, onUpdate }) => {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    type: 'all',
    walletId: 'all',
    startDate: '',
    endDate: '',
    minAmount: '',
    maxAmount: ''
  });
  const [showFilters, setShowFilters] = useState(false);

  const getWalletName = (id: string) => wallets.find(w => w.id === id)?.name || 'Unknown';

  const filteredData = useMemo(() => {
    return transactions.filter(t => {
      const searchMatch = !search || 
        t.category.toLowerCase().includes(search.toLowerCase()) || 
        t.notes?.toLowerCase().includes(search.toLowerCase());
      
      if (!searchMatch) return false;

      if (filters.type !== 'all' && t.type !== filters.type) return false;
      if (filters.walletId !== 'all' && t.walletId !== filters.walletId && t.targetWalletId !== filters.walletId) return false;
      if (filters.startDate && new Date(t.date) < new Date(filters.startDate)) return false;
      if (filters.endDate && new Date(t.date) > new Date(filters.endDate)) return false;
      if (filters.minAmount && t.amount < parseFloat(filters.minAmount)) return false;
      if (filters.maxAmount && t.amount > parseFloat(filters.maxAmount)) return false;

      return true;
    });
  }, [transactions, search, filters]);

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure?")) {
       const success = StorageService.deleteTransaction(id);
       if (success && onUpdate) onUpdate();
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'income': return <ArrowUpCircle size={20} className="text-emerald-600 dark:text-black" />;
      case 'expense': return <ArrowDownCircle size={20} className="text-red-600 dark:text-black" />;
      case 'transfer': return <ArrowRightLeft size={20} className="text-blue-600 dark:text-black" />;
      default: return <div />;
    }
  };

  return (
    <div className="bg-white dark:bg-emerald-400 rounded-2xl shadow-sm border border-slate-100 dark:border-emerald-500 flex flex-col h-full overflow-hidden">
      <div className="p-6 border-b border-slate-100 dark:border-emerald-500 space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <h3 className="text-lg font-black dark:text-black text-slate-900 uppercase">Transaction History</h3>
          <div className="flex gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:flex-none">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-black" size={16} />
              <input 
                type="text" 
                placeholder="Search..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 bg-slate-50 dark:bg-emerald-300 rounded-lg text-sm border border-slate-200 dark:border-emerald-600 focus:ring-2 focus:ring-emerald-500 dark:text-black dark:placeholder-black font-bold w-full md:w-64"
              />
            </div>
            <button onClick={() => setShowFilters(!showFilters)} className="p-2 bg-slate-50 dark:bg-emerald-300 rounded-lg border border-slate-200 dark:border-emerald-600 text-black">
              <SlidersHorizontal size={20} />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 dark:bg-emerald-500 text-slate-500 dark:text-black font-black uppercase sticky top-0 z-10">
            <tr>
              <th className="px-6 py-4">Details</th>
              <th className="px-6 py-4 hidden md:table-cell">Wallet</th>
              <th className="px-6 py-4 hidden sm:table-cell">Date</th>
              <th className="px-6 py-4 text-right">Amount</th>
              <th className="px-6 py-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-emerald-500">
            {filteredData.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-emerald-300 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-full bg-slate-100 dark:bg-emerald-300">{getIcon(t.type)}</div>
                    <div>
                      <p className="font-black text-slate-900 dark:text-black">{t.category}</p>
                      <p className="text-xs text-slate-500 dark:text-emerald-900 font-bold truncate max-w-[150px]">{t.notes || 'No notes'}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 hidden md:table-cell">
                  <span className="bg-slate-100 dark:bg-emerald-500 px-2 py-1 rounded text-xs font-black dark:text-black">{getWalletName(t.walletId)}</span>
                </td>
                <td className="px-6 py-4 hidden sm:table-cell text-slate-600 dark:text-black font-bold">{new Date(t.date).toLocaleDateString()}</td>
                <td className={`px-6 py-4 text-right font-black font-mono text-base ${t.type === 'income' ? 'text-emerald-600 dark:text-emerald-950' : t.type === 'expense' ? 'text-slate-800 dark:text-black' : 'text-blue-600 dark:text-blue-950'}`}>
                  {t.type === 'income' ? '+' : t.type === 'expense' ? '-' : ''} {t.amount.toLocaleString()}
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => handleDelete(t.id)} className="p-2 text-slate-300 dark:text-black hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionList;