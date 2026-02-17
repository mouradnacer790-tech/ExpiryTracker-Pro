
import React, { useState, useEffect, createContext, useContext } from 'react';
import { HashRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { db } from './db';
import { getExpiryStatus, sendExpiryNotification } from './utils';
import { ExpiryStatus } from './types';
import { 
  LayoutDashboard, 
  PackageSearch, 
  Settings as SettingsIcon, 
  ListTree, 
  Scan, 
  Languages
} from 'lucide-react';

import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import ProductForm from './pages/ProductForm';
import CategoriesPage from './pages/CategoriesPage';
import SettingsPage from './pages/SettingsPage';
import ScannerPage from './pages/ScannerPage';

import { AppSettings } from './types';
import { translations } from './i18n';

const INITIAL_SETTINGS: AppSettings = {
  oneHandMode: false,
  darkMode: false,
  batterySaving: false,
  continuousScan: false,
  lang: 'fr'
};

interface I18nContextType {
  lang: 'fr' | 'ar';
  t: any;
  setLang: (l: 'fr' | 'ar') => void;
}

const I18nContext = createContext<I18nContextType | null>(null);

export const useI18n = () => {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useI18n must be used within I18nProvider");
  return context;
};

const Navbar = ({ oneHandMode }: { oneHandMode: boolean }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, lang } = useI18n();

  const navItems = [
    { icon: LayoutDashboard, label: t.dashboard, path: '/' },
    { icon: PackageSearch, label: t.stocks, path: '/inventory' },
    { icon: Scan, label: t.scan, path: '/scan', primary: true },
    { icon: ListTree, label: t.categories, path: '/categories' },
    { icon: SettingsIcon, label: t.settings, path: '/settings' },
  ];

  return (
    <nav className={`fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50 flex justify-around items-center h-16 safe-bottom ${oneHandMode ? 'px-8' : 'px-2'}`}>
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center justify-center w-full transition-colors ${
              isActive ? 'text-blue-600' : 'text-slate-400'
            } ${item.primary ? 'relative -top-4' : ''}`}
          >
            {item.primary ? (
              <div className="bg-blue-600 text-white p-3 rounded-full shadow-lg border-4 border-slate-50">
                <item.icon size={24} />
              </div>
            ) : (
              <>
                <item.icon size={20} />
                <span className="text-[10px] mt-1 font-medium">{item.label}</span>
              </>
            )}
          </button>
        );
      })}
    </nav>
  );
};

const Header = () => {
  const { t, lang, setLang } = useI18n();
  return (
    <header className="fixed top-0 left-0 right-0 bg-white border-b border-slate-200 z-40 px-4 h-14 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
          <span className="text-white font-bold text-xs">ET</span>
        </div>
        <h1 className="font-bold text-lg tracking-tight text-slate-800">
          ExpiryTracker <span className="text-blue-600">Pro</span>
        </h1>
      </div>
      <div className="flex items-center gap-3">
        <button 
          onClick={() => setLang(lang === 'fr' ? 'ar' : 'fr')}
          className="p-1.5 hover:bg-slate-100 rounded-full text-slate-500 flex items-center gap-1"
        >
          <Languages size={18} />
          <span className="text-xs font-bold uppercase">{lang === 'fr' ? 'AR' : 'FR'}</span>
        </button>
        <div className="text-[10px] px-2 py-0.5 bg-green-100 text-green-700 rounded-full font-bold uppercase tracking-wider">
          {t.online}
        </div>
      </div>
    </header>
  );
};

const AppContent = () => {
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('expiry_settings');
    return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
  });

  const lang = settings.lang || 'fr';
  const t = translations[lang];

  useEffect(() => {
    localStorage.setItem('expiry_settings', JSON.stringify(settings));
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings, lang]);

  // Handle Notifications check
  useEffect(() => {
    const checkNotifications = async () => {
      // 1. Request Permission
      if ("Notification" in window && Notification.permission === "default") {
        await Notification.requestPermission();
      }

      // 2. Scan for alerts
      const products = await db.products.toArray();
      products.forEach(p => {
        const status = getExpiryStatus(p.expiryDate, p.alertThreshold);
        if (status === ExpiryStatus.EXPIRED || status === ExpiryStatus.WARNING) {
          // In a real app, you'd track if notification was already sent for this ID today
          const lastNotif = localStorage.getItem(`notif_${p.id}`);
          const todayStr = new Date().toDateString();
          
          if (lastNotif !== todayStr) {
            sendExpiryNotification(p, t);
            localStorage.setItem(`notif_${p.id}`, todayStr);
          }
        }
      });
    };

    // Check on mount and every hour
    checkNotifications();
    const interval = setInterval(checkNotifications, 3600000);
    return () => clearInterval(interval);
  }, [t]);

  const setLang = (newLang: 'fr' | 'ar') => {
    setSettings(s => ({ ...s, lang: newLang }));
  };

  return (
    <I18nContext.Provider value={{ lang, t, setLang }}>
      <div className={`min-h-screen bg-slate-50 pb-20 pt-14 ${settings.oneHandMode ? 'max-w-md mx-auto shadow-2xl relative' : ''}`}>
        <Header />
        <main className="p-4 max-w-4xl mx-auto page-transition">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/product/add" element={<ProductForm />} />
            <Route path="/product/edit/:id" element={<ProductForm />} />
            <Route path="/product/duplicate/:id" element={<ProductForm duplicate={true} />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/settings" element={<SettingsPage settings={settings} setSettings={setSettings} />} />
            <Route path="/scan" element={<ScannerPage continuous={settings.continuousScan} />} />
          </Routes>
        </main>
        <Navbar oneHandMode={settings.oneHandMode} />
      </div>
    </I18nContext.Provider>
  );
};

const App = () => {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
};

export default App;
