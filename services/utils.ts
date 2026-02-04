import { Transaction, Wallet } from '../types';

export const Utils = {
  exportToCSV: (transactions: Transaction[], wallets: Wallet[]) => {
    const headers = ['Date', 'Type', 'Category', 'Amount', 'Wallet', 'Notes'];
    const walletMap = new Map(wallets.map(w => [w.id, w.name]));

    const rows = transactions.map(t => [
      new Date(t.date).toLocaleDateString(),
      t.type.toUpperCase(),
      t.category,
      t.amount.toString(),
      walletMap.get(t.walletId) || 'Unknown',
      `"${(t.notes || '').replace(/"/g, '""')}"` // Escape quotes
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `finnova_report_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }
};
