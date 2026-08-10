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
  CloudCheck,
  Eye,
  EyeOff
} from 'lucide-react';
import { User } from 'firebase/auth';
import { ActiveTab, NotificationItem, DateRange } from '../types';
import { formatMonthYear, formatMonthYearShort, getCurrentMonthKey, formatDateBR } from '../utils/formatters';
import { MonthCalendarPickerModal } from './MonthCalendarPickerModal';

interface HeaderProps {
  currentMonthKey: string;
  onMonthChange: (newMonthKey: string) => void;
  customDateRange?: DateRange | null;
  onSelectDateRange?: (range: DateRange | null) => void;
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
  showValues?: boolean;
  onToggleShowValues?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentMonthKey,
  onMonthChange,
  customDateRange,
  onSelectDateRange,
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
  showValues = true,
  onToggleShowValues,
}) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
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
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#09090B]/95 backdrop-blur-md transition-colors lg:pl-64 w-full max-w-full overflow-x-clip">
      <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-1 sm:gap-3">
          {/* Mobile Logo & Brand (hidden on lg desktop since sidebar has it) */}
          <div className="flex lg:hidden items-center gap-1.5 shrink-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/25 shrink-0">
              <Wallet className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
            </div>
            <span className="font-bold text-xs sm:text-base text-slate-900 dark:text-white tracking-tight shrink-0 hidden min-[380px]:inline">
              FlowFinance
            </span>
          </div>

          {/* Search bar on Desktop (Only element in top header on lg desktop) */}
          <div className="relative flex-1 max-w-2xl mx-auto hidden lg:block">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              placeholder="Buscar por descrição, valor ou categoria..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-slate-100 dark:bg-[#121214] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all shadow-inner"
            />
          </div>

          {/* Search bar on Tablet/Mobile */}
          <div className="relative flex-1 max-w-xs hidden sm:block lg:hidden">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              placeholder="Buscar..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-slate-100 dark:bg-[#121214] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all"
            />
          </div>

          {/* Month Selector Controls - Tablet/Mobile Top Bar */}
          <div className="flex lg:hidden items-center bg-slate-100 dark:bg-[#121214] p-0.5 sm:p-1 rounded-xl border border-slate-200 dark:border-slate-800 shrink-0">
            <button
              onClick={handlePrevMonth}
              title="Mês Anterior"
              className="p-1 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => setIsCalendarOpen(true)}
              className="px-1.5 sm:px-2 py-0.5 flex items-center gap-1 text-[11px] font-bold text-slate-800 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800/60 transition-colors"
              title="Abrir calendário e selecionar data"
            >
              <Calendar className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />
              <span className="whitespace-nowrap sm:hidden">
                {customDateRange
                  ? `${formatDateBR(customDateRange.startDate).substring(0, 5)} - ${formatDateBR(customDateRange.endDate).substring(0, 5)}`
                  : formatMonthYearShort(currentMonthKey)}
              </span>
              <span className="whitespace-nowrap hidden sm:inline">
                {customDateRange
                  ? `${formatDateBR(customDateRange.startDate)} até ${formatDateBR(customDateRange.endDate)}`
                  : formatMonthYear(currentMonthKey)}
              </span>
            </button>

            <button
              onClick={handleNextMonth}
              title="Próximo Mês"
              className="p-1 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Right Actions: Notifications, Theme, User, Quick Add (visible on mobile/tablet, hidden on lg desktop since desktop sidebar manages all controls) */}
          <div className="flex lg:hidden items-center gap-0.5 sm:gap-2 shrink-0">
            {/* Mobile Search Toggle Button */}
            <button
              onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
              className="p-1.5 sm:p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors sm:hidden"
              title="Buscar"
            >
              <Search className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
            </button>

            {/* Notification Bell (Mobile/Tablet) */}
            <button
              onClick={onOpenNotifications}
              className="relative p-1.5 sm:p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white transition-colors lg:hidden"
              title="Central de Notificações"
            >
              <Bell className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              {unreadNotifications.length > 0 && (
                <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 w-3.5 h-3.5 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-pulse">
                  {unreadNotifications.length > 9 ? '9+' : unreadNotifications.length}
                </span>
              )}
            </button>

            {/* PWA Install Button (Desktop) */}
            {onOpenPwaModal && (
              <button
                onClick={onOpenPwaModal}
                className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 text-xs font-semibold transition-all"
                title="Instalar como App em Android/iOS"
              >
                <Smartphone className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                <span>Instalar App</span>
              </button>
            )}

            {/* Hide/Show Values Toggle (Single Eye button for both desktop and mobile) */}
            {onToggleShowValues && (
              <button
                onClick={onToggleShowValues}
                className="flex items-center gap-1.5 p-1.5 sm:px-3 sm:py-2 rounded-xl text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700/80 text-xs font-semibold transition-all cursor-pointer"
                title={showValues ? 'Ocultar Valores' : 'Exibir Valores'}
              >
                {showValues ? (
                  <>
                    <Eye className="w-4 h-4 text-indigo-500 shrink-0" />
                    <span className="hidden sm:inline">Valores Visíveis</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="hidden sm:inline">Valores Ocultos</span>
                  </>
                )}
              </button>
            )}

            {/* Dark Mode Toggle (hidden on lg since sidebar has it, visible on sm/md) */}
            <button
              onClick={onToggleDarkMode}
              className="lg:hidden p-1.5 sm:p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white transition-colors"
              title={isDarkMode ? 'Modo Claro' : 'Modo Escuro'}
            >
              {isDarkMode ? (
                <Sun className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-indigo-600" />
              )}
            </button>

            {/* User Profile dropdown */}
            <div className="relative">
              {user ? (
                <div>
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700/80 text-xs text-slate-800 dark:text-white font-medium transition-all"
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
                          <span>Sincronizado na Nuvem</span>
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
              ) : (
                <button
                  onClick={onSignInGoogle}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-white text-xs font-semibold border border-slate-200 dark:border-slate-700 shadow-sm transition-all active:scale-95"
                  title="Entrar com conta Google"
                >
                  <UserIcon className="w-3.5 h-3.5 text-indigo-500" />
                  <span className="hidden sm:inline">Entrar</span>
                </button>
              )}
            </div>

            {/* Desktop Quick Add Button */}
            <button
              onClick={onOpenNewTransaction}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 active:scale-95 transition-all shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Lançamento</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Expandable Search Bar */}
      {isMobileSearchOpen && (
        <div className="p-2 sm:hidden border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#09090B]/95">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              placeholder="Buscar por descrição, valor ou categoria..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-8 py-1.5 text-xs rounded-xl bg-slate-100 dark:bg-[#121214] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              autoFocus
            />
          </div>
        </div>
      )}

      <MonthCalendarPickerModal
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        currentMonthKey={currentMonthKey}
        onMonthChange={onMonthChange}
        customDateRange={customDateRange}
        onSelectDateRange={onSelectDateRange}
      />
    </header>
  );
};
