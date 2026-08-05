import React, { useState, useEffect } from 'react';
import { X, CreditCard as CardIcon, Trash2, Check, AlertCircle } from 'lucide-react';
import { CreditCard } from '../types';
import { formatCurrency } from '../utils/formatters';

interface CreditCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  card: CreditCard | null;
  onSaveCard: (cardData: Omit<CreditCard, 'id' | 'createdAt'> & { id?: string }) => void;
  onDeleteCard?: (cardId: string) => void;
}

const BANK_OPTIONS = [
  'Nubank',
  'Banco Inter',
  'Itaú',
  'Bradesco',
  'Santander',
  'C6 Bank',
  'BTG Pactual',
  'XP Investimentos',
  'Banco do Brasil',
  'Caixa Econômica',
  'Outro'
];

const COLOR_PRESETS = [
  { name: 'Roxo (Nubank)', value: '#820ad1' },
  { name: 'Laranja (Inter/Itaú)', value: '#ff6200' },
  { name: 'Preto (Black/VIP)', value: '#1e293b' },
  { name: 'Azul (Bradesco/BTG)', value: '#2563eb' },
  { name: 'Vermelho (Santander)', value: '#dc2626' },
  { name: 'Verde (C6/Verde)', value: '#059669' },
  { name: 'Dourado (Gold/XP)', value: '#d97706' },
  { name: 'Rosa/Magenta', value: '#e11d48' },
];

export const CreditCardModal: React.FC<CreditCardModalProps> = ({
  isOpen,
  onClose,
  card,
  onSaveCard,
  onDeleteCard
}) => {
  const [name, setName] = useState('');
  const [bank, setBank] = useState('Nubank');
  const [customBank, setCustomBank] = useState('');
  const [brand, setBrand] = useState<'mastercard' | 'visa' | 'elo' | 'amex' | 'hipercard' | 'other'>('mastercard');
  const [color, setColor] = useState('#820ad1');
  const [totalLimit, setTotalLimit] = useState<string>('5000');
  const [closingDay, setClosingDay] = useState<number>(26);
  const [dueDay, setDueDay] = useState<number>(0); // 0 = 1º dia útil
  const [paymentAccount, setPaymentAccount] = useState('Conta Corrente');

  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (card) {
      setName(card.name);
      if (BANK_OPTIONS.includes(card.bank)) {
        setBank(card.bank);
        setCustomBank('');
      } else {
        setBank('Outro');
        setCustomBank(card.bank);
      }
      setBrand(card.brand || 'mastercard');
      setColor(card.color || '#820ad1');
      setTotalLimit(String(card.totalLimit || 5000));
      setClosingDay(card.closingDay || 26);
      setDueDay(card.dueDay ?? 0);
      setPaymentAccount(card.paymentAccount || 'Conta Corrente');
    } else {
      setName('Novo Cartão');
      setBank('Nubank');
      setCustomBank('');
      setBrand('mastercard');
      setColor('#820ad1');
      setTotalLimit('5000');
      setClosingDay(26);
      setDueDay(0);
      setPaymentAccount('Conta Corrente');
    }
    setConfirmDelete(false);
  }, [card, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const limitNum = parseFloat(totalLimit.replace(/[^\d.,]/g, '').replace(',', '.')) || 0;
    const finalBank = bank === 'Outro' ? (customBank.trim() || 'Outro') : bank;

    onSaveCard({
      id: card ? card.id : undefined,
      name: name.trim() || `Cartão ${finalBank}`,
      bank: finalBank,
      brand,
      color,
      totalLimit: limitNum,
      closingDay: Math.min(Math.max(closingDay, 1), 28),
      dueDay,
      paymentAccount,
    });
    onClose();
  };

  const handleDelete = () => {
    if (!card || !onDeleteCard) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    onDeleteCard(card.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between" style={{ borderLeftColor: color, borderLeftWidth: '6px' }}>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
              <CardIcon className="w-5 h-5" style={{ color }} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                {card ? 'Editar Cartão de Crédito' : 'Cadastrar Novo Cartão'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Configure limite, dia de fechamento e banco emissor
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* Card Preview Card */}
          <div
            className="p-5 rounded-2xl text-white shadow-md relative overflow-hidden transition-all"
            style={{
              background: `linear-gradient(135deg, ${color} 0%, #000000 160%)`,
            }}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs uppercase tracking-widest text-white/70 font-semibold">{bank === 'Outro' ? customBank || 'Banco' : bank}</p>
                <h4 className="text-xl font-bold mt-1 drop-shadow-sm">{name || 'Nome do Cartão'}</h4>
              </div>
              <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 bg-white/20 rounded-full backdrop-blur-md">
                {brand}
              </span>
            </div>

            <div className="mt-6 flex justify-between items-end">
              <div>
                <p className="text-[10px] uppercase text-white/70 tracking-wider">Limite Total</p>
                <p className="text-lg font-extrabold tracking-tight">
                  {formatCurrency(parseFloat(totalLimit.replace(/[^\d.,]/g, '').replace(',', '.')) || 0)}
                </p>
              </div>
              <div className="text-right text-[11px] text-white/80 font-medium">
                <p>Fecha dia: <strong>{closingDay}</strong></p>
                <p>Vence: <strong>{dueDay === 0 ? '1º dia útil' : `Dia ${dueDay}`}</strong></p>
              </div>
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Nome do Cartão */}
            <div className="col-span-1 sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Nome de Identificação
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Cartão Nubank Roxo, Inter Black..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18181b] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Banco Emissor */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Banco Emissor
              </label>
              <select
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18181b] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {BANK_OPTIONS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            {/* If Custom Bank */}
            {bank === 'Outro' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Nome do Banco
                </label>
                <input
                  type="text"
                  required
                  value={customBank}
                  onChange={(e) => setCustomBank(e.target.value)}
                  placeholder="Nome do banco"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18181b] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            )}

            {/* Bandeira */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Bandeira
              </label>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18181b] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="mastercard">Mastercard</option>
                <option value="visa">Visa</option>
                <option value="elo">Elo</option>
                <option value="amex">American Express</option>
                <option value="hipercard">Hipercard</option>
                <option value="other">Outra</option>
              </select>
            </div>

            {/* Limite Total */}
            <div className="col-span-1 sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Limite Total (R$)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={totalLimit}
                onChange={(e) => setTotalLimit(e.target.value)}
                placeholder="5000.00"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18181b] text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Dia de Fechamento */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Dia do Fechamento
              </label>
              <select
                value={closingDay}
                onChange={(e) => setClosingDay(parseInt(e.target.value, 10))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18181b] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {Array.from({ length: 28 }, (_, i) => i + 1).map((day) => (
                  <option key={day} value={day}>Dia {day}</option>
                ))}
              </select>
            </div>

            {/* Dia de Vencimento */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Dia do Vencimento
              </label>
              <select
                value={dueDay}
                onChange={(e) => setDueDay(parseInt(e.target.value, 10))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18181b] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value={0}>1º Dia Útil (Automático)</option>
                {Array.from({ length: 28 }, (_, i) => i + 1).map((day) => (
                  <option key={day} value={day}>Dia {day}</option>
                ))}
              </select>
            </div>

            {/* Conta para Débito da Fatura */}
            <div className="col-span-1 sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Conta para Pagamento da Fatura
              </label>
              <input
                type="text"
                value={paymentAccount}
                onChange={(e) => setPaymentAccount(e.target.value)}
                placeholder="Ex: Conta Corrente, Carteira, Nubank..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#18181b] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Tema de Cor do Cartão */}
            <div className="col-span-1 sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Cor Visual do Cartão
              </label>
              <div className="flex flex-wrap gap-2">
                {COLOR_PRESETS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setColor(p.value)}
                    className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                      color === p.value ? 'ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-900 scale-105' : 'hover:scale-100 opacity-90'
                    }`}
                    style={{ backgroundColor: p.value }}
                    title={p.name}
                  >
                    {color === p.value && <Check className="w-4 h-4 text-white" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            {card && onDeleteCard ? (
              <button
                type="button"
                onClick={handleDelete}
                className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
                  confirmDelete
                    ? 'bg-rose-600 text-white hover:bg-rose-700'
                    : 'text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30'
                }`}
              >
                <Trash2 className="w-4 h-4" />
                <span>{confirmDelete ? 'Confirmar Exclusão?' : 'Excluir Cartão'}</span>
              </button>
            ) : <div />}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-semibold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-500/20 transition-all active:scale-95"
              >
                {card ? 'Salvar Alterações' : 'Cadastrar Cartão'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
