import React, { useState } from 'react';
import { Wallet, TransactionType, Transaction } from '../types';
import { Camera, Save, X, Coffee, ShoppingBag, Truck, Zap, Plus } from 'lucide-react';

interface Props {
  wallets: Wallet[];
  onSave: (t: Transaction) => void;
  onClose: () => void;
}

const CATEGORIES = {
  expense: [
    { id: 'Food', icon: Coffee }, { id: 'Grocery', icon: ShoppingBag }, { id: 'Transport', icon: Truck },
    { id: 'Utilities', icon: Zap }, { id: 'Lifestyle', icon: ShoppingBag }, { id: 'Other', icon: Plus }
  ],
  income: [
    { id: 'Salary', icon: Plus }, { id: 'Freelance', icon: Plus }, { id: 'Business', icon: Plus }, { id: 'Gift', icon: Plus }
  ]
};

const TransactionForm: React.FC<Props> = ({ wallets, onSave, onClose }) => {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [walletId, setWalletId] = useState(wallets[0]?.id || '');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); if (!amount || !walletId || !category) return;
    onSave({ id: crypto.randomUUID(), amount: parseFloat(amount), type, category, walletId, date: new Date(date).toISOString(), notes });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-emerald-400 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden border dark:border-emerald-600 animate-scale-in">
        <div className="flex justify-between items-center p-6 border-b dark:border-emerald-600">
          <h2 className="text-xl font-black dark:text-black text-slate-900 uppercase">New Transaction</h2>
          <button onClick={onClose} className="p-2 dark:text-black"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="flex bg-slate-100 dark:bg-emerald-500 p-1 rounded-xl">
            {(['expense', 'income'] as const).map((t) => (
              <button key={t} type="button" onClick={() => setType(t)} className={`flex-1 py-2 text-xs font-black rounded-lg uppercase transition-all ${type === t ? 'bg-black text-emerald-400 shadow-md' : 'text-emerald-950 hover:text-black'}`}>{t}</button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black text-slate-500 dark:text-black uppercase mb-1">Amount</label>
              <input type="number" value={amount} onChange={e => setAmount(e.target.value)} className="w-full bg-slate-50 dark:bg-emerald-300 border-none rounded-xl px-4 py-3 text-lg font-black dark:text-black dark:placeholder-emerald-800" placeholder="0.00" required />
            </div>
            <div>
               <label className="block text-xs font-black text-slate-500 dark:text-black uppercase mb-1">Date</label>
               <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full bg-slate-50 dark:bg-emerald-300 border-none rounded-xl px-4 py-3 text-sm font-black dark:text-black" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-black text-slate-500 dark:text-black uppercase mb-1">Wallet</label>
            <select value={walletId} onChange={e => setWalletId(e.target.value)} className="w-full bg-slate-50 dark:bg-emerald-300 border-none rounded-xl px-4 py-3 text-sm font-black dark:text-black">
              {wallets.map(w => <option key={w.id} value={w.id} className="text-black">{w.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-black text-slate-500 dark:text-black uppercase mb-2">Category</label>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES[type].map((cat) => (
                <button key={cat.id} type="button" onClick={() => setCategory(cat.id)} className={`flex flex-col items-center justify-center p-2 rounded-xl border-2 transition-all ${category === cat.id ? 'border-black bg-black text-emerald-400' : 'border-emerald-500 dark:text-black'}`}>
                  <cat.icon size={18} className="mb-1" />
                  <span className="text-[10px] font-black uppercase">{cat.id}</span>
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="w-full bg-black hover:bg-slate-900 text-emerald-400 font-black py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 uppercase">
            <Save size={20} /> Save Transaction
          </button>
        </form>
      </div>
    </div>
  );
};

export default TransactionForm;