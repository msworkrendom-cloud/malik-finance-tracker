import React, { useMemo } from 'react';
import { Wallet, Transaction, UserSettings } from '../types';
import { ArrowUpRight, ArrowDownRight, Activity, AlertTriangle, Utensils, Wallet as WalletIcon, PieChart as PieIcon } from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';
import ReminderWidget from './ReminderWidget';

interface DashboardProps {
  wallets: Wallet[];
  transactions: Transaction[];
  settings: UserSettings;
}

const Dashboard: React.FC<DashboardProps> = ({ wallets, transactions, settings }) => {
  const totalBalance = wallets.reduce((acc, w) => acc + w.balance, 0);
  const currentMonth = new Date().getMonth();
  const monthlyTransactions = transactions.filter(t => new Date(t.date).getMonth() === currentMonth);
  
  const income = monthlyTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const expense = monthlyTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const savingsRate = income > 0 ? ((income - expense) / income) * 100 : 0;
  
  const healthScore = useMemo(() => {
    let score = 50;
    if (savingsRate > 20) score += 20;
    if (savingsRate > 40) score += 10;
    if (totalBalance > settings.budgetLimit) score += 20;
    return Math.min(100, score);
  }, [savingsRate, totalBalance, settings.budgetLimit]);

  const categoryData = useMemo(() => {
    const categories: Record<string, number> = {};
    monthlyTransactions.filter(t => t.type === 'expense').forEach(t => {
      categories[t.category] = (categories[t.category] || 0) + t.amount;
    });
    return Object.keys(categories).map(k => ({ name: k, value: categories[k] }));
  }, [monthlyTransactions]);

  const COLORS = ['#059669', '#2563eb', '#d97706', '#dc2626', '#7c3aed', '#db2777'];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-extrabold dark:text-emerald-400 text-slate-900">Financial Overview</h2>
          <p className="text-slate-500 dark:text-emerald-500 font-medium">Malik Finance Personal Assistant</p>
        </div>
        <div className="flex items-center gap-2 bg-emerald-500/10 dark:bg-emerald-400 text-emerald-600 dark:text-black px-4 py-2 rounded-full text-sm font-bold border border-emerald-500/20">
          <Activity size={16} />
          <span>Health Score: {healthScore}/100</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          title="Total Balance" 
          value={`${settings.currency} ${totalBalance.toLocaleString()}`} 
          trend="+2.5%" 
          isPositive={true}
          icon={<WalletIcon className="text-blue-600 dark:text-black" />}
        />
        <StatsCard 
          title="Monthly Income" 
          value={`${settings.currency} ${income.toLocaleString()}`} 
          trend="+12%" 
          isPositive={true}
          icon={<ArrowUpRight className="text-emerald-600 dark:text-black" />}
        />
        <StatsCard 
          title="Monthly Expense" 
          value={`${settings.currency} ${expense.toLocaleString()}`} 
          trend={expense > settings.budgetLimit ? "Over Limit" : "-5%"} 
          isPositive={expense < settings.budgetLimit}
          icon={<ArrowDownRight className="text-red-600 dark:text-black" />}
        />
        <StatsCard 
          title="Savings Rate" 
          value={`${savingsRate.toFixed(1)}%`} 
          trend={savingsRate > 20 ? "Good" : "Needs Work"} 
          isPositive={savingsRate > 20}
          icon={<PieIcon className="text-purple-600 dark:text-black" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-emerald-400 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-emerald-500">
          <h3 className="text-lg font-bold mb-6 dark:text-black text-slate-900">Spending Analytics</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={categoryData.length > 0 ? categoryData : [{name: 'No Data', value: 0}]}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#059669" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#000" opacity={0.1} />
                <XAxis dataKey="name" stroke="#000" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#000" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#000', borderColor: '#000', color: '#fff', borderRadius: '0.5rem' }}
                />
                <Area type="monotone" dataKey="value" stroke="#000" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="h-full">
           <ReminderWidget />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-orange-50 dark:bg-orange-400 p-6 rounded-2xl border border-orange-100 dark:border-orange-500">
             <div className="flex items-center gap-3 mb-3">
               <AlertTriangle className="text-orange-600 dark:text-black" size={20} />
               <h3 className="font-bold text-orange-800 dark:text-black">Budget Monitor</h3>
             </div>
             <p className="text-sm text-orange-700 dark:text-black font-semibold leading-relaxed">
               {expense > settings.budgetLimit * 0.8 
                 ? `Warning: You have utilized ${(expense/settings.budgetLimit*100).toFixed(0)}% of your budget.`
                 : "Status Normal: You are well within your budget limits."
               }
             </p>
           </div>

           <div className="bg-blue-50 dark:bg-blue-400 p-6 rounded-2xl border border-blue-100 dark:border-blue-500">
             <div className="flex items-center gap-3 mb-3">
               <Utensils className="text-blue-600 dark:text-black" size={20} />
               <h3 className="font-bold text-blue-800 dark:text-black">Meal Tracker</h3>
             </div>
             <p className="text-sm text-blue-700 dark:text-black font-semibold leading-relaxed">
               Don't forget to log your meals. Better tracking means better savings.
             </p>
           </div>
        </div>

        <div className="bg-white dark:bg-emerald-400 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-emerald-500 flex flex-col items-center">
           <h3 className="text-lg font-bold mb-4 dark:text-black text-slate-900 w-full">Expense Distribution</h3>
           <div className="w-full h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
           </div>
        </div>
      </div>
    </div>
  );
};

const StatsCard = ({ title, value, trend, isPositive, icon }: any) => (
  <div className="bg-white dark:bg-emerald-400 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-emerald-500 transition-all hover:translate-y-[-2px] hover:shadow-lg">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm font-bold text-slate-500 dark:text-emerald-900 mb-1">{title}</p>
        <h3 className="text-2xl font-black dark:text-black text-slate-900">{value}</h3>
      </div>
      <div className={`p-3 rounded-xl bg-slate-50 dark:bg-emerald-300`}>
        {icon}
      </div>
    </div>
    <div className="mt-4 flex items-center text-sm">
      <span className={`font-black ${isPositive ? 'text-emerald-600 dark:text-emerald-950' : 'text-red-600 dark:text-red-950'}`}>
        {trend}
      </span>
      <span className="text-slate-400 dark:text-emerald-800 ml-2 font-bold">vs last month</span>
    </div>
  </div>
);

export default Dashboard;