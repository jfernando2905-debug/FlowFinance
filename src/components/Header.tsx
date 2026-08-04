import React, { useState } from 'react';
import {
  Wallet,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Plus,
  Bell,
  Sun,
  Moon,
  Search,
  PieChart,
  List,
  Repeat,
  FileText,
  Smartphone,
  LogIn,
  LogOut,
  User as UserIcon,
  CloudCheck
} from 'lucide-react';
import { User } from 'firebase/auth';
import { ActiveTab, NotificationItem } from '../types';
import { formatMonthYear, getCurrentMonthKey } from '../utils/formatters';

interface HeaderProps {
  currentMonthKey: string;
  onMonthChange: (newMonthKey: string) => void;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  notifications: NotificationItem[];
  onOpenNotifications: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenNewTransaction: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenPwaModal?: () => void;
  user: User | null;
  onSignInGoogle: () => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentMonthKey,
  onMonthChange,
  activeTab,
  onTabChange,
  notifications,
  onOpenNotifications,
  isDarkMode,
  onToggleDarkMode,
  onOpenNewTransaction,
  searchQuery,
  onSearchChange,
  onOpenPwaModal,
  user,
  onSignInGoogle,
  onLogout,
}) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const unreadNotifications = notifications.filter((n) => !n.read);

  // Month navigation helpers
  const handlePrevMonth = () => {
    const [yStr, mStr] = currentMonthKey.split('-');
    let y = parseInt(yStr, 10);
    let m = parseInt(mStr, 10) - 1;
    if (m <= 0) {
      m = 12;
      y -= 1;
    }
    onMonthChange(`${y}-${String(m).padStart(2, '0')}`);
  };

  const handleNextMonth = () => {
    const [yStr, mStr] = currentMonthKey.split('-');
    let y = parseInt(yStr, 10);
    let m = parseInt(mStr, 10) + 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
    onMonthChange(`${y}-${String(m).padStart(2, '0')}`);
  };

  const handleCurrentMonth = () => {
    onMonthChange(getCurrentMonthKey());
  };

  const localUserStr = typeof window !== 'undefined' ? localStorage.getItem('flowfinance_local_user') : null;
  let localUser: { displayName?: string; email?: string } | null = null;
  try {
    if (localUserStr) localUser = JSON.parse(localUserStr);
  } catch (e) {
    localUser = null;
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#09090B]/95 backdrop-blur-md transition-colors">
      {/* Top Banner Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-2 sm:gap-3">
          {/* Logo & Brand */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/25">
              <Wallet className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
            </div>
            <div>
              <span className="font-bold text-base sm:text-lg text-slate-900 dark:text-white tracking-tight block leading-tight">
                FlowFinance
              </span>
              <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
                Controle Financeiro Simples
              </p>
            </div>
          </div>

          {/* Month Selector Controls - Desktop & Tablet (hidden on small mobile screens) */}
          <div className="hidden sm:flex items-center bg-slate-100 dark:bg-[#121214] p-1 rounded-xl border border-slate-200 dark:border-slate-800">
            <button
              onClick={handlePrevMonth}
              title="Mês Anterior"
              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              onClick={handleCurrentMonth}
              className="px-3 py-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              title="Ir para o mês atual"
            >
              <Calendar className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
              <span>{formatMonthYear(currentMonthKey)}</span>
            </button>

            <button
              onClick={handleNextMonth}
              title="Próximo Mês"
              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Right Actions: Search, Notifications, Theme, User, New Transaction */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Quick Search */}
            <div className="relative hidden md:block w-44 lg:w-60">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
              <input
                type="text"
                placeholder="Buscar lançamentos..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-slate-100 dark:bg-[#121214] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all"
              />
            </div>

            {/* Notification Bell */}
            <button
              onClick={onOpenNotifications}
              className="relative p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white transition-colors"
              title="Central de Notificações"
            >
              <Bell className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
              {unreadNotifications.length > 0 && (
                <span className="absolute top-1 right-1 w-3.5 h-3.5 sm:w-4 sm:h-4 bg-rose-500 text-white text-[9px] sm:text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                  {unreadNotifications.length > 9 ? '9+' : unreadNotifications.length}
                </span>
              )}
            </button>

            {/* PWA Install Button (Desktop & Tablet) */}
            {onOpenPwaModal && (
              <button
                onClick={onOpenPwaModal}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 text-xs font-semibold transition-all"
                title="Instalar como App em Android/iOS"
              >
                <Smartphone className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                <span className="hidden lg:inline">Instalar App</span>
              </button>
            )}

            {/* Dark Mode Toggle */}
            <button
              onClick={onToggleDarkMode}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white transition-colors"
              title={isDarkMode ? 'Modo Claro' : 'Modo Escuro'}
            >
              {isDarkMode ? (
                <Sun className="w-4.5 h-4.5 sm:w-5 sm:h-5 text-amber-400" />
              ) : (
                <Moon className="w-4.5 h-4.5 sm:w-5 sm:h-5 text-indigo-600" />
              )}
            </button>

            {/* Google Authentication / User Profile */}
            <div className="relative">
              {user ? (
                <div>
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-1.5 p-1 sm:p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700/80 text-xs text-slate-800 dark:text-white font-medium transition-all"
                    title={user.email || 'Perfil do Usuário'}
                  >
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName || 'Avatar'}
                        className="w-6 h-6 rounded-lg object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
                        {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
                      </div>
                    )}
                    <span className="hidden xl:inline max-w-[100px] truncate">
                      {user.displayName || 'Usuário'}
                    </span>
                    <CloudCheck className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 shrink-0" />
                  </button>

                  {/* Dropdown Menu */}
                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-3 z-50 space-y-2 animate-fade-in">
                      <div className="px-2 py-1.5 border-b border-slate-100 dark:border-slate-800">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {user.displayName || 'Usuário Google'}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {user.email}
                        </p>
                        <div className="mt-1 flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                          <CloudCheck className="w-3 h-3" />
                          <span>Sincronizado com Firebase</span>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onLogout();
                        }}
                        className="w-full text-left px-2 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 flex items-center gap-2 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sair da conta</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : localUser ? (
                <div>
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-1.5 p-1 sm:p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700/80 text-xs text-slate-800 dark:text-white font-medium transition-all"
                    title={localUser.email || 'Perfil Local'}
                  >
                    <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
                      {localUser.displayName ? localUser.displayName.charAt(0).toUpperCase() : 'L'}
                    </div>
                    <span className="hidden xl:inline max-w-[100px] truncate">
                      {localUser.displayName || 'Usuário Local'}
                    </span>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                      Local
                    </span>
                  </button>

                  {/* Dropdown Menu */}
                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-3 z-50 space-y-2 animate-fade-in">
                      <div className="px-2 py-1.5 border-b border-slate-100 dark:border-slate-800">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {localUser.displayName || 'Usuário Local'}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {localUser.email || 'Modo Dispositivo'}
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          localStorage.removeItem('flowfinance_local_user');
                          onLogout();
                        }}
                        className="w-full text-left px-2 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 flex items-center gap-2 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sair do modo local</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={onSignInGoogle}
                  className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-white text-xs font-semibold border border-slate-200 dark:border-slate-700 shadow-sm transition-all active:scale-95"
                  title="Entrar com conta Google e sincronizar na nuvem"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span className="hidden md:inline">Entrar com Google</span>
                  <span className="md:hidden">Entrar</span>
                </button>
              )}
            </div>

            {/* New Transaction Button */}
            <button
              onClick={onOpenNewTransaction}
              className="flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 active:scale-95 transition-all shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Novo Lançamento</span>
              <span className="sm:hidden text-[11px]">Novo</span>
            </button>
          </div>
        </div>

        {/* Mobile Sub-Bar: Month Selector & PWA Install Chip (sm:hidden) */}
        <div className="flex sm:hidden items-center justify-between py-2 border-t border-slate-100 dark:border-slate-800/60 gap-2">
          <div className="flex-1 flex items-center justify-between bg-slate-100 dark:bg-[#121214] p-1 rounded-xl border border-slate-200 dark:border-slate-800">
            <button
              onClick={handlePrevMonth}
              title="Mês Anterior"
              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              onClick={handleCurrentMonth}
              className="px-2 py-1 flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200"
            >
              <Calendar className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
              <span>{formatMonthYear(currentMonthKey)}</span>
            </button>

            <button
              onClick={handleNextMonth}
              title="Próximo Mês"
              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {onOpenPwaModal && (
            <button
              onClick={onOpenPwaModal}
              className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-indigo-600/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 text-xs font-bold shrink-0 transition-all active:scale-95"
              title="Instalar App em Android/iOS"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>App PWA</span>
            </button>
          )}
        </div>

        {/* Tab Navigation - Smooth horizontal scroll on mobile, 4-col grid on desktop */}
        <div className="flex sm:grid sm:grid-cols-4 overflow-x-auto no-scrollbar gap-1.5 sm:gap-2 border-t border-slate-200 dark:border-slate-800/80 py-2 sm:py-2.5">
          <button
            onClick={() => onTabChange('dashboard')}
            className={`flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all shrink-0 sm:shrink ${
              activeTab === 'dashboard'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80'
            }`}
          >
            <PieChart className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0 text-indigo-500 dark:text-indigo-300" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => onTabChange('transactions')}
            className={`flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all shrink-0 sm:shrink ${
              activeTab === 'transactions'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80'
            }`}
          >
            <List className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0 text-indigo-500 dark:text-indigo-300" />
            <span>Lançamentos</span>
          </button>

          <button
            onClick={() => onTabChange('recurring')}
            className={`flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all shrink-0 sm:shrink ${
              activeTab === 'recurring'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80'
            }`}
          >
            <Repeat className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0 text-indigo-500 dark:text-indigo-300" />
            <span className="hidden sm:inline">Gastos Recorrentes</span>
            <span className="sm:hidden">Recorrentes</span>
          </button>

          <button
            onClick={() => onTabChange('reports')}
            className={`flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all shrink-0 sm:shrink ${
              activeTab === 'reports'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80'
            }`}
          >
            <FileText className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0 text-indigo-500 dark:text-indigo-300" />
            <span className="hidden sm:inline">Relatórios (CSV / PDF)</span>
            <span className="sm:hidden">Relatórios</span>
          </button>
        </div>
      </div>
    </header>
  );
};
