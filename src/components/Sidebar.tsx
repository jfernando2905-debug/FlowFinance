import React, { useState } from 'react';
import {
  PieChart,
  List,
  Repeat,
  FileText,
  Tag,
  Plus,
  Wallet,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Smartphone,
  LogOut,
  CloudCheck,
  User as UserIcon,
  Sparkles,
  CreditCard,
  Clock,
  Bell,
  X,
  Eye,
  EyeOff
} from 'lucide-react';
import { User } from 'firebase/auth';
import { ActiveTab, DateRange, NotificationItem } from '../types';
import { formatMonthYear, getCurrentMonthKey, formatDateBR } from '../utils/formatters';
import { MonthCalendarPickerModal } from './MonthCalendarPickerModal';

interface SidebarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  currentMonthKey: string;
  onMonthChange: (newMonthKey: string) => void;
  customDateRange?: DateRange | null;
  onSelectDateRange?: (range: DateRange | null) => void;
  pendingCount?: number;
  onOpenNewTransaction: () => void;
  onOpenCategoryManager: () => void;
  user: User | null;
  onSignInGoogle: () => void;
  onLogout: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenPwaModal?: () => void;
  notifications?: NotificationItem[];
  onOpenNotifications?: () => void;
  showValues?: boolean;
  onToggleShowValues?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  currentMonthKey,
  onMonthChange,
  customDateRange,
  onSelectDateRange,
  pendingCount = 0,
  onOpenNewTransaction,
  onOpenCategoryManager,
  user,
  onSignInGoogle,
  onLogout,
  isDarkMode,
  onToggleDarkMode,
  onOpenPwaModal,
  notifications = [],
  onOpenNotifications,
  showValues = true,
  onToggleShowValues,
}) => {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handlePrevMonth = () => {
    if (onSelectDateRange) onSelectDateRange(null);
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
    if (onSelectDateRange) onSelectDateRange(null);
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
    if (onSelectDateRange) onSelectDateRange(null);
    onMonthChange(getCurrentMonthKey());
  };

  const navItems = [
    {
      id: 'dashboard' as ActiveTab,
      label: 'Visão Geral',
      sublabel: 'Dashboard de Finanças',
      icon: PieChart,
    },
    {
      id: 'transactions' as ActiveTab,
      label: 'Lançamentos',
      sublabel: 'Extrato & Entradas/Saídas',
      icon: List,
    },
    {
      id: 'pending' as ActiveTab,
      label: 'Contas a Pagar',
      sublabel: 'Água, Luz, Net & Faturas',
      icon: Clock,
      badge: pendingCount > 0 ? pendingCount : undefined,
    },
    {
      id: 'invoices' as ActiveTab,
      label: 'Cartão de Crédito',
      sublabel: 'Faturas, Fechamento & Vencimento',
      icon: CreditCard,
    },
    {
      id: 'recurring' as ActiveTab,
      label: 'Gastos Recorrentes',
      sublabel: 'Contas Fixas & Parcelas',
      icon: Repeat,
    },
    {
      id: 'reports' as ActiveTab,
      label: 'Relatórios',
      sublabel: 'Análises & Exportação',
      icon: FileText,
    },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 fixed top-0 bottom-0 left-0 bg-white dark:bg-[#09090B] border-r border-slate-200 dark:border-slate-800 z-40 transition-colors">
      {/* App Brand & Logo + Notification Bell */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30 font-extrabold text-xl shrink-0">
            <Wallet className="w-5.5 h-5.5" />
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-base text-slate-900 dark:text-white tracking-tight leading-tight truncate">
              FlowFinance
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate">
              Gestão Financeira
            </p>
          </div>
        </div>

        {/* Notification Bell relocated to top section of Sidebar */}
        {onOpenNotifications && (
          <button
            onClick={onOpenNotifications}
            className="relative p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors shrink-0"
            title="Central de Notificações e Pendências"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-pulse shadow-sm">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
        )}
      </div>

      {/* Month Selector in Sidebar */}
      <div className="p-4 border-b border-slate-100 dark:border-slate-800/80">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-2 px-1">
          Mês de Referência
        </span>
        <div className="flex items-center justify-between bg-slate-100 dark:bg-[#121214] p-1.5 rounded-xl border border-slate-200 dark:border-slate-800">
          <button
            onClick={handlePrevMonth}
            title="Mês Anterior"
            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsCalendarOpen(true)}
            className="px-2 py-1 flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors rounded-lg hover:bg-slate-200/50 dark:hover:bg-slate-800/50 max-w-[120px] truncate"
            title="Abrir calendário e selecionar data ou intervalo"
          >
            <Calendar className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />
            <span className="truncate">
              {customDateRange
                ? `${formatDateBR(customDateRange.startDate).substring(0, 5)} a ${formatDateBR(customDateRange.endDate).substring(0, 5)}`
                : formatMonthYear(currentMonthKey)}
            </span>
          </button>

          <button
            onClick={handleNextMonth}
            title="Próximo Mês"
            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-all"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="p-4">
        <button
          onClick={onOpenNewTransaction}
          className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all active:scale-98"
        >
          <Plus className="w-4.5 h-4.5 stroke-[2.5]" />
          <span>Novo Lançamento</span>
        </button>
      </div>

      {/* Navigation Menu Links */}
      <div className="flex-1 px-3 space-y-1 overflow-y-auto custom-scrollbar">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block px-3 py-1">
          Menu Principal
        </span>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all group ${
                isActive
                  ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white font-semibold'
              }`}
            >
              <div
                className={`p-2 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:text-indigo-500 dark:group-hover:text-indigo-400'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs block truncate leading-tight">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="px-1.5 py-0.2 text-[10px] rounded-full font-bold bg-amber-500 text-white shrink-0">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[10px] truncate block ${
                    isActive ? 'text-indigo-100/90' : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {item.sublabel}
                </span>
              </div>
            </button>
          );
        })}

        {/* Manage Categories Action */}
        <button
          onClick={onOpenCategoryManager}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white font-semibold transition-all group mt-2"
        >
          <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:text-indigo-500 dark:group-hover:text-indigo-400">
            <Tag className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-xs block truncate leading-tight">Categorias</span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 truncate block">
              Organizar marcadores
            </span>
          </div>
        </button>
      </div>

      {/* Footer / User Profile & Extra controls */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
        {onOpenPwaModal && (
          <button
            onClick={onOpenPwaModal}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 text-xs font-bold transition-all"
          >
            <Smartphone className="w-4 h-4 shrink-0" />
            <span className="truncate">Instalar FlowFinance</span>
          </button>
        )}

        <div className="pt-1">
          {/* Theme Toggle */}
          <button
            onClick={onToggleDarkMode}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold transition-all"
            title={isDarkMode ? 'Modo Claro' : 'Modo Escuro'}
          >
            {isDarkMode ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span>Modo Claro</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-600" />
                <span>Modo Escuro</span>
              </>
            )}
          </button>
        </div>

        {/* User Card */}
        <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-[#121214] border border-slate-200 dark:border-slate-800/80 flex items-center justify-between gap-2">
          {user ? (
            <div className="flex items-center gap-2 min-w-0 flex-1">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Avatar'}
                  className="w-7 h-7 rounded-lg object-cover shrink-0"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                  {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {user.displayName || 'Usuário Google'}
                </p>
                <p className="text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-semibold truncate">
                  <CloudCheck className="w-3 h-3 shrink-0" />
                  <span>Conectado</span>
                </p>
              </div>
              <button
                onClick={onLogout}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors shrink-0"
                title="Sair da conta"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="w-full flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Modo Visitante
              </span>
              <button
                onClick={onSignInGoogle}
                className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold transition-all"
              >
                Entrar
              </button>
            </div>
          )}
        </div>
      </div>

      <MonthCalendarPickerModal
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        currentMonthKey={currentMonthKey}
        onMonthChange={onMonthChange}
        customDateRange={customDateRange}
        onSelectDateRange={onSelectDateRange}
      />
    </aside>
  );
};
