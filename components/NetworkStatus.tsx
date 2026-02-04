import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';

const NetworkStatus: React.FC = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setIsSyncing(true);
      // Simulate sync delay
      setTimeout(() => setIsSyncing(false), 2000);
    };
    
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline && !isSyncing) return null;

  return (
    <div className={`
      fixed bottom-6 left-6 z-50 px-4 py-3 rounded-full shadow-lg flex items-center gap-3 transition-all duration-300
      ${!isOnline ? 'bg-slate-900 text-red-500 border border-red-500/50' : 'bg-slate-900 text-emerald-500 border border-emerald-500/50'}
    `}>
      {!isOnline ? (
        <>
          <WifiOff size={18} />
          <span className="text-sm font-medium">Offline Mode</span>
        </>
      ) : (
        <>
          <RefreshCw size={18} className="animate-spin" />
          <span className="text-sm font-medium">Syncing Data...</span>
        </>
      )}
    </div>
  );
};

export default NetworkStatus;
