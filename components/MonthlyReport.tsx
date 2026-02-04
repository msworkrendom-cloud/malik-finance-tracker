import React, { useMemo } from 'react';
import { Transaction, Wallet } from '../types';
import { AnalysisService } from '../services/analysis';
import { Utils } from '../services/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Download, BrainCircuit, TrendingUp, TrendingDown, Calendar, FileSpreadsheet } from 'lucide-react';

interface Props {
  transactions: Transaction[];
  wallets: Wallet[];
}

const MonthlyReport: React.FC<Props> = ({ transactions, wallets }) => {
  const currentMonth = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
  const insights = useMemo(() => AnalysisService.generateInsights(transactions, wallets), [transactions, wallets]);

  // Data Aggregation
  const dailySpending = useMemo(() => {
    const data: Record<number, number> = {};
    const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
    
    // Initialize
    for (let i = 1; i <= daysInMonth; i++) data[i] = 0;

    transactions.forEach(t => {
      const d = new Date(t.date);
      if (d.getMonth() === new Date().getMonth() && t.type === 'expense') {
        data[d.getDate()] += t.amount;
      }
    });

    return Object.keys(data).map(day => ({ day: `Day ${day}`, amount: data[Number(day)] }));
  }, [transactions]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    Utils.exportToCSV(transactions, wallets);
  };

  return (
    <div className="space-y-8 animate-fade-in print:space-y-4">
      {/* Report Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-3xl font-bold dark:text-white text-slate-900">Monthly Analytics</h1>
          <p className="text-slate-500 dark:text-slate-400">Deep dive into your finances for {currentMonth}</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-4 py-3 rounded-xl font-bold transition-all border border-slate-200 dark:border-slate-700"
          >
            <FileSpreadsheet size={20} /> CSV
          </button>
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-emerald-500/20 transition-all"
          >
            <Download size={20} /> PDF
          </button>
        </div>
      </div>

      {/* Print Only Header */}
      <div className="hidden print:block mb-8">
        <h1 className="text-4xl font-bold text-slate-900">Malik Finance Tracker</h1>
        <p className="text-slate-600 text-xl">{currentMonth} Summary Report</p>
      </div>

      {/* AI Insights Section */}
      <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <BrainCircuit size={150} />
        </div>
        <div className="relative z-10">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
            <BrainCircuit /> AI Smart Insights
          </h2>
          <div className="grid gap-3">
            {insights.length > 0 ? insights.map((insight, idx) => (
              <div key={idx} className="bg-white/10 backdrop-blur-md p-3 rounded-lg border border-white/20 flex gap-3 items-start">
                <div className="mt-1"><TrendingUp size={16} className="text-emerald-300" /></div>
                <p className="text-indigo-50 text-sm leading-relaxed">{insight}</p>
              </div>
            )) : <p>Not enough data to generate insights yet.</p>}
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print:grid-cols-1">
        {/* Daily Spending Trend */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/50 break-inside-avoid">
          <h3 className="text-lg font-bold dark:text-white text-slate-900 mb-6 flex items-center gap-2">
            <Calendar className="text-slate-400" size={20}/> Daily Spending Trend
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailySpending}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.1} />
                <XAxis dataKey="day" hide />
                <YAxis stroke="#94a3b8" fontSize={12} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderRadius: '8px', border: 'none', color: '#fff' }}
                />
                <Line type="monotone" dataKey="amount" stroke="#8b5cf6" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense Composition (Placeholder for complexity) */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/50 break-inside-avoid">
          <h3 className="text-lg font-bold dark:text-white text-slate-900 mb-6">Cash Flow</h3>
          <div className="h-72 flex flex-col justify-center items-center text-slate-400">
             <div className="w-full h-full">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={dailySpending.slice(0, 7)}> {/* Mock data view */}
                   <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                   <XAxis dataKey="day" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                   <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ backgroundColor: '#1e293b', borderRadius: '8px', border: 'none', color: '#fff' }} />
                   <Bar dataKey="amount" fill="#10b981" radius={[4, 4, 0, 0]} />
                 </BarChart>
               </ResponsiveContainer>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MonthlyReport;
