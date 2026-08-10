import React, { useState } from 'react';
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Wallet,
  Clock,
  CheckCircle2,
  AlertCircle,
  Repeat,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Target,
  Trophy,
  Sparkles,
  Edit3,
  CreditCard,
  Tag,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Filter
} from 'lucide-react';
import { Category, MonthSummary, Transaction, SavingsGoal } from '../types';
import {
  formatCurrency,
  formatDateBR,
  formatMonthYear,
  getRecentMonthKeys
} from '../utils/formatters';
import { isCreditCardCategory } from '../utils/creditCard';

interface DashboardProps {
  summary: MonthSummary;
  currentMonthKey: string;
  transactions: Transaction[];
  categories: Category[];
  allTransactions: Transaction[];
  savingsGoal: SavingsGoal;
  onOpenSavingsGoalModal: () => void;
  onOpenNewTransaction: () => void;
  onOpenNewGoalContribution?: () => void;
  onToggleStatus: (transactionId: string) => void;
  onViewAllTransactions: () => void;
  onNavigateToPending?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  summary,
  currentMonthKey,
  transactions,
  categories,
  allTransactions,
  savingsGoal,
  onOpenSavingsGoalModal,
  onOpenNewTransaction,
  onOpenNewGoalContribution,
  onToggleStatus,
  onViewAllTransactions,
  onNavigateToPending,
}) => {

  const [chartViewMode, setChartViewMode] = useState<'categories' | 'subcategories'>('categories');
  const [showCardBreakdown, setShowCardBreakdown] = useState<boolean>(true);
  const [showValues, setShowValues] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('flowfinance_show_values');
      return stored === null ? true : stored === 'true';
    }
    return true;
  });

  const toggleShowValues = () => {
    setShowValues((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem('flowfinance_show_values', String(next));
      }
      return next;
    });
  };

  const formatVal = (amount: number): string => {
    if (!showValues) return 'R$ •••••';
    return formatCurrency(amount);
  };

  const categoryMap = new Map<string, Category>();
  categories.forEach((cat) => categoryMap.set(cat.id, cat));

  // Calculate category breakdown for current month expenses
  const expenseTransactions = transactions.filter((t) => t.type === 'expense');
  const categoryTotals: Record<string, number> = {};

  expenseTransactions.forEach((t) => {
    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
  });

  const categoryChartData = Object.keys(categoryTotals).map((catId) => {
    const cat = categoryMap.get(catId);
    return {
      name: cat ? cat.name : 'Outros',
      value: categoryTotals[catId],
      color: cat ? cat.color : '#94a3b8',
    };
  }).sort((a, b) => b.value - a.value);

  // Credit Card specific subcategory/destination breakdown
  const cardTransactions = expenseTransactions.filter(
    (t) => isCreditCardCategory(t.category, categories) || Boolean(t.cardId)
  );

  const cardSubcategoryTotals: Record<string, { amount: number; count: number }> = {};
  let totalCardExpenses = 0;

  cardTransactions.forEach((t) => {
    const catObj = categoryMap.get(t.category);
    let label = t.subCategory?.trim();
    if (!label) {
      if (catObj && !isCreditCardCategory(catObj.id, categories)) {
        label = catObj.name;
      } else {
        label = t.description?.trim() || 'Cartão (Geral)';
      }
    }

    if (!cardSubcategoryTotals[label]) {
      cardSubcategoryTotals[label] = { amount: 0, count: 0 };
    }
    cardSubcategoryTotals[label].amount += t.amount;
    cardSubcategoryTotals[label].count += 1;
    totalCardExpenses += t.amount;
  });

  const cardSubcategoryList = Object.keys(cardSubcategoryTotals)
    .map((label) => ({
      name: label,
      value: cardSubcategoryTotals[label].amount,
      count: cardSubcategoryTotals[label].count,
      pctOfCard: totalCardExpenses > 0 ? (cardSubcategoryTotals[label].amount / totalCardExpenses) * 100 : 0,
    }))
    .sort((a, b) => b.value - a.value);

  // Detailed subcategory chart data across all expenses
  const detailedTotals: Record<string, number> = {};
  expenseTransactions.forEach((t) => {
    const isCard = isCreditCardCategory(t.category, categories) || Boolean(t.cardId);
    const catObj = categoryMap.get(t.category);

    let key = '';
    if (t.subCategory?.trim()) {
      key = t.subCategory.trim();
    } else if (isCard) {
      key = (catObj && !isCreditCardCategory(catObj.id, categories)) ? catObj.name : (t.description?.trim() || 'Cartão');
    } else {
      key = catObj ? catObj.name : 'Outros';
    }

    detailedTotals[key] = (detailedTotals[key] || 0) + t.amount;
  });

  const SUB_COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#06b6d4', '#ef4444', '#a855f7', '#64748b'];

  const detailedChartData = Object.keys(detailedTotals).map((key, idx) => ({
    name: key,
    value: detailedTotals[key],
    color: SUB_COLORS[idx % SUB_COLORS.length],
  })).sort((a, b) => b.value - a.value);

  const activeChartData = chartViewMode === 'subcategories' && detailedChartData.length > 0
    ? detailedChartData
    : categoryChartData;

  // Fallback colors if category color is missing
  const CHART_COLORS = ['#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#ef4444', '#06b6d4', '#10b981', '#64748b'];

  // Calculate 6-month trend data
  const recentMonthKeys = getRecentMonthKeys(6, currentMonthKey);
  const trendData = recentMonthKeys.map((mKey) => {
    const mTransactions = allTransactions.filter((t) => t.date.startsWith(mKey));
    const income = mTransactions
      .filter((t) => t.type === 'income')
      .reduce((acc, curr) => acc + curr.amount, 0);
    const expense = mTransactions
      .filter((t) => t.type === 'expense')
      .reduce((acc, curr) => acc + curr.amount, 0);

    const [y, m] = mKey.split('-');
    const monthsShort = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const monthName = monthsShort[parseInt(m, 10) - 1];

    return {
      monthKey: mKey,
      name: `${monthName}/${y.substring(2)}`,
      Receitas: income,
      Despesas: expense,
      Saldo: income - expense,
    };
  });

  // Calculate Expense Breakdown: Recurring vs Installment vs Variable
  const recurringTotal = expenseTransactions
    .filter((t) => t.isRecurring)
    .reduce((sum, t) => sum + t.amount, 0);

  const installmentTotal = expenseTransactions
    .filter((t) => t.isInstallment)
    .reduce((sum, t) => sum + t.amount, 0);

  const variableTotal = Math.max(0, summary.totalExpenses - recurringTotal - installmentTotal);

  // Pending bills in current month sorted by date
  const pendingTransactions = transactions
    .filter((t) => t.status === 'pending')
    .sort((a, b) => a.date.localeCompare(b.date));

  const savingRate = summary.totalIncome > 0
    ? Math.max(0, ((summary.totalIncome - summary.totalExpenses) / summary.totalIncome) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Dashboard Title & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#121214] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>Visão Geral das Finanças</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold border border-indigo-500/20">
              {formatMonthYear(currentMonthKey)}
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Acompanhe o saldo, receitas, despesas e metas do seu mês
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Hide/Show Values Toggle Button */}
          <button
            onClick={toggleShowValues}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-2 border border-slate-200 dark:border-slate-700 transition-all active:scale-95"
            title={showValues ? 'Ocultar valores no dashboard' : 'Exibir valores no dashboard'}
          >
            {showValues ? (
              <>
                <EyeOff className="w-4 h-4 text-slate-500" />
                <span>Ocultar Valores</span>
              </>
            ) : (
              <>
                <Eye className="w-4 h-4 text-indigo-500" />
                <span>Exibir Valores</span>
              </>
            )}
          </button>

          <button
            onClick={onOpenNewTransaction}
            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Lançamento</span>
          </button>
        </div>
      </div>

      {/* Top Welcome & KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Saldo Total Acumulado */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden transition-all hover:border-slate-300 dark:hover:border-slate-700">
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-indigo-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Saldo Acumulado (Total)
            </span>
            <div className={`p-2 rounded-xl ${(summary.accumulatedBalance ?? summary.netBalance) >= 0 ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'}`}>
              <Wallet className="w-5 h-5" />
            </div>
          </div>

          <div className="mt-3">
            <div className={`text-2xl font-bold tracking-tight ${(summary.accumulatedBalance ?? summary.netBalance) >= 0 ? 'text-slate-900 dark:text-white' : 'text-rose-600 dark:text-rose-400'}`}>
              {formatVal(summary.accumulatedBalance ?? summary.netBalance)}
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1.5 border-t border-slate-100 dark:border-slate-800/80">
              <span>Anterior: <strong className="text-slate-700 dark:text-slate-300">{formatVal(summary.previousBalance ?? 0)}</strong></span>
              <span>Mês: <strong className={summary.netBalance >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>{summary.netBalance >= 0 ? '+' : ''}{formatVal(summary.netBalance)}</strong></span>
            </div>
          </div>
        </div>

        {/* Card 2: Receitas Totais */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden transition-all hover:border-slate-300 dark:hover:border-slate-700">
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-emerald-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total de Receitas
            </span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>

          <div className="mt-3">
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tracking-tight">
              {formatVal(summary.totalIncome)}
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1.5 border-t border-slate-100 dark:border-slate-800/80">
              <span>Recebido: <strong className="text-slate-800 dark:text-slate-200">{formatVal(summary.paidIncome)}</strong></span>
              {summary.pendingIncome > 0 ? (
                <span className="text-amber-600 dark:text-amber-400 font-medium">Pendente: {formatVal(summary.pendingIncome)}</span>
              ) : (
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">100% Recebido</span>
              )}
            </div>
          </div>
        </div>

        {/* Card 3: Total de Despesas */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden transition-all hover:border-slate-300 dark:hover:border-slate-700">
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-rose-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total de Despesas
            </span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>

          <div className="mt-3">
            <div className="text-2xl font-bold text-rose-600 dark:text-rose-400 tracking-tight">
              {formatVal(summary.totalExpenses)}
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1.5 border-t border-slate-100 dark:border-slate-800/80">
              <span>Pago: <strong className="text-emerald-600 dark:text-emerald-400">{formatVal(summary.paidExpenses)}</strong></span>
              <span>A Pagar: <strong className="text-amber-600 dark:text-amber-400">{formatVal(summary.pendingExpenses)}</strong></span>
            </div>
          </div>
        </div>

        {/* Card 4: Gastos Recorrentes */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden transition-all hover:border-slate-300 dark:hover:border-slate-700">
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-purple-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Gastos Recorrentes
            </span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
              <Repeat className="w-5 h-5" />
            </div>
          </div>

          <div className="mt-3">
            <div className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {formatVal(recurringTotal)}
            </div>
            <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 pt-1.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
              <span>Compromissos Fixos</span>
              <span className="font-semibold text-purple-600 dark:text-purple-400">{expenseTransactions.length > 0 ? `${((recurringTotal / Math.max(1, summary.totalExpenses)) * 100).toFixed(0)}% das despesas` : '0%'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Financial Goal Section */}
      {(() => {
        const goalAmount = savingsGoal.targetAmount || 0;
        const goalTitle = savingsGoal.title || 'Reserva de Emergência';

        // Calculate explicit contributions across all transactions
        const allTx = allTransactions && allTransactions.length > 0 ? allTransactions : transactions;

        const goalContributions = allTx.filter((t) => {
          if (t.isGoalContribution) return true;
          const cat = categoryMap.get(t.category);
          const catName = cat ? cat.name.toLowerCase() : '';
          return (
            t.category === 'cat_reserva' ||
            catName.includes('reserva') ||
            catName.includes('invest') ||
            catName.includes('poupança') ||
            catName.includes('meta') ||
            catName.includes('aporte')
          );
        });

        const totalContributionsAmount = goalContributions.reduce((acc, t) => acc + t.amount, 0);

        // Strictly use total sum of explicit goal contribution transactions
        const currentSavings = totalContributionsAmount;

        const goalProgress = goalAmount > 0 ? (currentSavings / goalAmount) * 100 : 0;
        const clampedProgress = Math.min(100, Math.max(0, goalProgress));
        const isGoalReached = currentSavings >= goalAmount && goalAmount > 0;
        const goalRemaining = Math.max(0, goalAmount - currentSavings);

        return (
          <div className="p-6 rounded-2xl bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden space-y-4">
            <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-emerald-500" />
            {/* Background glow when goal is reached */}
            {isGoalReached && (
              <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-2xl ${isGoalReached ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30' : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20'}`}>
                  {isGoalReached ? <Trophy className="w-6 h-6 animate-bounce" /> : <Target className="w-6 h-6 text-indigo-500 dark:text-indigo-400" />}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-base text-slate-900 dark:text-white">
                      {goalTitle}
                    </h3>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
                      {formatMonthYear(currentMonthKey)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Acompanhamento do seu objetivo financeiro no mês
                  </p>
                </div>
              </div>

              {/* Action Buttons: Aporte Direct Launch + Edit Goal */}
              <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 flex-wrap">
                <button
                  onClick={() => {
                    if (onOpenNewGoalContribution) {
                      onOpenNewGoalContribution();
                    } else {
                      onOpenNewTransaction();
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-all active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Lançar Aporte</span>
                </button>

                <button
                  onClick={onOpenSavingsGoalModal}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95"
                >
                  <Edit3 className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
                  <span>Editar Meta</span>
                </button>
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800/80">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block uppercase tracking-wider">Meta Alvo</span>
                <span className="text-lg font-bold text-slate-900 dark:text-white mt-0.5 block">{formatVal(goalAmount)}</span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800/80">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block uppercase tracking-wider">Aportado / Economizado</span>
                <span className="text-lg font-bold mt-0.5 block text-emerald-600 dark:text-emerald-400">
                  {formatVal(currentSavings)}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800/80 flex flex-col justify-between">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block uppercase tracking-wider">Status da Meta</span>
                <div className="mt-1 flex items-center gap-1.5">
                  {isGoalReached ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-bold text-xs">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                      Meta Atingida! 🎉
                    </span>
                  ) : currentSavings > 0 ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30 font-bold text-xs">
                      {goalProgress.toFixed(0)}% Alcançado
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 font-medium text-xs">
                      Aguardando Aportes
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Progress Bar & Subtext */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
                <span>Progresso ({goalProgress.toFixed(1)}%)</span>
                <span>
                  {isGoalReached
                    ? `Ultrapassou em ${formatVal(currentSavings - goalAmount)}`
                    : `Faltam ${formatVal(goalRemaining)}`}
                </span>
              </div>

              <div className="w-full h-3.5 bg-slate-100 dark:bg-slate-900 rounded-full p-0.5 overflow-hidden border border-slate-200 dark:border-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    isGoalReached
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-sm shadow-emerald-500/50'
                      : currentSavings > 0
                      ? 'bg-gradient-to-r from-indigo-600 via-indigo-500 to-emerald-400'
                      : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                  style={{ width: `${clampedProgress}%` }}
                />
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 pt-0.5">
                {isGoalReached ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                    Excelente gestão! Você atingiu sua meta de economia planejada para este mês.
                  </span>
                ) : currentSavings > 0 ? (
                  <span>
                    Mantenha os aportes para economizar mais <strong className="text-slate-800 dark:text-slate-200">{formatVal(goalRemaining)}</strong> e atingir seu objetivo.
                  </span>
                ) : (
                  <span className="text-slate-500 dark:text-slate-400">
                    Nenhum aporte registrado para este mês. Clique em <strong>+ Lançar Aporte</strong> ou selecione a categoria <em>Reserva & Aporte Meta</em> para acumular nesta meta.
                  </span>
                )}
              </p>
            </div>
          </div>
        );
      })()}
      {/* Charts Section: 2 Columns Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Bar Chart - Evolução Mensal */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden space-y-4">
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-indigo-500" />
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Evolução Financeira (Últimos 6 Meses)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Comparativo histórico de Entradas e Saídas
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(v) => `R$${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`} />
                <Tooltip
                  formatter={(value: any) => [formatVal(Number(value)), '']}
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="Receitas" fill="#10b981" radius={[4, 4, 0, 0]} barSize={16} />
                <Bar dataKey="Despesas" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Column (5 cols): Donut Chart - Categoria & Subcategorias */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden space-y-4 flex flex-col justify-between">
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-rose-500" />
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-3">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>Despesas por Categoria</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {chartViewMode === 'subcategories' ? 'Detalhamento das subcategorias e destinos' : 'Distribuição das categorias do mês'}
              </p>
            </div>

            {/* View Mode Toggle Switch */}
            {expenseTransactions.length > 0 && (
              <div className="flex items-center bg-slate-100 dark:bg-slate-800/80 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] self-start sm:self-auto shrink-0">
                <button
                  type="button"
                  onClick={() => setChartViewMode('categories')}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-all flex items-center gap-1 ${
                    chartViewMode === 'categories'
                      ? 'bg-white dark:bg-[#1e1e22] text-indigo-600 dark:text-indigo-400 shadow-sm font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span>Geral</span>
                </button>
                <button
                  type="button"
                  onClick={() => setChartViewMode('subcategories')}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-all flex items-center gap-1 ${
                    chartViewMode === 'subcategories'
                      ? 'bg-indigo-600 text-white shadow-sm font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <CreditCard className="w-3 h-3 shrink-0" />
                  <span>Cartão & Destinos</span>
                </button>
              </div>
            )}
          </div>

          {activeChartData.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              Nenhuma despesa registrada neste mês.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 items-center gap-4">
                <div className="h-44 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <Pie
                        data={activeChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={72}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {activeChartData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={entry.color || CHART_COLORS[index % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val: any) => [formatVal(Number(val)), 'Valor']}
                        contentStyle={{
                          backgroundColor: '#1e293b',
                          borderColor: '#334155',
                          borderRadius: '12px',
                          color: '#fff',
                          fontSize: '12px',
                        }}
                      />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </div>

                {/* Category/Subcategory Breakdown List */}
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {activeChartData.slice(0, 6).map((item, idx) => {
                    const pct = summary.totalExpenses > 0 ? (item.value / summary.totalExpenses) * 100 : 0;
                    return (
                      <div key={idx} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 truncate pr-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: item.color || CHART_COLORS[idx % CHART_COLORS.length] }}
                          />
                          <span className="truncate text-slate-700 dark:text-slate-300 font-medium">
                            {item.name}
                          </span>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-bold text-slate-900 dark:text-white">
                            {formatVal(item.value)}
                          </span>
                          <span className="text-[10px] text-slate-500 ml-1.5">
                            ({pct.toFixed(0)}%)
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Credit Card Specific Subcategory Breakdown Box */}
              {cardSubcategoryList.length > 0 && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setShowCardBreakdown(!showCardBreakdown)}
                      className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 hover:text-indigo-600 transition-colors"
                    >
                      <CreditCard className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span>Destino dos Gastos no Cartão ({formatVal(totalCardExpenses)})</span>
                      {showCardBreakdown ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
                    </button>
                    {chartViewMode !== 'subcategories' && (
                      <button
                        type="button"
                        onClick={() => setChartViewMode('subcategories')}
                        className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        Ver no gráfico
                      </button>
                    )}
                  </div>

                  {showCardBreakdown && (
                    <div className="space-y-2 bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs">
                      {cardSubcategoryList.map((item, idx) => (
                        <div key={idx} className="space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-medium text-slate-700 dark:text-slate-300 truncate pr-2">
                              {item.name}
                              <span className="text-[10px] text-slate-400 font-normal ml-1">({item.count}x)</span>
                            </span>
                            <span className="font-bold text-slate-900 dark:text-white shrink-0">
                              {formatCurrency(item.value)}
                              <span className="text-[10px] text-slate-500 font-normal ml-1">({item.pctOfCard.toFixed(0)}%)</span>
                            </span>
                          </div>
                          <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-indigo-500 h-1.5 rounded-full transition-all duration-300"
                              style={{ width: `${Math.min(100, item.pctOfCard)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Pending Bills & Expense Composition */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pending Bills List (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden space-y-4">
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-amber-500" />
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                Contas e Lançamentos Pendentes ({pendingTransactions.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Itens a vencer ou receber no mês selecionado
              </p>
            </div>

            <button
              onClick={onNavigateToPending || onViewAllTransactions}
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              <span>Gerenciar Pendências</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {pendingTransactions.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 dark:bg-slate-900/60 rounded-xl space-y-1 border border-slate-200 dark:border-slate-800/80">
              <CheckCircle2 className="w-6 h-6 text-emerald-500 dark:text-emerald-400 mx-auto" />
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Nenhum lançamento pendente
              </p>
              <p className="text-[11px] text-slate-500">
                Todas as contas deste mês já foram quitadas!
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {pendingTransactions.slice(0, 6).map((item) => {
                const cat = categoryMap.get(item.category);
                return (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0 font-bold"
                        style={{ backgroundColor: cat ? cat.color : '#6366f1' }}
                      >
                        {item.description.substring(0, 1).toUpperCase()}
                      </div>

                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <span>{item.description}</span>
                          {item.isInstallment && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 font-semibold border border-indigo-500/20">
                              {item.currentInstallment}/{item.totalInstallments}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
                          <span>{cat ? cat.name : 'Geral'}</span>
                          <span>•</span>
                          <span>Vence {formatDateBR(item.date)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`font-bold ${item.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                        {formatVal(item.amount)}
                      </span>

                      <button
                        onClick={() => onToggleStatus(item.id)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-semibold text-[11px] hover:bg-emerald-600 hover:text-white transition-all"
                      >
                        Pagar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Expense Composition (5 cols) */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden space-y-4">
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-sky-500" />
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Perfil dos Gastos do Mês
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Recorrentes vs Parcelados vs Variáveis
            </p>
          </div>

          <div className="space-y-4 pt-2">
            {/* Recorrentes */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Repeat className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
                  Fixos & Recorrentes
                </span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {formatVal(recurringTotal)}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-500 rounded-full"
                  style={{
                    width: `${summary.totalExpenses > 0 ? (recurringTotal / summary.totalExpenses) * 100 : 0}%`
                  }}
                />
              </div>
            </div>

            {/* Parcelados */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-purple-500 dark:text-purple-400" />
                  Compras Parceladas
                </span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {formatVal(installmentTotal)}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-purple-500 rounded-full"
                  style={{
                    width: `${summary.totalExpenses > 0 ? (installmentTotal / summary.totalExpenses) * 100 : 0}%`
                  }}
                />
              </div>
            </div>

            {/* Variáveis */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                  Variáveis / Avulsos
                </span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {formatVal(variableTotal)}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full"
                  style={{
                    width: `${summary.totalExpenses > 0 ? (variableTotal / summary.totalExpenses) * 100 : 0}%`
                  }}
                />
              </div>
            </div>
          </div>

          <div className="p-3.5 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-xs text-indigo-700 dark:text-indigo-300 space-y-1">
            <span className="font-bold block text-indigo-600 dark:text-indigo-400">💡 Dica Financeira</span>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              Manter compromissos fixos abaixo de 50% da sua receita garante margem para imprevistos e investimentos.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
