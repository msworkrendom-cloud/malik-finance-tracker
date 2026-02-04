import React from 'react';
import { LayoutDashboard, Wallet, Receipt, PieChart, Settings, LogOut, Menu, X } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  isDarkMode: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, onLogout, isDarkMode }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'wallets', label: 'Wallets', icon: Wallet },
    { id: 'transactions', label: 'History', icon: Receipt },
    { id: 'reports', label: 'Reports', icon: PieChart },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className={`min-h-screen flex ${isDarkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'} font-sans transition-colors duration-300`}>
      
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 w-full z-50 flex items-center justify-between p-4 bg-slate-900/90 backdrop-blur-md border-b border-slate-700 text-white">
        <div className="font-bold text-xl tracking-tight text-emerald-400">FinNova</div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-40 w-64 transform transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} 
        lg:translate-x-0 
        ${isDarkMode ? 'bg-slate-950 border-r border-slate-800' : 'bg-white border-r border-slate-200'}
      `}>
        <div className="flex flex-col h-full">
          <div className="p-6 hidden lg:block">
            <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-emerald-400 to-cyan-500 bg-clip-text text-transparent">
              FinNova
            </h1>
            <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest">Premium Finance</p>
          </div>

          <nav className="flex-1 px-4 space-y-2 mt-16 lg:mt-4">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`flex items-center w-full px-4 py-3 rounded-xl transition-all duration-200 group
                  ${activeTab === item.id 
                    ? 'bg-emerald-500/10 text-emerald-500 font-medium shadow-sm' 
                    : 'text-slate-500 hover:bg-slate-800/5 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200'}
                `}
              >
                <item.icon size={20} className={`mr-3 ${activeTab === item.id ? 'text-emerald-500' : 'text-slate-400 group-hover:text-current'}`} />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-slate-800/10 dark:border-slate-800">
            <button 
              onClick={onLogout}
              className="flex items-center w-full px-4 py-3 text-red-500 hover:bg-red-500/10 rounded-xl transition-colors"
            >
              <LogOut size={20} className="mr-3" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 h-screen overflow-y-auto pt-20 lg:pt-0">
        <div className="max-w-7xl mx-auto p-4 lg:p-8 space-y-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
