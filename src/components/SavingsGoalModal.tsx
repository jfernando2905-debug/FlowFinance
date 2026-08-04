import React, { useState, useEffect } from 'react';
import { Target, X, Check, DollarSign, Tag } from 'lucide-react';
import { SavingsGoal } from '../types';
import { formatCurrency, formatMonthYear } from '../utils/formatters';

interface SavingsGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentMonthKey: string;
  currentGoal: SavingsGoal;
  onSaveGoal: (
    monthKey: string,
    goalData: { title: string; targetAmount: number },
    applyToAll: boolean
  ) => void;
}

export const SavingsGoalModal: React.FC<SavingsGoalModalProps> = ({
  isOpen,
  onClose,
  currentMonthKey,
  currentGoal,
  onSaveGoal,
}) => {
  const [titleInput, setTitleInput] = useState<string>('');
  const [amountInput, setAmountInput] = useState<string>('');
  const [applyToAll, setApplyToAll] = useState<boolean>(true);

  useEffect(() => {
    if (isOpen) {
      setTitleInput(currentGoal?.title || 'Meta de Economia Mensal');
      setAmountInput(currentGoal?.targetAmount ? currentGoal.targetAmount.toString() : '2000');
    }
  }, [isOpen, currentGoal]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(amountInput.replace(',', '.'));
    if (isNaN(parsed) || parsed < 0) {
      return;
    }
    const finalTitle = titleInput.trim() || 'Meta de Economia Mensal';
    onSaveGoal(currentMonthKey, { title: finalTitle, targetAmount: parsed }, applyToAll);
    onClose();
  };

  const presetValues = [1000, 1500, 2000, 3000, 5000];
  const titleSuggestions = [
    'Meta de Economia Mensal',
    'Reserva de Emergência',
    'Fundo para Viagens',
    'Aporte para Investimentos',
    'Quitação de Dívidas',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm transition-all animate-fade-in">
      <div className="relative w-full max-w-md bg-[#121214] rounded-2xl shadow-2xl border border-slate-800 p-6 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">
                Definir Meta de Economia
              </h3>
              <p className="text-xs text-slate-400">
                {formatMonthYear(currentMonthKey)}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Goal Name / Title Input */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              Nome da Meta
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Tag className="w-4 h-4" />
              </div>
              <input
                type="text"
                required
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                placeholder="Ex: Reserva de Emergência, Viagem..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white font-medium text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all"
              />
            </div>

            {/* Title Quick Suggestions */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {titleSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setTitleInput(suggestion)}
                  className={`px-2 py-0.5 rounded-md border text-[11px] font-medium transition-all ${
                    titleInput === suggestion
                      ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300'
                      : 'bg-slate-900/60 border-slate-800/80 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          {/* Amount Input */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              Valor Alvo de Economia (R$)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <DollarSign className="w-4 h-4" />
              </div>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="Ex: 2000.00"
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white font-bold text-lg placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all"
              />
            </div>
          </div>

          {/* Preset values */}
          <div className="space-y-1.5">
            <span className="text-[11px] text-slate-400 font-medium">Valores rápidos:</span>
            <div className="flex flex-wrap gap-1.5">
              {presetValues.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmountInput(val.toString())}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-all ${
                    parseFloat(amountInput) === val
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {formatCurrency(val)}
                </button>
              ))}
            </div>
          </div>

          {/* Option: apply as default for future months */}
          <div className="pt-2 border-t border-slate-800/80">
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={applyToAll}
                onChange={(e) => setApplyToAll(e.target.checked)}
                className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-indigo-500/40"
              />
              <span className="text-xs text-slate-300">
                Definir como nome e valor padrão para os demais meses
              </span>
            </label>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/20 flex items-center gap-1.5 transition-all"
            >
              <Check className="w-4 h-4" />
              <span>Salvar Meta</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
