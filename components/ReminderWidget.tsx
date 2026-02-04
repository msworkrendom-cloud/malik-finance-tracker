import React, { useState, useEffect } from 'react';
import { Reminder } from '../types';
import { Bell, Check, Trash2, Plus } from 'lucide-react';
import { StorageService } from '../services/storage';

const ReminderWidget: React.FC = () => {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newReminder, setNewReminder] = useState<Partial<Reminder>>({ title: '', amount: 0, date: '', type: 'bill' });

  useEffect(() => {
    setReminders(StorageService.getReminders());
  }, []);

  const handleAdd = () => {
    if (!newReminder.title || !newReminder.date) return;
    StorageService.saveReminder({ id: crypto.randomUUID(), title: newReminder.title, amount: newReminder.amount || 0, date: newReminder.date, type: newReminder.type as any, completed: false });
    setReminders(StorageService.getReminders()); setShowAdd(false); setNewReminder({ title: '', amount: 0, date: '', type: 'bill' });
  };

  const toggleComplete = (r: Reminder) => { StorageService.saveReminder({ ...r, completed: !r.completed }); setReminders(StorageService.getReminders()); };
  const deleteReminder = (id: string) => { StorageService.deleteReminder(id); setReminders(StorageService.getReminders()); };

  return (
    <div className="bg-white dark:bg-emerald-400 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-emerald-500 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-black dark:text-black text-slate-900 flex items-center gap-2 uppercase tracking-tighter">
          <Bell className="text-purple-500 dark:text-black" size={20} /> Smart Reminders
        </h3>
        <button onClick={() => setShowAdd(!showAdd)} className="p-2 dark:text-black"><Plus size={20} /></button>
      </div>

      {showAdd && (
        <div className="mb-4 p-4 dark:bg-emerald-300 rounded-xl space-y-3 border dark:border-emerald-600 animate-fade-in">
          <input className="w-full bg-white dark:bg-emerald-200 border-none rounded-lg px-3 py-2 text-sm dark:text-black dark:placeholder-black font-bold" placeholder="Bill Name" value={newReminder.title} onChange={e => setNewReminder({...newReminder, title: e.target.value})} />
          <div className="flex gap-2">
            <input type="number" className="w-1/2 dark:bg-emerald-200 border-none rounded-lg px-3 py-2 text-sm dark:text-black font-bold" placeholder="Amount" value={newReminder.amount || ''} onChange={e => setNewReminder({...newReminder, amount: parseFloat(e.target.value)})} />
            <input type="date" className="w-1/2 dark:bg-emerald-200 border-none rounded-lg px-3 py-2 text-sm dark:text-black font-bold" value={newReminder.date} onChange={e => setNewReminder({...newReminder, date: e.target.value})} />
          </div>
          <button onClick={handleAdd} className="w-full bg-emerald-500 dark:bg-black text-white dark:text-emerald-400 text-sm font-black py-2 rounded-lg">Set Reminder</button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto space-y-3 max-h-[300px]">
        {reminders.map(r => (
          <div key={r.id} className={`flex items-center justify-between p-3 rounded-xl border transition-all ${r.completed ? 'opacity-50' : 'bg-white dark:bg-emerald-300 border-slate-100 dark:border-emerald-500'}`}>
            <div className="flex items-center gap-3">
              <button onClick={() => toggleComplete(r)} className={`w-5 h-5 rounded-full border flex items-center justify-center ${r.completed ? 'bg-emerald-600 text-white' : 'border-black'}`}>{r.completed && <Check size={12} />}</button>
              <div>
                <p className={`text-sm font-black dark:text-black ${r.completed ? 'line-through' : ''}`}>{r.title}</p>
                <p className="text-xs text-slate-500 dark:text-emerald-950 font-bold">{r.date}</p>
              </div>
            </div>
            <button onClick={() => deleteReminder(r.id)} className="text-slate-400 dark:text-black hover:text-red-500"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReminderWidget;