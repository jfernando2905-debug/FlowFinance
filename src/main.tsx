import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

// Register Service Worker safely
if ('serviceWorker' in navigator) {
  if (import.meta.env.PROD) {
    registerSW({
      onNeedRefresh() {
        console.log('[PWA] Nova versão disponível.');
      },
      onOfflineReady() {
        console.log('[PWA] Aplicativo pronto para funcionar offline.');
      },
      onRegisterError(error) {
        console.error('[PWA] Erro no registro do Service Worker:', error);
      }
    });
  } else {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.log('[PWA Dev SW] Notice:', err);
      });
    });
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
