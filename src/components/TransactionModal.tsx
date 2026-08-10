import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Calendar,
  DollarSign,
  Tag,
  CheckCircle2,
  Clock,
  Repeat,
  Layers,
  Info,
  Target,
  CreditCard as CardIcon,
  AlertTriangle
} from 'lucide-react';
import { Category, Transaction, TransactionType, PaymentStatus, CreditCard } from '../types';
import { formatCurrency, formatDateBR, generateInstallmentDates, formatMonthYear } from '../utils/formatters';
import { isCreditCardCategory, calculateCreditCardInvoiceDetails, calculateCardLimits } from '../utils/creditCard';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (transactionData: Partial<Transaction> & { totalInstallmentsCount?: number }) => void;
  categories: Category[];
  creditCards?: CreditCard[];
  allTransactions?: Transaction[];
  editingTransaction?: Transaction | null;
  onManageCategories?: () => void;
  initialIsGoalContribution?: boolean;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  categories,
  creditCards = [],
  allTransactions = [],
  editingTransaction,
  onManageCategories,
  initialIsGoalContribution = false,
}) => {
  const [type, setType] = useState<TransactionType>('expense');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [cardId, setCardId] = useState<string>('');
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));
  const [status, setStatus] = useState<PaymentStatus>('paid');
  const [isRecurring, setIsRecurring] = useState(false);
  const [isGoalContribution, setIsGoalContribution] = useState(false);
  const [isInstallment, setIsInstallment] = useState(false);
  const [installmentsCount, setInstallmentsCount] = useState(2);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [ignoreLimitWarning, setIgnoreLimitWarning] = useState(false);

  // Populate state when editing or opening
  useEffect(() => {
    if (!isOpen) return;

    if (editingTransaction) {
      setType(editingTransaction.type);

      const isInst = Boolean(editingTransaction.isInstallment) || Boolean(editingTransaction.totalInstallments && editingTransaction.totalInstallments > 1);
      const cleanDesc = isInst
        ? editingTransaction.description.replace(/\s*\(Parc\.\s*\d+[\/\sde]+\d+\)/i, '').trim()
        : editingTransaction.description;
      setDescription(cleanDesc);

      if (isInst) {
        const totalAmt = editingTransaction.originalTotalAmount || (editingTransaction.amount * (editingTransaction.totalInstallments || 1));
        setAmount(totalAmt.toString());
      } else {
        setAmount(editingTransaction.amount.toString());
      }

      // Normalize category ID if category is stored as name or ID
      const catObj = categories.find(
        (c) => c.id === editingTransaction.category || c.name === editingTransaction.category
      );
      setCategory(catObj ? catObj.id : editingTransaction.category);
      setSubCategory(editingTransaction.subCategory || '');

      setCardId(editingTransaction.cardId || '');
      setDate(editingTransaction.date);
      setStatus(editingTransaction.status);
      setIsRecurring(editingTransaction.isRecurring || false);
      setIsGoalContribution(editingTransaction.isGoalContribution || false);
      setIsInstallment(isInst);
      setInstallmentsCount(editingTransaction.totalInstallments || 2);
      setNotes(editingTransaction.notes || '');
    } else {
      resetForm();
    }
  }, [isOpen, editingTransaction?.id]);

  const resetForm = () => {
    setType('expense');
    setDescription(initialIsGoalContribution ? 'Aporte para Meta / Reserva' : '');
    setAmount('');
    setDate(new Date().toISOString().substring(0, 10));
    setStatus('paid');
    setIsRecurring(false);
    setIsGoalContribution(initialIsGoalContribution);
    setIsInstallment(false);
    setInstallmentsCount(2);
    setNotes('');
    setErrorMsg('');
    setIgnoreLimitWarning(false);
    setCategory('');
    setSubCategory('');
    setCardId('');

    if (categories.length > 0) {
      if (initialIsGoalContribution) {
        const reservaCat = categories.find((c) => c.id === 'cat_reserva' || c.name.toLowerCase().includes('reserva') || c.name.toLowerCase().includes('meta'));
        if (reservaCat) {
          setCategory(reservaCat.id);
          return;
        }
      }
      const defaultCat = categories.find((c) => c.type === 'expense' || c.type === 'both');
      setCategory(defaultCat ? defaultCat.id : categories[0].id);
    }
  };

  if (!isOpen) return null;

  // Filter available categories based on selected transaction type
  const filteredCategories = categories.filter(
    (c) => c.type === type || c.type === 'both'
  );

  // Ensure current category is present in options if it exists in master categories
  const currentCategoryObj = categories.find((c) => c.id === category || c.name === category);
  if (currentCategoryObj && !filteredCategories.some((c) => c.id === currentCategoryObj.id)) {
    filteredCategories.push(currentCategoryObj);
  }

  const numAmount = parseFloat(amount) || 0;
  const installmentValue = isInstallment && installmentsCount > 0 ? numAmount / installmentsCount : numAmount;

  // Generate date preview for installments
  const previewDates = isInstallment && date ? generateInstallmentDates(date, installmentsCount) : [];

  // Check if current selection is Credit Card category or cardId selected
  const isCardCat = isCreditCardCategory(category, categories);
  const isCardCategory = type === 'expense' && (isCardCat || Boolean(cardId));
  const activeCard = creditCards.find((c) => c.id === cardId) || (isCardCat ? creditCards[0] : undefined);

  const cardInvoiceDetails = isCardCategory ? calculateCreditCardInvoiceDetails(
    date,
    activeCard?.closingDay || 26,
    activeCard?.dueDay || 0,
    activeCard?.id
  ) : null;

  // Limit check logic for Credit Card purchases
  const cardLimitInfo = activeCard ? calculateCardLimits(activeCard, allTransactions, categories, creditCards.length) : null;

  // Calculate if this new expense will exceed card limit
  const isExceedingLimit = isCardCategory && cardLimitInfo && (numAmount > cardLimitInfo.availableLimit);
  const excessAmount = isExceedingLimit && cardLimitInfo ? numAmount - cardLimitInfo.availableLimit : 0;

  // Check if credit card invoice period is already closed
  const todayISO = new Date().toISOString().substring(0, 10);
  const isClosedInvoicePeriod = Boolean(isCardCategory && cardInvoiceDetails && cardInvoiceDetails.closingDate <= todayISO);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!description.trim()) {
      setErrorMsg('Por favor, informe uma descrição.');
      return;
    }

    if (!amount || numAmount <= 0) {
      setErrorMsg('Por favor, informe um valor maior que zero.');
      return;
    }

    if (!category) {
      setErrorMsg('Por favor, selecione uma categoria.');
      return;
    }

    // Normalize category ID
    const catObj = categories.find((c) => c.id === category || c.name === category);
    const finalCategory = catObj ? catObj.id : category;

    // Check if category selected is a reserve category
    const catIsReserve = catObj && (
      catObj.id === 'cat_reserva' ||
      catObj.name.toLowerCase().includes('reserva') ||
      catObj.name.toLowerCase().includes('meta')
    );

    const resolvedCardId = isCardCategory ? (cardId || activeCard?.id) : undefined;

    // Force status to 'paid' if credit card invoice period is already closed
    let resolvedStatus = status;
    if (isClosedInvoicePeriod) {
      resolvedStatus = 'paid';
    }

    onSave({
      description: description.trim(),
      amount: numAmount,
      type,
      category: finalCategory,
      subCategory: subCategory.trim() || undefined,
      cardId: resolvedCardId,
      date,
      status: resolvedStatus,
      isRecurring,
      isGoalContribution: isGoalContribution || Boolean(catIsReserve),
      isInstallment,
      creditCardInfo: isCardCategory ? (cardInvoiceDetails || undefined) : undefined,
      notes: notes.trim(),
      totalInstallmentsCount: isInstallment ? installmentsCount : 1,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm transition-all overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#121214] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 my-8 overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {editingTransaction ? 'Editar Lançamento' : 'Novo Lançamento'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          {/* Type Toggle: Receita vs Despesa */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                if (type !== 'expense') {
                  setType('expense');
                  const catObj = categories.find((c) => c.id === category || c.name === category);
                  if (!catObj || (catObj.type !== 'expense' && catObj.type !== 'both')) {
                    const defaultCat = categories.find((c) => c.type === 'expense' || c.type === 'both');
                    if (defaultCat) setCategory(defaultCat.id);
                  }
                }
              }}
              className={`py-2 rounded-lg font-semibold transition-all ${
                type === 'expense'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Despesa (Saída)
            </button>
            <button
              type="button"
              onClick={() => {
                if (type !== 'income') {
                  setType('income');
                  const catObj = categories.find((c) => c.id === category || c.name === category);
                  if (!catObj || (catObj.type !== 'income' && catObj.type !== 'both')) {
                    const defaultCat = categories.find((c) => c.type === 'income' || c.type === 'both');
                    if (defaultCat) setCategory(defaultCat.id);
                  }
                }
              }}
              className={`py-2 rounded-lg font-semibold transition-all ${
                type === 'income'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Receita (Entrada)
            </button>
          </div>

          {/* Description & Value */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Descrição
              </label>
              <input
                type="text"
                placeholder="Ex: Supermercado, Salário, Internet"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Valor Total (R$)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400 dark:text-slate-500">
                  R$
                </span>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>
            </div>
          </div>

          {/* Category, Date & Payment Method */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Categoria
                </label>
                {onManageCategories && (
                  <button
                    type="button"
                    onClick={onManageCategories}
                    className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                  >
                    + Gerenciar
                  </button>
                )}
              </div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              >
                {filteredCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Data do Lançamento / Compra
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>
          </div>

          {/* Optional Credit Card Link for Expenses */}
          {type === 'expense' && creditCards.length > 0 && (
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Forma de Pagamento / Cartão</span>
                {cardLimitInfo && isCardCategory && (
                  <span className="text-[11px] font-normal text-indigo-600 dark:text-indigo-400">
                    Limite Disp: <strong className={cardLimitInfo.availableLimit > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>{formatCurrency(cardLimitInfo.availableLimit)}</strong>
                  </span>
                )}
              </label>
              <select
                value={cardId}
                onChange={(e) => setCardId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              >
                {!isCardCat && (
                  <option value="">Conta Corrente / Pix / Dinheiro (Sem Cartão)</option>
                )}
                {creditCards.map((c) => (
                  <option key={c.id} value={c.id}>
                    Cartão: {c.name} ({c.bank}) - Limite: {formatCurrency(c.totalLimit)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Subcategory / Specific Destination for Expenses */}
          {type === 'expense' && (
            <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-slate-700 dark:text-slate-300 text-xs flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span>Subcategoria / Destino da Compra</span>
                </label>
                <span className="text-[10px] text-slate-400 font-normal">
                  {isCardCategory ? 'Onde usou o Cartão?' : 'Opcional'}
                </span>
              </div>
              <input
                type="text"
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                placeholder="Ex: Anúncios / Google Ads, iFood, Supermercado, Uber..."
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
              
              {/* Quick suggestion chips */}
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                <span className="text-[10px] text-slate-400 font-medium mr-1">Atalhos:</span>
                {[
                  'Anúncios / Ads',
                  'Supermercado',
                  'iFood / Delivery',
                  'Restaurante',
                  'Combustível',
                  'Uber / Táxi',
                  'Streaming',
                  'Farmácia',
                  'Vestuário'
                ].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setSubCategory(chip)}
                    className={`px-2 py-0.5 rounded-lg text-[10px] transition-all ${
                      subCategory === chip
                        ? 'bg-indigo-600 text-white font-bold shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Automatic Credit Card Invoice & Limit Box */}
          {isCardCategory && (
            <div className="p-3 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl border border-indigo-200 dark:border-indigo-500/20 space-y-3">
              {/* Limit Exceeded Warning Alert Box */}
              {isExceedingLimit && cardLimitInfo && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 space-y-2 animate-in fade-in duration-200">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-bold text-xs text-amber-900 dark:text-amber-200">
                        Aviso: Esta compra excede o limite disponível!
                      </p>
                      <p className="text-[11px] leading-relaxed">
                        O valor de <strong>{formatCurrency(numAmount)}</strong> ultrapassa o limite disponível de <strong>{formatCurrency(cardLimitInfo.availableLimit)}</strong> do cartão <strong>{activeCard?.name}</strong> em <strong>{formatCurrency(excessAmount)}</strong>.
                      </p>
                      <p className="text-[10px] text-amber-700 dark:text-amber-400 font-medium italic pt-0.5">
                        Você pode continuar o lançamento normalmente ou cancelar/ajustar o valor.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Invoice Competence & Dates */}
              {cardInvoiceDetails && (
                <div className="space-y-1.5 pt-1 border-t border-indigo-200/60 dark:border-indigo-500/20">
                  <div className="flex items-center justify-between text-indigo-700 dark:text-indigo-300 font-bold text-[11px]">
                    <div className="flex items-center gap-1.5">
                      <CardIcon className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>Fatura Atribuída</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-200 font-semibold">
                      Fecha dia {activeCard?.closingDay || 26}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[11px] pt-1">
                    <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-indigo-100 dark:border-slate-800">
                      <span className="text-slate-500 dark:text-slate-400 block text-[10px]">Competência:</span>
                      <span className="font-bold text-slate-900 dark:text-white capitalize">
                        {formatMonthYear(cardInvoiceDetails.invoiceMonthKey)}
                      </span>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-indigo-100 dark:border-slate-800">
                      <span className="text-slate-500 dark:text-slate-400 block text-[10px]">Fechamento:</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {formatDateBR(cardInvoiceDetails.closingDate)}
                      </span>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-indigo-100 dark:border-slate-800">
                      <span className="text-slate-500 dark:text-slate-400 block text-[10px]">Vencimento:</span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">
                        {formatDateBR(cardInvoiceDetails.dueDate)}
                      </span>
                    </div>
                  </div>

                  {isClosedInvoicePeriod && (
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[11px] font-medium mt-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>
                        Fatura fechada em {formatDateBR(cardInvoiceDetails.closingDate)}: Marcado como <strong>PAGO</strong>.
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Payment Status Switch */}
          <div className="space-y-1">
            <label className="font-semibold text-slate-700 dark:text-slate-300">
              Status do Pagamento
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setStatus('paid')}
                className={`py-2 px-3 rounded-xl border flex items-center justify-center gap-2 font-semibold transition-all ${
                  status === 'paid'
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                    : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{type === 'income' ? 'Recebido' : 'Pago'}</span>
              </button>

              <button
                type="button"
                onClick={() => setStatus('pending')}
                className={`py-2 px-3 rounded-xl border flex items-center justify-center gap-2 font-semibold transition-all ${
                  status === 'pending'
                    ? 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400'
                    : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Pendente / A Vencer</span>
              </button>
            </div>
          </div>

          {/* Special Options: Recurring vs Installment */}
          {!editingTransaction && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isRecurring}
                      onChange={(e) => {
                        setIsRecurring(e.target.checked);
                        if (e.target.checked) setIsInstallment(false);
                      }}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 accent-indigo-600"
                    />
                    <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200 font-semibold">
                      <Repeat className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span>Lançamento Recorrente (Mensal)</span>
                    </div>
                  </label>
                </div>

                {isRecurring && (
                  <div className="p-3 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl border border-indigo-200 dark:border-indigo-500/20 space-y-2 animate-in fade-in duration-200">
                    <div className="flex items-center gap-1.5 text-indigo-700 dark:text-indigo-300 font-bold text-[11px]">
                      <Calendar className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>Data de Vencimento do Gasto Recorrente</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                      Selecione a data de vencimento mensal para adicionar à aba de <strong>Gastos Recorrentes</strong>:
                    </p>
                    <div className="pt-1">
                      <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        required
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-500/30 text-slate-900 dark:text-white font-bold text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isGoalContribution}
                    onChange={(e) => setIsGoalContribution(e.target.checked)}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 accent-emerald-600"
                  />
                  <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200 font-semibold">
                    <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Destinar à Meta de Economia (Reserva)</span>
                  </div>
                </label>
              </div>

              {type === 'expense' && (
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isInstallment}
                      onChange={(e) => {
                        setIsInstallment(e.target.checked);
                        if (e.target.checked) setIsRecurring(false);
                      }}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 accent-indigo-600"
                    />
                    <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200 font-semibold">
                      <Layers className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                      <span>Compra Parcelada</span>
                    </div>
                  </label>
                </div>
              )}

              {/* Installment Controls & Preview */}
              {isInstallment && (
                <div className="p-3 bg-purple-500/10 rounded-xl border border-purple-500/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-purple-700 dark:text-purple-200">
                      Número de Parcelas
                    </span>
                    <span className="font-bold text-purple-700 dark:text-purple-300">
                      {installmentsCount}x de {formatCurrency(installmentValue)}
                    </span>
                  </div>

                  <input
                    type="range"
                    min={2}
                    max={24}
                    value={installmentsCount}
                    onChange={(e) => setInstallmentsCount(parseInt(e.target.value, 10))}
                    className="w-full accent-purple-500 cursor-pointer"
                  />

                  {/* Installment Dates Preview Box */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center gap-1 text-[11px] text-purple-700 dark:text-purple-300 font-semibold">
                      <Info className="w-3.5 h-3.5" />
                      <span>Cronograma gerado para os meses subsequentes:</span>
                    </div>
                    <div className="max-h-28 overflow-y-auto space-y-1 pr-1">
                      {previewDates.map((pDate, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-1.5 bg-slate-100 dark:bg-slate-900 rounded-lg border border-purple-500/20 text-[11px]"
                        >
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            Parcela {idx + 1}/{installmentsCount} ({formatDateBR(pDate)})
                          </span>
                          <span className="font-bold text-purple-600 dark:text-purple-400">
                            {formatCurrency(installmentValue)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Notes */}
          <div className="space-y-1 pt-1">
            <label className="font-semibold text-slate-700 dark:text-slate-300">
              Observações (Opcional)
            </label>
            <textarea
              rows={2}
              placeholder="Anotações adicionais..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-md shadow-indigo-600/20 active:scale-95 transition-all"
            >
              {editingTransaction ? 'Salvar Alterações' : 'Salvar Lançamento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
