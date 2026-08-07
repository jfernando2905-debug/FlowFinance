import React from 'react';
import { AlertTriangle, X, Trash2 } from 'lucide-react';
import { Transaction } from '../types';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: Transaction | null;
  onConfirmDelete: (deleteScope: 'single' | 'all_installments') => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  transaction,
  onConfirmDelete,
}) => {
  if (!isOpen || !transaction) return null;

  const isInstallmentGroup = Boolean(transaction.isInstallment) || Boolean(transaction.installmentGroupId) || (Boolean(transaction.totalInstallments) && (transaction.totalInstallments || 0) > 1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm transition-all">
      <div className="relative w-full max-w-md bg-[#121214] rounded-2xl shadow-2xl border border-slate-800 p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-3 rounded-2xl bg-rose-500/10 text-rose-400 shrink-0 border border-rose-500/20">
            <AlertTriangle className="w-6 h-6" />
          </div>

          <div className="space-y-1">
            <h3 className="font-bold text-base text-white">
              Confirmar Exclusão
            </h3>
            <p className="text-xs text-slate-400">
              Tem certeza que deseja excluir o lançamento <strong className="text-white">"{transaction.description}"</strong>?
            </p>
          </div>
        </div>

        {/* Installment options if applicable */}
        {isInstallmentGroup ? (
          <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-xs text-indigo-300 space-y-2">
            <span className="font-bold block">
              {transaction.totalInstallments ? `Este item faz parte de um parcelamento em ${transaction.totalInstallments}x.` : 'Este item faz parte de um parcelamento.'}
            </span>
            <p className="text-[11px] text-indigo-200">
              Escolha se deseja excluir somente esta parcela ou todas as parcelas desta compra.
            </p>
          </div>
        ) : null}

        <div className="flex flex-col sm:flex-row items-center justify-end gap-2 pt-2 border-t border-slate-800">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            Cancelar
          </button>

          {isInstallmentGroup ? (
            <>
              <button
                onClick={() => onConfirmDelete('single')}
                className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs transition-colors"
              >
                Apenas esta parcela
              </button>
              <button
                onClick={() => onConfirmDelete('all_installments')}
                className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition-colors"
              >
                Todas as parcelas
              </button>
            </>
          ) : (
            <button
              onClick={() => onConfirmDelete('single')}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition-colors"
            >
              Excluir Lançamento
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
