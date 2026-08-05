import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

// Register Service Worker with autoUpdate via vite-plugin-pwa
const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    console.log('[PWA] Nova versão disponível. Atualizando automaticamente...');
    updateSW(true);
  },
  onOfflineReady() {
    console.log('[PWA] Aplicativo pronto para funcionar offline.');
  },
  onRegisterError(error) {
    console.error('[PWA] Erro no registro do Service Worker:', error);
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
