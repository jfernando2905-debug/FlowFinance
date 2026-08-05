import React from 'react';
import { PieChart, List, Plus, Repeat, FileText, Tag, CreditCard } from 'lucide-react';
import { ActiveTab } from '../types';

interface BottomNavProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onOpenNewTransaction: () => void;
  onOpenCategoryManager: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabChange,
  onOpenNewTransaction,
  onOpenCategoryManager,
}) => {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#09090B]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 h-16 px-1 flex items-center justify-around shadow-2xl transition-colors">
      {/* 1. Dashboard */}
      <button
        onClick={() => onTabChange('dashboard')}
        className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
          activeTab === 'dashboard'
            ? 'text-indigo-600 dark:text-indigo-400 font-bold'
            : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
        }`}
      >
        <PieChart className={`w-5 h-5 ${activeTab === 'dashboard' ? 'scale-110 text-indigo-600 dark:text-indigo-400' : ''}`} />
        <span className="text-[10px] mt-0.5 tracking-tight truncate">Início</span>
      </button>

      {/* 2. Extrato / Lançamentos */}
      <button
        onClick={() => onTabChange('transactions')}
        className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
          activeTab === 'transactions'
            ? 'text-indigo-600 dark:text-indigo-400 font-bold'
            : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
        }`}
      >
        <List className={`w-5 h-5 ${activeTab === 'transactions' ? 'scale-110 text-indigo-600 dark:text-indigo-400' : ''}`} />
        <span className="text-[10px] mt-0.5 tracking-tight truncate">Extrato</span>
      </button>

      {/* 3. Central Plus Action Button */}
      <div className="relative flex items-center justify-center -top-4 px-0.5">
        <button
          onClick={onOpenNewTransaction}
          className="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-600 text-white flex items-center justify-center shadow-xl shadow-indigo-600/40 border-4 border-slate-50 dark:border-slate-950 active:scale-90 transition-all cursor-pointer"
          title="Novo Lançamento"
        >
          <Plus className="w-5 h-5 stroke-[3]" />
        </button>
      </div>

      {/* 4. Cartão de Crédito Faturas */}
      <button
        onClick={() => onTabChange('invoices')}
        className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
          activeTab === 'invoices'
            ? 'text-indigo-600 dark:text-indigo-400 font-bold'
            : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
        }`}
      >
        <CreditCard className={`w-5 h-5 ${activeTab === 'invoices' ? 'scale-110 text-indigo-600 dark:text-indigo-400' : ''}`} />
        <span className="text-[10px] mt-0.5 tracking-tight truncate">Cartão</span>
      </button>

      {/* 5. Relatórios */}
      <button
        onClick={() => onTabChange('reports')}
        className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
          activeTab === 'reports'
            ? 'text-indigo-600 dark:text-indigo-400 font-bold'
            : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
        }`}
      >
        <FileText className={`w-5 h-5 ${activeTab === 'reports' ? 'scale-110 text-indigo-600 dark:text-indigo-400' : ''}`} />
        <span className="text-[10px] mt-0.5 tracking-tight truncate">Relatórios</span>
      </button>
    </nav>
  );
};
