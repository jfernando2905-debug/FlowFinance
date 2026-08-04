import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

// Register Service Worker via Workbox & PWA Plugin
const updateSW = registerSW({
  onNeedRefresh() {
    console.log('[PWA] Nova versão disponível. Atualize para ver as mudanças.');
  },
  onOfflineReady() {
    console.log('[PWA] Aplicativo pronto para funcionar offline.');
  },
  onRegisterError(error) {
    console.error('[PWA] Erro no registro do Service Worker:', error);
  }
});

// Fallback register if needed
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.log('[SW Fallback] Notice:', err);
    });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
