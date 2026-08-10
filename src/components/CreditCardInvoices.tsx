import React, { useState } from 'react';
import {
  CreditCard as CardIcon,
  Calendar,
  CheckCircle2,
  Clock,
  ChevronDown,
  ChevronUp,
  Plus,
  AlertCircle,
  DollarSign,
  Search,
  Filter,
  CheckCheck,
  ArrowRight,
  Settings,
  Edit3,
  CreditCard,
  ShieldCheck,
  TrendingDown,
  Layers,
  Trash2
} from 'lucide-react';
import { Transaction, Category, CreditCard as CreditCardType } from '../types';
import {
  formatCurrency,
  formatDateBR,
  formatMonthYear,
  getCurrentMonthKey
} from '../utils/formatters';
import {
  groupTransactionsByInvoice,
  calculateCardLimits,
  CreditCardInvoiceGroup
} from '../utils/creditCard';

interface CreditCardInvoicesProps {
  transactions: Transaction[];
  categories: Category[];
  creditCards: CreditCardType[];
  onOpenNewTransaction: () => void;
  onEditTransaction: (transaction: Transaction) => void;
  onDeleteTransaction: (transaction: Transaction) => void;
  onToggleStatus: (id: string) => void;
  onPayWholeInvoice?: (transactionIds: string[], invoiceMonthKey: string, cardId?: string) => void;
  onOpenCardModal: (card?: CreditCardType) => void;
  showValues?: boolean;
}

export const CreditCardInvoices: React.FC<CreditCardInvoicesProps> = ({
  transactions,
  categories,
  creditCards = [],
  onOpenNewTransaction,
  onEditTransaction,
  onDeleteTransaction,
  onToggleStatus,
  onPayWholeInvoice,
  onOpenCardModal,
  showValues = true,
}) => {
  const formatVal = (amount: number) => formatCurrency(amount, showValues);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonthFilter, setSelectedMonthFilter] = useState<string>('all');
  const [selectedCardFilter, setSelectedCardFilter] = useState<string>('all');
  const [expandedInvoices, setExpandedInvoices] = useState<Record<string, boolean>>({});
  const [isSubsequentExpanded, setIsSubsequentExpanded] = useState(false);

  // Group credit card transactions by invoice month key & cardId
  const invoiceGroups = groupTransactionsByInvoice(transactions, categories, creditCards);

  const toggleExpand = (invoiceKey: string) => {
    setExpandedInvoices((prev) => ({
      ...prev,
      [invoiceKey]: !prev[invoiceKey],
    }));
  };

  const currentMonthKey = getCurrentMonthKey();

  // Filter groups
  const filteredGroups = invoiceGroups.filter((group) => {
    if (selectedMonthFilter !== 'all' && group.invoiceMonthKey !== selectedMonthFilter) {
      return false;
    }
    if (selectedCardFilter !== 'all' && group.cardId !== selectedCardFilter) {
      return false;
    }
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      group.cardName.toLowerCase().includes(q) ||
      group.transactions.some(
        (t) =>
          t.description.toLowerCase().includes(q) ||
          formatCurrency(t.amount).toLowerCase().includes(q)
      )
    );
  });

  // Separate current & past groups vs future / subsequent groups
  const isFilteredBySpecificMonth = selectedMonthFilter !== 'all' || searchQuery.trim().length > 0;

  const currentAndPastGroups = filteredGroups
    .filter((g) => g.invoiceMonthKey <= currentMonthKey)
    .sort((a, b) => b.invoiceMonthKey.localeCompare(a.invoiceMonthKey));

  const futureGroups = filteredGroups
    .filter((g) => g.invoiceMonthKey > currentMonthKey)
    .sort((a, b) => a.invoiceMonthKey.localeCompare(b.invoiceMonthKey));

  const totalFuturePending = futureGroups.reduce((acc, g) => acc + g.pendingAmount, 0);

  // Category map
  const categoryMap = new Map<string, Category>();
  categories.forEach((cat) => categoryMap.set(cat.id, cat));

  // Overall credit limits calculation across all cards
  const cardLimitSummaries = creditCards.map((card) =>
    calculateCardLimits(card, transactions, categories, creditCards.length)
  );

  const totalLimitAllCards = cardLimitSummaries.reduce((acc, c) => acc + c.totalLimit, 0);
  const usedLimitAllCards = cardLimitSummaries.reduce((acc, c) => acc + c.usedLimit, 0);
  const availableLimitAllCards = Math.max(0, totalLimitAllCards - usedLimitAllCards);

  const renderInvoiceGroupCard = (group: CreditCardInvoiceGroup) => {
    const isExpanded = expandedInvoices[group.invoiceKey] !== false; // default expanded
    const isFullyPaid = group.pendingAmount === 0 && group.totalAmount > 0;
    const isCurrentMonthInvoice = group.invoiceMonthKey === currentMonthKey;
    const isFutureInvoice = group.invoiceMonthKey > currentMonthKey;

    return (
      <div
        key={group.invoiceKey}
        className={`bg-white dark:bg-[#121214] rounded-2xl border transition-all overflow-hidden ${
          isCurrentMonthInvoice
            ? 'border-indigo-500/50 shadow-md ring-1 ring-indigo-500/20'
            : isFutureInvoice
            ? 'border-purple-200 dark:border-purple-500/20 shadow-sm'
            : 'border-slate-200 dark:border-slate-800 shadow-sm'
        }`}
      >
        {/* Invoice Group Header Banner */}
        <div
          onClick={() => toggleExpand(group.invoiceKey)}
          className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors select-none"
        >
          <div className="flex items-start md:items-center gap-3">
            <div className={`p-3 rounded-2xl border shrink-0 ${
              isFullyPaid
                ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20'
                : isFutureInvoice
                ? 'bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-500/20'
                : 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/20'
            }`}>
              <CardIcon className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-extrabold text-xs px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                  {group.cardName}
                </span>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white capitalize">
                  Fatura de {formatMonthYear(group.invoiceMonthKey)}
                </h3>
                {isCurrentMonthInvoice && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-600 text-white">
                    Fatura Atual
                  </span>
                )}
                {isFutureInvoice && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Fatura Futura
                  </span>
                )}
                {isFullyPaid ? (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    PAGA INTEGRALMENTE
                  </span>
                ) : group.isClosed ? (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300">
                    Fatura Fechada
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300">
                    Em Aberto
                  </span>
                )}
              </div>

              {/* Dates & Payment Details */}
              <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Fechamento: <strong className="text-slate-700 dark:text-slate-200">{formatDateBR(group.closingDate)}</strong>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-indigo-500" />
                  Vencimento: <strong className="text-indigo-600 dark:text-indigo-400">{formatDateBR(group.dueDate)}</strong>
                </span>

                {/* Paid Info Badge */}
                {isFullyPaid && group.paidDate && (
                  <>
                    <span>•</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Paga em {formatDateBR(group.paidDate)} (Debitado do Saldo)
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right Stats & Expand Button */}
          <div className="flex items-center justify-between md:justify-end gap-6 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800">
            <div className="text-left md:text-right space-y-0.5">
              <span className="text-[11px] font-semibold text-slate-400 block">
                Total da Fatura
              </span>
              <span className="text-lg font-black text-slate-900 dark:text-white">
                {formatVal(group.totalAmount)}
              </span>
              <div className="flex items-center gap-2 text-[11px] font-medium">
                <span className="text-emerald-600 dark:text-emerald-400">
                  Pago: {formatVal(group.paidAmount)}
                </span>
                {group.pendingAmount > 0 && (
                  <span className="text-rose-600 dark:text-rose-400 font-bold">
                    | Pendente: {formatVal(group.pendingAmount)}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Expanded Transactions List inside Invoice */}
        {isExpanded && (
          <div className="border-t border-slate-200 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-900/40 space-y-3">
            {/* Invoice Action Header */}
            <div className="flex items-center justify-between text-xs font-semibold px-2 py-1 flex-wrap gap-2">
              <span className="text-slate-500 dark:text-slate-400">
                {group.transactions.length} compra(s) nesta fatura
              </span>

              {group.pendingAmount > 0 && onPayWholeInvoice ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const pendingIds = group.transactions
                      .filter((t) => t.status === 'pending')
                      .map((t) => t.id);
                    onPayWholeInvoice(pendingIds, group.invoiceMonthKey, group.cardId);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all active:scale-95 cursor-pointer"
                >
                  <CheckCheck className="w-4 h-4" />
                  <span>Marcar Fatura como Paga ({formatVal(group.pendingAmount)})</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-500/20">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Fatura Paga e Debitada do Saldo</span>
                </div>
              )}
            </div>

            {/* Table / List of items */}
            <div className="space-y-2">
              {group.transactions.map((item) => {
                const cat = categoryMap.get(item.category);
                const isPaid = item.status === 'paid';

                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 hover:border-indigo-500/30 transition-all gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        onClick={() => onToggleStatus(item.id)}
                        className={`p-2 rounded-xl transition-all shrink-0 ${
                          isPaid
                            ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-100'
                        }`}
                        title={isPaid ? 'Marcar como pendente' : 'Marcar como pago'}
                      >
                        {isPaid ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                      </button>

                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-xs text-slate-900 dark:text-white truncate">
                            {item.description}
                          </span>
                          {item.isInstallment && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300">
                              Parcela {item.currentInstallment}/{item.totalInstallments}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <span>Compra: {formatDateBR(item.date)}</span>
                          <span>•</span>
                          <span>{cat?.name || 'Cartão de Crédito'}</span>
                          {item.paidAt && (
                            <>
                              <span>•</span>
                              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Pago em {formatDateBR(item.paidAt.substring(0, 10))}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-black text-sm text-slate-900 dark:text-white">
                        {formatVal(item.amount)}
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditTransaction(item)}
                          className="px-2 py-1 rounded-lg text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Editar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteTransaction(item)}
                          className="px-2 py-1 rounded-lg text-xs font-semibold text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors flex items-center gap-1"
                          title="Excluir lançamento"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Excluir</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Cards Limit Overview Bar */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Gerenciamento de Cartões e Limites</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Acompanhe o limite disponível, utilizado e faturas mensais de cada cartão
            </p>
          </div>

          <button
            onClick={() => onOpenCardModal()}
            className="px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20 text-xs font-bold hover:bg-indigo-100 dark:hover:bg-indigo-500/20 flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Cadastrar Cartão</span>
          </button>
        </div>

        {/* Credit Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {creditCards.map((card) => {
            const limitInfo = calculateCardLimits(card, transactions, categories, creditCards.length);
            const usagePercent = limitInfo.totalLimit > 0
              ? Math.min(100, Math.round((limitInfo.usedLimit / limitInfo.totalLimit) * 100))
              : 0;

            return (
              <div
                key={card.id}
                className="p-5 rounded-2xl bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden space-y-4 hover:border-indigo-500/40 transition-all"
              >
                {/* Colored Top Accent Bar */}
                <div
                  className="absolute top-0 left-0 right-0 h-1.5"
                  style={{ backgroundColor: card.color || '#6366f1' }}
                />

                <div className="flex items-start justify-between gap-2 pt-1">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {card.bank} • {card.brand}
                    </span>
                    <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                      {card.name}
                    </h4>
                  </div>

                  <button
                    onClick={() => onOpenCardModal(card)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="Editar cartão e limite"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>

                {/* Limits Grid */}
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80">
                    <span className="text-[10px] font-medium text-slate-400 block">Limite Total</span>
                    <span className="font-extrabold text-slate-900 dark:text-white">
                      {formatVal(limitInfo.totalLimit)}
                    </span>
                  </div>

                  <div className="p-2 rounded-xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20">
                    <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400 block">Utilizado</span>
                    <span className="font-extrabold text-amber-600 dark:text-amber-400">
                      {formatVal(limitInfo.usedLimit)}
                    </span>
                  </div>

                  <div className="p-2 rounded-xl bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20">
                    <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 block">Disponível</span>
                    <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                      {formatVal(limitInfo.availableLimit)}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <span>Uso do Limite</span>
                    <span className={usagePercent > 85 ? 'text-rose-600 font-bold' : ''}>
                      {usagePercent}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        usagePercent > 90
                          ? 'bg-rose-500'
                          : usagePercent > 70
                          ? 'bg-amber-500'
                          : 'bg-indigo-600'
                      }`}
                      style={{ width: `${usagePercent}%` }}
                    />
                  </div>
                </div>

                {/* Dates footer */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>Fechamento: <strong>dia {card.closingDay}</strong></span>
                  <span>Vencimento: <strong>{card.dueDay === 0 ? '1º dia útil' : `dia ${card.dueDay}`}</strong></span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Control Bar: Search & Action Button */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 bg-white dark:bg-[#121214] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar compras ou cartão..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          <select
            value={selectedCardFilter}
            onChange={(e) => setSelectedCardFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none cursor-pointer"
          >
            <option value="all">Todos os Cartões</option>
            {creditCards.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={selectedMonthFilter}
            onChange={(e) => setSelectedMonthFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none cursor-pointer"
          >
            <option value="all">Todas as Faturas</option>
            {Array.from(new Set(invoiceGroups.map((g) => g.invoiceMonthKey))).map((mKey) => (
              <option key={mKey} value={mKey}>
                {formatMonthYear(mKey)}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={onOpenNewTransaction}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Nova Compra no Cartão</span>
        </button>
      </div>

      {/* Invoices List */}
      {filteredGroups.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-[#121214] rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto border border-indigo-200 dark:border-indigo-500/20">
            <CardIcon className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            Nenhuma fatura de cartão encontrada
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Lançamentos de compras com cartão serão agrupados automaticamente por fatura.
          </p>
          <button
            onClick={onOpenNewTransaction}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Cadastrar primeira compra</span>
          </button>
        </div>
      ) : isFilteredBySpecificMonth ? (
        /* If specific month or search is active, render matching groups directly */
        <div className="space-y-4">
          {filteredGroups.map((group) => renderInvoiceGroupCard(group))}
        </div>
      ) : (
        /* Default View: Current & Past Invoices upfront + Grouped Future/Subsequent Invoices */
        <div className="space-y-6">
          {/* Current & Past Invoices */}
          {currentAndPastGroups.length > 0 ? (
            <div className="space-y-4">
              {currentAndPastGroups.map((group) => renderInvoiceGroupCard(group))}
            </div>
          ) : (
            <div className="p-6 text-center bg-white dark:bg-[#121214] rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Nenhuma compra registrada para a fatura do mês atual.
              </p>
            </div>
          )}

          {/* Grouped Subsequent / Future Invoices Section */}
          {futureGroups.length > 0 && (
            <div className="rounded-2xl bg-gradient-to-br from-purple-500/5 via-indigo-500/5 to-slate-500/5 dark:from-purple-500/10 dark:via-indigo-500/10 dark:to-slate-900 border border-purple-200/60 dark:border-purple-500/20 p-4 space-y-4 shadow-sm">
              <div
                onClick={() => setIsSubsequentExpanded(!isSubsequentExpanded)}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer select-none p-2.5 rounded-xl hover:bg-purple-500/10 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30 shrink-0">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                        Faturas Subsequentes ({futureGroups.length} {futureGroups.length === 1 ? 'mês futuro' : 'meses futuros'})
                      </h4>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300">
                        {futureGroups.length} {futureGroups.length === 1 ? 'fatura agendada' : 'faturas agendadas'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Compromissos e parcelamentos para os meses seguintes
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-purple-100 dark:border-purple-500/20">
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 block">
                      Total Futuro A Vencer
                    </span>
                    <span className="text-sm font-black text-purple-700 dark:text-purple-300">
                      {formatVal(totalFuturePending)}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 text-xs font-bold text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30 shadow-sm flex items-center gap-1.5 hover:bg-purple-50 dark:hover:bg-slate-700 transition-all"
                  >
                    <span>{isSubsequentExpanded ? 'Ocultar Faturas' : 'Ver Faturas Futuras'}</span>
                    {isSubsequentExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Expanded Subsequent Invoices */}
              {isSubsequentExpanded && (
                <div className="space-y-4 pt-3 border-t border-purple-200/50 dark:border-purple-500/20 animate-in fade-in duration-200">
                  {futureGroups.map((group) => renderInvoiceGroupCard(group))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

