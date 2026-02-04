import { Transaction, Wallet } from '../types';

export const AnalysisService = {
  generateInsights: (transactions: Transaction[], wallets: Wallet[]) => {
    const insights: string[] = [];
    
    // 1. Spending Trend Analysis
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const thisMonthTx = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear && t.type === 'expense';
    });

    const lastMonthTx = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === (currentMonth === 0 ? 11 : currentMonth - 1) && 
             d.getFullYear() === (currentMonth === 0 ? currentYear - 1 : currentYear) && 
             t.type === 'expense';
    });

    const thisMonthTotal = thisMonthTx.reduce((sum, t) => sum + t.amount, 0);
    const lastMonthTotal = lastMonthTx.reduce((sum, t) => sum + t.amount, 0);

    if (lastMonthTotal > 0) {
      const diff = thisMonthTotal - lastMonthTotal;
      const percent = ((diff / lastMonthTotal) * 100).toFixed(1);
      if (diff > 0) {
        insights.push(`Spending has increased by ${percent}% compared to last month. Consider reviewing 'Lifestyle' expenses.`);
      } else {
        insights.push(`Great job! You've reduced spending by ${Math.abs(Number(percent))}% compared to last month.`);
      }
    }

    // 2. Category Intelligence
    const categories: Record<string, number> = {};
    thisMonthTx.forEach(t => {
      categories[t.category] = (categories[t.category] || 0) + t.amount;
    });
    
    const topCategory = Object.entries(categories).sort((a, b) => b[1] - a[1])[0];
    if (topCategory) {
      insights.push(`Your highest spending category is '${topCategory[0]}', accounting for approx ${(topCategory[1] / thisMonthTotal * 100).toFixed(0)}% of expenses.`);
    }

    // 3. Wallet Health
    const lowWallets = wallets.filter(w => w.type !== 'credit' && w.balance < 1000);
    if (lowWallets.length > 0) {
      insights.push(`Alert: ${lowWallets.map(w => w.name).join(', ')} have critically low balances.`);
    }

    // 4. Savings Projection
    const income = transactions
      .filter(t => new Date(t.date).getMonth() === currentMonth && t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    if (income > 0 && thisMonthTotal < income * 0.5) {
      insights.push("Excellent financial health! You are saving more than 50% of your income this month.");
    }

    return insights;
  }
};
