import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import '@fontsource-variable/inter';
import './styles/global.css';
import { App } from './App';
import { loadState, toast } from './lib/store';
import { startAutoSync } from './lib/sync';

// Installations-Aufforderung merken (für den Button in den Einstellungen)
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  (window as any).__installPrompt = e;
  window.dispatchEvent(new Event('installprompt-ready'));
});

// Service Worker: App und Inhalte offline verfügbar machen
const updateSW = registerSW({
  onNeedRefresh() {
    const bar = document.createElement('div');
    bar.className = 'update-bar';
    bar.innerHTML = '<button class="btn primary">Neue Version verfügbar – jetzt aktualisieren</button>';
    bar.querySelector('button')!.addEventListener('click', () => updateSW(true));
    document.body.appendChild(bar);
  },
  onOfflineReady() {
    toast('Mindora ist jetzt vollständig offline verfügbar', 'success');
  },
});

loadState().then(() => {
  createRoot(document.getElementById('root')!).render(<App />);
  startAutoSync();
});
