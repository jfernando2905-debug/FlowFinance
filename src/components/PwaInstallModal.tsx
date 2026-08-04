import React from 'react';
import { Smartphone, Download, X, Share, PlusSquare, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';

interface PwaInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  deferredPrompt: any;
  isIOS: boolean;
  isStandalone: boolean;
  onInstallSuccess?: () => void;
}

export const PwaInstallModal: React.FC<PwaInstallModalProps> = ({
  isOpen,
  onClose,
  deferredPrompt,
  isIOS,
  isStandalone,
  onInstallSuccess,
}) => {
  if (!isOpen) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        if (onInstallSuccess) onInstallSuccess();
      }
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm transition-all animate-fade-in">
      <div className="relative w-full max-w-md bg-[#121214] rounded-2xl shadow-2xl border border-slate-800 p-6 space-y-5 overflow-hidden">
        {/* Glow background accent */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-start justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30 font-extrabold text-xl">
              F
            </div>
            <div>
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                Instalar FlowFinance
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                  App PWA
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Disponível para Android, iOS e Desktop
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

        {/* Value props */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800/80 flex items-start gap-2.5">
            <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-200 block font-semibold">Carregamento Instantâneo</strong>
              <span className="text-[11px] text-slate-400">Acesso super rápido sem abrir o navegador</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800/80 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-200 block font-semibold">Funciona Offline</strong>
              <span className="text-[11px] text-slate-400">Consulte seus dados mesmo sem internet</span>
            </div>
          </div>
        </div>

        {/* Body content dependent on platform */}
        {isStandalone ? (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs text-center space-y-1">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto" />
            <p className="font-bold text-sm">O aplicativo já está instalado!</p>
            <p className="text-emerald-400/80">Você está usando o FlowFinance no modo aplicativo nativo.</p>
          </div>
        ) : isIOS ? (
          /* iOS Instructions */
          <div className="space-y-3 bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs">
            <span className="font-bold text-slate-200 block text-xs flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 text-indigo-400" />
              Como instalar no iPhone / iPad (iOS):
            </span>

            <ol className="space-y-2.5 text-slate-300 pl-1">
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-indigo-600/20 text-indigo-400 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  Toque no botão <strong className="text-white">Compartilhar</strong> <Share className="w-3.5 h-3.5 inline text-indigo-400" /> na barra inferior do Safari.
                </span>
              </li>

              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-indigo-600/20 text-indigo-400 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  Role o menu e selecione <strong className="text-white">"Adicionar à Tela de Início"</strong> <PlusSquare className="w-3.5 h-3.5 inline text-indigo-400" />.
                </span>
              </li>

              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-indigo-600/20 text-indigo-400 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span>
                  Toque em <strong className="text-white">"Adicionar"</strong> no canto superior direito para finalizar!
                </span>
              </li>
            </ol>
          </div>
        ) : deferredPrompt ? (
          /* Android / Desktop Prompt */
          <div className="space-y-3">
            <p className="text-xs text-slate-300 leading-relaxed">
              Instale o FlowFinance na tela inicial do seu celular ou computador para uma experiência completa de aplicativo nativo.
            </p>
            <button
              onClick={handleInstallClick}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all active:scale-98"
            >
              <Download className="w-4 h-4" />
              <span>Instalar Aplicativo Agora</span>
            </button>
          </div>
        ) : (
          /* Android / Chrome alternative instruction */
          <div className="space-y-3 bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs">
            <span className="font-bold text-slate-200 block">Como instalar manualmente:</span>
            <p className="text-slate-300 leading-relaxed">
              Abra o menu do navegador (três pontinhos <strong className="text-white">⋮</strong>) e clique em <strong className="text-white">"Instalar aplicativo"</strong> ou <strong className="text-white">"Adicionar à tela inicial"</strong>.
            </p>
          </div>
        )}

        {/* Footer actions */}
        <div className="pt-2 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
