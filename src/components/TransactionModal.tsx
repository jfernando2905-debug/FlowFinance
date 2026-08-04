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
  Info
} from 'lucide-react';
import { Category, Transaction, TransactionType, PaymentStatus } from '../types';
import { formatCurrency, formatDateBR, generateInstallmentDates } from '../utils/formatters';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (transactionData: Partial<Transaction> & { totalInstallmentsCount?: number }) => void;
  categories: Category[];
  editingTransaction?: Transaction | null;
  onManageCategories?: () => void;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  categories,
  editingTransaction,
  onManageCategories,
}) => {
  const [type, setType] = useState<TransactionType>('expense');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));
  const [status, setStatus] = useState<PaymentStatus>('paid');
  const [isRecurring, setIsRecurring] = useState(false);
  const [isInstallment, setIsInstallment] = useState(false);
  const [installmentsCount, setInstallmentsCount] = useState(2);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Populate state when editing
  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setDescription(editingTransaction.description);
      setAmount(editingTransaction.amount.toString());
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
      setStatus(editingTransaction.status);
      setIsRecurring(editingTransaction.isRecurring || false);
      setIsInstallment(editingTransaction.isInstallment || false);
      setInstallmentsCount(editingTransaction.totalInstallments || 2);
      setNotes(editingTransaction.notes || '');
    } else {
      resetForm();
    }
  }, [editingTransaction, isOpen]);

  const resetForm = () => {
    setType('expense');
    setDescription('');
    setAmount('');
    setDate(new Date().toISOString().substring(0, 10));
    setStatus('paid');
    setIsRecurring(false);
    setIsInstallment(false);
    setInstallmentsCount(2);
    setNotes('');
    setErrorMsg('');
    if (categories.length > 0) {
      const defaultCat = categories.find((c) => c.type === 'expense' || c.type === 'both');
      setCategory(defaultCat ? defaultCat.id : categories[0].id);
    }
  };

  if (!isOpen) return null;

  // Filter available categories based on selected transaction type
  const filteredCategories = categories.filter(
    (c) => c.type === type || c.type === 'both'
  );

  const numAmount = parseFloat(amount) || 0;
  const installmentValue = isInstallment && installmentsCount > 0 ? numAmount / installmentsCount : numAmount;

  // Generate date preview for installments
  const previewDates = isInstallment && date ? generateInstallmentDates(date, installmentsCount) : [];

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

    onSave({
      description: description.trim(),
      amount: numAmount,
      type,
      category,
      date,
      status,
      isRecurring,
      isInstallment,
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
                setType('expense');
                const cat = categories.find((c) => c.type === 'expense' || c.type === 'both');
                if (cat) setCategory(cat.id);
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
                setType('income');
                const cat = categories.find((c) => c.type === 'income' || c.type === 'both');
                if (cat) setCategory(cat.id);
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

          {/* Category & Date */}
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
                Data do Lançamento / Vencimento
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>
          </div>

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
