// Aufklappbare Leiste mit Fächern und Themen auf dem Handy. Am PC steht sie fest links, dann ist der Zustand hier ohne Wirkung.
// Beim Öffnen kommt ein Eintrag in den Verlauf, damit die Zurück-Taste nur die Leiste schließt.
import { useSyncExternalStore } from 'react';
import { currentPath, navigate } from './router';

/** Seiten im Vollbild, ohne Navigation */
export const FOCUS_ROUTES = ['quiz', 'cards', 'pages'];

let open = false;
const listeners = new Set<() => void>();
const set = (v: boolean) => {
  open = v;
  listeners.forEach((l) => l());
};

export const useMenu = () =>
  useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => open,
  );

export function openMenu() {
  if (open) return;
  history.pushState(null, '', location.href);
  set(true);
}

export function closeMenu() {
  if (!open) return;
  set(false);
  history.back();
}

/** Seite aus der offenen Leiste heraus öffnen: ersetzt den Verlaufseintrag der Leiste. */
export function goFromMenu(to: string) {
  if (to === currentPath()) return closeMenu();
  set(false);
  navigate(to, { replace: true });
}

window.addEventListener('popstate', () => open && set(false));
