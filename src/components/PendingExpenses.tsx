import React, { useState, useMemo } from 'react';
import {
  Clock,
  CreditCard as CreditCardIcon,
  CheckCircle2,
  AlertTriangle,
  Edit3,
  Trash2,
  Search,
  Zap,
  Droplet,
  Wifi,
  Home,
  ShoppingBag,
  Layers,
  Calendar,
  Filter,
  DollarSign,
  Plus,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ShieldAlert,
  ArrowUpRight
} from 'lucide-react';
import {
  Transaction,
  Category,
  CreditCard as CreditCardType,
  DateRange
} from '../types';
import {
  formatCurrency,
  formatDateBR,
  getDaysRemaining,
  formatMonthYear
} from '../utils/formatters';
import { isCreditCardCategory, isTransactionOverdue } from '../utils/creditCard';

interface PendingExpensesProps {
  transactions: Transaction[];
  allTransactions: Transaction[];
  categories: Category[];
  creditCards: CreditCardType[];
  onOpenNewTransaction: () => void;
  onEditTransaction: (transaction: Transaction) => void;
  onDeleteTransaction: (transaction: Transaction) => void;
  onToggleStatus: (id: string) => void;
  onPayWholeInvoice?: (transactionIds: string[], invoiceMonthKey: string, cardId?: string) => void;
  customDateRange?: DateRange | null;
  currentMonthKey: string;
  showValues?: boolean;
}

export const PendingExpenses: React.FC<PendingExpensesProps> = ({
  transactions,
  allTransactions,
  categories,
  creditCards = [],
  onOpenNewTransaction,
  onEditTransaction,
  onDeleteTransaction,
  onToggleStatus,
  onPayWholeInvoice,
  customDateRange,
  currentMonthKey,
  showValues = true,
}) => {
  const formatVal = (amount: number) => formatCurrency(amount, showValues);
  const [activeFilterTab, setActiveFilterTab] = useState<'all' | 'other_bills' | 'card' | 'overdue'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedCards, setCollapsedCards] = useState<Record<string, boolean>>({});

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach((cat) => map.set(cat.id, cat));
    return map;
  }, [categories]);

  const creditCardMap = useMemo(() => {
    const map = new Map<string, CreditCardType>();
    creditCards.forEach((card) => map.set(card.id, card));
    return map;
  }, [creditCards]);

  // All pending expense transactions in current scope or overall
  const pendingExpenses = useMemo(() => {
    return allTransactions.filter((t) => t.type === 'expense' && t.status === 'pending');
  }, [allTransactions]);

  // Separate Credit Card pending items vs Other category pending bills (Água, Luz, Internet, etc.)
  const cardPendingItems = useMemo(() => {
    return pendingExpenses.filter(
      (t) => isCreditCardCategory(t.category, categories) || Boolean(t.cardId)
    );
  }, [pendingExpenses, categories]);

  const otherBillsPendingItems = useMemo(() => {
    return pendingExpenses.filter(
      (t) => !isCreditCardCategory(t.category, categories) && !t.cardId
    );
  }, [pendingExpenses, categories]);

  // Overdue pending bills (accurately respecting credit card invoice open/close status)
  const overduePendingItems = useMemo(() => {
    return pendingExpenses.filter((t) => isTransactionOverdue(t, categories, creditCards));
  }, [pendingExpenses, categories, creditCards]);

  // KPI Calculations
  const totalCardPendingAmount = cardPendingItems.reduce((acc, t) => acc + t.amount, 0);
  const totalOtherBillsPendingAmount = otherBillsPendingItems.reduce((acc, t) => acc + t.amount, 0);
  const totalOverallPendingAmount = totalCardPendingAmount + totalOtherBillsPendingAmount;
  const totalOverdueAmount = overduePendingItems.reduce((acc, t) => acc + t.amount, 0);

  // Filtered List based on search and active filter tab
  const filteredOtherBills = useMemo(() => {
    let list = otherBillsPendingItems;

    if (activeFilterTab === 'overdue') {
      list = list.filter((t) => isTransactionOverdue(t, categories, creditCards));
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (t) =>
          t.description.toLowerCase().includes(q) ||
          (t.subCategory && t.subCategory.toLowerCase().includes(q)) ||
          (categoryMap.get(t.category)?.name.toLowerCase().includes(q) ?? false) ||
          t.amount.toString().includes(q)
      );
    }

    // Sort by due date ascending (earliest due first)
    return list.sort((a, b) => a.date.localeCompare(b.date));
  }, [otherBillsPendingItems, activeFilterTab, searchQuery, categoryMap]);

  // Grouped Credit Card pending items by Card ID
  const groupedCardInvoices = useMemo(() => {
    const groups: Record<string, { card?: CreditCardType; items: Transaction[]; total: number }> = {};

    cardPendingItems.forEach((item) => {
      const cardId = item.cardId || 'uncategorized_card';
      if (!groups[cardId]) {
        groups[cardId] = {
          card: cardId !== 'uncategorized_card' ? creditCardMap.get(cardId) : undefined,
          items: [],
          total: 0
        };
      }
      groups[cardId].items.push(item);
      groups[cardId].total += item.amount;
    });

    // Apply search if needed
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      Object.keys(groups).forEach((key) => {
        groups[key].items = groups[key].items.filter(
          (t) =>
            t.description.toLowerCase().includes(q) ||
            (t.subCategory && t.subCategory.toLowerCase().includes(q)) ||
            t.amount.toString().includes(q)
        );
        groups[key].total = groups[key].items.reduce((s, i) => s + i.amount, 0);
      });
    }

    return groups;
  }, [cardPendingItems, creditCardMap, searchQuery]);

  const toggleCollapseCard = (cardId: string) => {
    setCollapsedCards((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
  };

  // Utility to select custom icon for common bills like Água, Luz, Net
  const renderCategoryBillIcon = (catName: string, subCat?: string) => {
    const name = (catName + ' ' + (subCat || '')).toLowerCase();
    if (name.includes('luz') || name.includes('energia') || name.includes('eletro')) {
      return <Zap className="w-4 h-4 text-amber-500" />;
    }
    if (name.includes('água') || name.includes('saneamento') || name.includes('compesa') || name.includes('sabesp')) {
      return <Droplet className="w-4 h-4 text-cyan-500" />;
    }
    if (name.includes('internet') || name.includes('net') || name.includes('wifi') || name.includes('telef')) {
      return <Wifi className="w-4 h-4 text-indigo-500" />;
    }
    if (name.includes('moradia') || name.includes('aluguel') || name.includes('condomínio')) {
      return <Home className="w-4 h-4 text-emerald-500" />;
    }
    return <ShoppingBag className="w-4 h-4 text-purple-500" />;
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#121214] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
                Contas a Pagar & Pendências
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Acompanhe o que falta pagar, separado por Cartão de Crédito e Contas de Consumo (Água, Luz, Net)
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={onOpenNewTransaction}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/20 active:scale-95 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nova Conta Pendente</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Outras Contas / Utilidades (Água, Luz, Internet) */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-amber-500" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Contas Fixas & Consumo
            </span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              {formatVal(totalOtherBillsPendingAmount)}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Água, luz, internet, aluguel ({otherBillsPendingItems.length} conta{otherBillsPendingItems.length !== 1 ? 's' : ''})
            </p>
          </div>
        </div>

        {/* KPI 2: Cartão de Crédito */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-purple-500" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Cartão de Crédito
            </span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
              <CreditCardIcon className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              {formatVal(totalCardPendingAmount)}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Faturas e compras abertas ({cardPendingItems.length} item{cardPendingItems.length !== 1 ? 's' : ''})
            </p>
          </div>
        </div>

        {/* KPI 3: Total Geral Pendente */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-indigo-500" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Geral Pendente
            </span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold text-indigo-600 dark:text-indigo-400 tracking-tight">
              {formatVal(totalOverallPendingAmount)}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Soma de todas as obrigações a vencer
            </p>
          </div>
        </div>

        {/* KPI 4: Atrasadas / Críticas */}
        <div className={`p-4 rounded-2xl border shadow-sm relative overflow-hidden transition-all ${
          overduePendingItems.length > 0
            ? 'bg-rose-500/5 dark:bg-rose-500/10 border-rose-500/30'
            : 'bg-white dark:bg-[#121214] border-slate-200 dark:border-slate-800'
        }`}>
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-rose-500" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
              Contas Atrasadas
            </span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold text-rose-600 dark:text-rose-400 tracking-tight">
              {formatVal(totalOverdueAmount)}
            </div>
            <p className="text-[11px] text-rose-600/80 dark:text-rose-300 font-medium mt-1">
              {overduePendingItems.length > 0
                ? `${overduePendingItems.length} conta(s) precisando de pagamento imediato!`
                : 'Nenhuma conta em atraso!'}
            </p>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white dark:bg-[#121214] p-3 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-1.5 p-0.5 max-w-full overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          <button
            onClick={() => setActiveFilterTab('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeFilterTab === 'all'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span>Todas as Pendências</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20">
              {pendingExpenses.length}
            </span>
          </button>

          <button
            onClick={() => setActiveFilterTab('other_bills')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeFilterTab === 'other_bills'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Contas Fixas & Consumo</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-200 dark:bg-slate-700">
              {otherBillsPendingItems.length}
            </span>
          </button>

          <button
            onClick={() => setActiveFilterTab('card')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeFilterTab === 'card'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <CreditCardIcon className="w-3.5 h-3.5" />
            <span>Cartões de Crédito</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-200 dark:bg-slate-700">
              {cardPendingItems.length}
            </span>
          </button>

          <button
            onClick={() => setActiveFilterTab('overdue')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeFilterTab === 'overdue'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
                : 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Somente Atrasados</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-500/20 text-rose-600 dark:text-rose-300">
              {overduePendingItems.length}
            </span>
          </button>
        </div>

        {/* Search input */}
        <div className="relative min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar conta pendente..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-slate-100 dark:bg-[#121214] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          />
        </div>
      </div>

      {/* Main Content Sections */}

      {/* SECTION 1: Contas Fixas & Outras Categorias (Água, Luz, Internet, etc.) */}
      {(activeFilterTab === 'all' || activeFilterTab === 'other_bills' || activeFilterTab === 'overdue') && (
        <div className="bg-white dark:bg-[#121214] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Contas Fixas & Serviços de Consumo</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold">
                    {filteredOtherBills.length}
                  </span>
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Boletos, concessionárias (água, energia, internet), aluguel e fornecedores
                </p>
              </div>
            </div>
          </div>

          {filteredOtherBills.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 dark:bg-slate-900/50 rounded-xl space-y-2 border border-slate-200/80 dark:border-slate-800/80">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Nenhuma conta fixa ou de consumo pendente nesta visualização!
              </p>
              <p className="text-[11px] text-slate-500">
                Todas as utilidades e despesas fixas para este período já estão em dia.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredOtherBills.map((item) => {
                const cat = categoryMap.get(item.category);
                const daysLeft = getDaysRemaining(item.date);
                const isOverdue = daysLeft < 0;
                const isDueToday = daysLeft === 0;

                return (
                  <div
                    key={item.id}
                    className={`p-3.5 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isOverdue
                        ? 'bg-rose-500/5 dark:bg-rose-500/10 border-rose-500/30'
                        : isDueToday
                        ? 'bg-amber-500/5 dark:bg-amber-500/10 border-amber-500/30'
                        : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    {/* Left info */}
                    <div className="flex items-start sm:items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 font-bold shadow-sm"
                        style={{ backgroundColor: cat ? cat.color : '#6366f1' }}
                      >
                        {renderCategoryBillIcon(cat?.name || '', item.subCategory)}
                      </div>

                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-xs text-slate-900 dark:text-white">
                            {item.description}
                          </span>

                          {item.subCategory && (
                            <span className="text-[10px] px-2 py-0.5 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 font-semibold border border-indigo-500/20">
                              {item.subCategory}
                            </span>
                          )}

                          {item.isInstallment && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-500/10 text-purple-600 dark:text-purple-300 font-semibold border border-purple-500/20">
                              Parc. {item.currentInstallment}/{item.totalInstallments}
                            </span>
                          )}

                          {item.isRecurring && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-600 dark:text-amber-300 font-semibold border border-amber-500/20">
                              Recorrente
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <span>Categoria: <strong>{cat ? cat.name : 'Geral'}</strong></span>
                          <span>•</span>
                          <span>Vencimento: <strong>{formatDateBR(item.date)}</strong></span>
                        </div>
                      </div>
                    </div>

                    {/* Right side: Amount & Action buttons */}
                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-0 border-slate-200 dark:border-slate-800">
                      {/* Urgency Badge */}
                      <div className="text-right">
                        <div className="text-sm font-bold text-slate-900 dark:text-white">
                          {formatVal(item.amount)}
                        </div>
                        {isOverdue ? (
                          <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 flex items-center justify-end gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            Atrasado ({Math.abs(daysLeft)} dias)
                          </span>
                        ) : isDueToday ? (
                          <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                            Vence HOJE!
                          </span>
                        ) : (
                          <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                            Vence em {daysLeft} dias
                          </span>
                        )}
                      </div>

                      {/* Control Actions: Pagar, Editar, Excluir */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onToggleStatus(item.id)}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 shadow-sm transition-all active:scale-95"
                          title="Marcar como pago"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Pagar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onEditTransaction(item)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                          title="Editar lançamento"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteTransaction(item)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                          title="Excluir conta"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: Cartões de Crédito (Faturas e Lançamentos em Aberto) */}
      {(activeFilterTab === 'all' || activeFilterTab === 'card' || activeFilterTab === 'overdue') && (
        <div className="bg-white dark:bg-[#121214] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                <CreditCardIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Cartões de Crédito (Faturas em Aberto)</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold">
                    {cardPendingItems.length}
                  </span>
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Lançamentos e faturas de cartão de crédito aguardando quitação
                </p>
              </div>
            </div>
          </div>

          {Object.keys(groupedCardInvoices).length === 0 || cardPendingItems.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 dark:bg-slate-900/50 rounded-xl space-y-2 border border-slate-200/80 dark:border-slate-800/80">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Nenhum lançamento de cartão de crédito pendente!
              </p>
              <p className="text-[11px] text-slate-500">
                Todas as faturas de cartão já foram quitadas.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.keys(groupedCardInvoices).map((cardId) => {
                const group = groupedCardInvoices[cardId];
                if (group.items.length === 0) return null;

                const cardObj = group.card;
                const isCollapsed = collapsedCards[cardId];
                const cardName = cardObj ? `${cardObj.bank} • ${cardObj.name}` : 'Cartão de Crédito Geral';
                const cardColor = cardObj?.color || '#8b5cf6';

                const transactionIds = group.items.map((i) => i.id);

                return (
                  <div
                    key={cardId}
                    className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-slate-50/50 dark:bg-slate-900/30 transition-all"
                  >
                    {/* Invoice Card Header */}
                    <div
                      className="p-4 bg-white dark:bg-[#121214] flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 cursor-pointer"
                      onClick={() => toggleCollapseCard(cardId)}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-md"
                          style={{ backgroundColor: cardColor }}
                        >
                          <CreditCardIcon className="w-5 h-5" />
                        </div>

                        <div>
                          <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                            <span>{cardName}</span>
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                              ({group.items.length} item{group.items.length !== 1 ? 's' : ''})
                            </span>
                          </div>
                          {cardObj && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              Dia de fechamento: {cardObj.closingDay} • Dia de vencimento: {cardObj.dueDay || 'Início do mês'}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <div className="text-right">
                          <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 block">
                            Total em Aberto
                          </span>
                          <span className="text-base font-extrabold text-purple-600 dark:text-purple-400">
                            {formatVal(group.total)}
                          </span>
                        </div>

                        {onPayWholeInvoice && (
                          <button
                            type="button"
                            onClick={() => onPayWholeInvoice(transactionIds, currentMonthKey, cardObj?.id)}
                            className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-sm transition-all active:scale-95 flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Quitar Fatura</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => toggleCollapseCard(cardId)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          {isCollapsed ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>

                    {/* Card Itemized List */}
                    {!isCollapsed && (
                      <div className="p-3 space-y-2">
                        {group.items.map((item) => {
                          const isOverdue = isTransactionOverdue(item, categories, creditCards);
                          const cardObj = creditCardMap.get(item.cardId || '');
                          const details = item.creditCardInfo;
                          const todayISO = new Date().toISOString().substring(0, 10);
                          const isInvoiceClosed = details ? details.closingDate <= todayISO : true;

                          return (
                            <div
                              key={item.id}
                              className="p-3 rounded-xl bg-white dark:bg-[#121214] border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3 text-xs hover:border-purple-300 dark:hover:border-purple-800 transition-all"
                            >
                              <div className="flex items-center gap-2.5">
                                <div className={`w-2 h-2 rounded-full shrink-0 ${isOverdue ? 'bg-rose-500 animate-pulse' : 'bg-purple-500'}`} />
                                <div>
                                  <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5 flex-wrap">
                                    <span>{item.description}</span>
                                    {item.isInstallment && (
                                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-500/10 text-purple-600 dark:text-purple-300 font-semibold border border-purple-500/20">
                                        Parc. {item.currentInstallment}/{item.totalInstallments}
                                      </span>
                                    )}
                                    {!isInvoiceClosed && (
                                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-semibold border border-indigo-500/20">
                                        Fatura Aberta
                                      </span>
                                    )}
                                    {isInvoiceClosed && isOverdue && (
                                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400 font-semibold border border-rose-500/20 flex items-center gap-1">
                                        <AlertTriangle className="w-3 h-3" />
                                        Fatura Vencida
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap">
                                    {item.subCategory && <span>{item.subCategory} • </span>}
                                    <span>Compra: {formatDateBR(item.date)}</span>
                                    {details && (
                                      <span>
                                        • Venc. Fatura: {formatDateBR(details.dueDate)}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-3 shrink-0">
                                <span className="font-bold text-slate-900 dark:text-white">
                                  {formatVal(item.amount)}
                                </span>

                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => onToggleStatus(item.id)}
                                    className="px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-600 hover:text-white text-[11px] font-bold transition-all"
                                    title="Marcar este item como pago"
                                  >
                                    Pagar
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => onEditTransaction(item)}
                                    className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                    title="Editar lançamento"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => onDeleteTransaction(item)}
                                    className="p-1 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                                    title="Excluir lançamento"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
