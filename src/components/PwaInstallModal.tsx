import React from 'react';
import { Download, X, Share, PlusSquare, CheckCircle2, ExternalLink } from 'lucide-react';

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

  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;

  const handleOpenInNewTab = () => {
    window.open(window.location.href, '_blank');
  };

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
      <div className="relative w-full max-w-sm bg-[#121214] rounded-2xl shadow-2xl border border-slate-800 p-5 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shrink-0 shadow-md">
              F
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">
                Instalar FlowFinance
              </h3>
              <p className="text-[11px] text-slate-400">
                Instale como App na sua tela inicial
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* If in Iframe Alert */}
        {isInIframe ? (
          <div className="space-y-3 text-xs">
            <p className="text-slate-300 leading-relaxed">
              Para instalar como aplicativo nativo no celular ou PC, abra o FlowFinance em uma aba dedicada fora do visualizador:
            </p>
            <button
              onClick={handleOpenInNewTab}
              className="w-full py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-98"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Abrir em Nova Aba para Instalar</span>
            </button>
          </div>
        ) : isStandalone ? (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs text-center space-y-1">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 mx-auto" />
            <p className="font-bold">O aplicativo já está instalado!</p>
          </div>
        ) : isIOS ? (
          <div className="space-y-2 text-xs text-slate-300">
            <p className="font-semibold text-white">No iPhone / iPad (Safari):</p>
            <p>1. Toque em <strong className="text-white">Compartilhar</strong> <Share className="w-3.5 h-3.5 inline text-indigo-400" /></p>
            <p>2. Selecione <strong className="text-white">"Adicionar à Tela de Início"</strong> <PlusSquare className="w-3.5 h-3.5 inline text-indigo-400" /></p>
          </div>
        ) : deferredPrompt ? (
          <div className="space-y-3">
            <button
              onClick={handleInstallClick}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition-all active:scale-98"
            >
              <Download className="w-4 h-4" />
              <span>Instalar Aplicativo</span>
            </button>
          </div>
        ) : (
          <div className="text-xs text-slate-300 space-y-1">
            <p>No menu do navegador (<strong>⋮</strong>), clique em <strong className="text-white">"Instalar aplicativo"</strong> ou <strong className="text-white">"Adicionar à tela inicial"</strong>.</p>
          </div>
        )}

        <div className="pt-2 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
