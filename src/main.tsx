import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import '@fontsource-variable/inter';
import './styles/global.css';
import { App } from './App';
import { Passwort } from './features/Passwort';
import { ladeFlaggen } from './lib/flaggen';
import { loadState, toast } from './lib/store';
import { startAutoSync } from './lib/sync';

ladeFlaggen();

// Installations-Aufforderung merken (für den Button in den Einstellungen)
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  (window as any).__installPrompt = e;
  window.dispatchEvent(new Event('installprompt-ready'));
});

// Service Worker: App und Inhalte offline verfügbar machen
const updateSW = registerSW({
  async onNeedRefresh() {
    // Lädt man beim allerersten Einrichten neu, hält Firefox die erste Version für ein Update. Ein echtes löst immer eine laufende ab.
    const sw = await navigator.serviceWorker.getRegistration();
    if (!sw?.waiting || !sw.active) return;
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

loadState().then(
  () => {
    createRoot(document.getElementById('root')!).render(<Passwort><App /></Passwort>);
    startAutoSync();
  },
  (e) => {
    // Ohne Gerätespeicher bliebe der Bildschirm sonst einfach leer
    console.error('Start fehlgeschlagen', e);
    const box = document.getElementById('root')!;
    box.innerHTML =
      '<div class="empty" style="padding-top:30vh"><h3>Mindora kann gerade nicht starten</h3>' +
      '<p>Der Browser gibt den Speicher nicht frei. Das passiert in manchen privaten Fenstern oder wenn das Gerät voll ist.</p>' +
      '<button class="btn primary" style="margin-top:16px">Noch einmal versuchen</button></div>';
    box.querySelector('button')!.addEventListener('click', () => location.reload());
  },
);
