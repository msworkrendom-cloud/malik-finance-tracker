import React, { useState } from 'react';
import { Wallet, Transaction } from '../types';
import { ArrowRightLeft, X } from 'lucide-react';

interface Props {
  wallets: Wallet[];
  onTransfer: (t: Transaction) => void;
  onClose: () => void;
}

const TransferModal: React.FC<Props> = ({ wallets, onTransfer, onClose }) => {
  const [amount, setAmount] = useState('');
  const [fromWallet, setFromWallet] = useState(wallets[0]?.id || '');
  const [toWallet, setToWallet] = useState(wallets[1]?.id || '');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !fromWallet || !toWallet || fromWallet === toWallet) return;
    onTransfer({ id: crypto.randomUUID(), amount: parseFloat(amount), type: 'transfer', category: 'Transfer', walletId: fromWallet, targetWalletId: toWallet, date: new Date().toISOString(), notes: notes || 'Transfer' });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-white dark:bg-emerald-400 rounded-2xl w-full max-w-md shadow-2xl border dark:border-emerald-600 animate-scale-in">
        <div className="flex justify-between items-center p-6 border-b dark:border-emerald-600">
          <h2 className="text-xl font-black dark:text-black text-slate-900 flex items-center gap-2 uppercase tracking-tighter"><ArrowRightLeft className="text-emerald-500 dark:text-black" /> Transfer Funds</h2>
          <button onClick={onClose} className="p-2 dark:text-black"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)} className="w-full bg-slate-50 dark:bg-emerald-300 border-none rounded-xl px-4 py-3 text-lg font-black dark:text-black dark:placeholder-emerald-800" placeholder="0.00" required />
          <div className="grid grid-cols-2 gap-4">
            <select value={fromWallet} onChange={e => setFromWallet(e.target.value)} className="w-full bg-slate-50 dark:bg-emerald-300 border-none rounded-xl px-3 py-3 text-sm font-black dark:text-black">{wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select>
            <select value={toWallet} onChange={e => setToWallet(e.target.value)} className="w-full bg-slate-50 dark:bg-emerald-300 border-none rounded-xl px-3 py-3 text-sm font-black dark:text-black">{wallets.filter(w => w.id !== fromWallet).map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select>
          </div>
          <button type="submit" className="w-full bg-black text-emerald-400 font-black py-3 rounded-xl shadow-lg uppercase">Confirm Transfer</button>
        </form>
      </div>
    </div>
  );
};

export default TransferModal;