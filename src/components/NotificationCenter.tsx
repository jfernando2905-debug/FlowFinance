import React from 'react';
import {
  Bell,
  X,
  AlertTriangle,
  Clock,
  CheckCircle2,
  DollarSign,
  Calendar
} from 'lucide-react';
import { NotificationItem, Transaction } from '../types';
import { formatCurrency, formatDateBR } from '../utils/formatters';

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkAsPaid: (transactionId: string) => void;
  onMarkAllAsRead: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAsPaid,
  onMarkAllAsRead,
}) => {
  if (!isOpen) return null;

  const overdueCount = notifications.filter((n) => n.type === 'overdue').length;
  const dueSoonCount = notifications.filter((n) => n.type === 'due_soon').length;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end p-4 sm:p-6 bg-slate-950/80 backdrop-blur-sm transition-all">
      <div className="relative w-full max-w-md bg-[#121214] rounded-2xl shadow-2xl border border-slate-800 my-12 overflow-hidden flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">
                Lembretes & Notificações
              </h3>
              <p className="text-[11px] text-slate-400">
                Acompanhamento de vencimentos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {notifications.length > 0 && (
              <button
                onClick={onMarkAllAsRead}
                className="text-[11px] font-semibold text-indigo-400 hover:underline"
              >
                Limpar
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Counter Summary Bar */}
        <div className="grid grid-cols-2 gap-2 p-3 bg-slate-900 border-b border-slate-800 text-xs font-medium">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <AlertTriangle className="w-4 h-4" />
            <span>{overdueCount} Vencidos</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Clock className="w-4 h-4" />
            <span>{dueSoonCount} A Vencer</span>
          </div>
        </div>

        {/* Notification Cards List */}
        <div className="p-4 space-y-3 overflow-y-auto flex-1">
          {notifications.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/20">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <p className="font-semibold text-sm text-slate-200">
                Tudo em dia!
              </p>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Você não possui contas vencidas ou próximas do vencimento para este período.
              </p>
            </div>
          ) : (
            notifications.map((item) => {
              const isOverdue = item.type === 'overdue';
              return (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-xl border transition-all space-y-2.5 ${
                    isOverdue
                      ? 'bg-rose-500/10 border-rose-500/20'
                      : 'bg-slate-900 border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isOverdue ? 'bg-rose-500 animate-ping' : 'bg-amber-500'
                        }`}
                      />
                      <h4 className="font-bold text-xs text-white">
                        {item.title}
                      </h4>
                    </div>
                    <span className="font-bold text-xs text-white">
                      {formatCurrency(item.amount)}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400">
                    {item.description}
                  </p>

                  <div className="flex items-center justify-between pt-1 text-[11px]">
                    <div className="flex items-center gap-1 text-slate-400">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <span>Vencimento: {formatDateBR(item.dueDate)}</span>
                    </div>

                    <button
                      onClick={() => onMarkAsPaid(item.transactionId)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1 shadow-xs transition-all"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Marcar como Pago</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
