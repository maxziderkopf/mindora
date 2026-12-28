// Minimaler Hash-Router: funktioniert auf jedem statischen Hosting und offline im Service Worker.
import { useSyncExternalStore } from 'react';

export interface Route {
  path: string;
  parts: string[];
  query: URLSearchParams;
}

/** Ein kaputter Link („%“ ohne Zahl dahinter) soll die App nicht abstürzen lassen. */
function lesbar(teil: string): string {
  try {
    return decodeURIComponent(teil);
  } catch {
    return teil;
  }
}

function parse(): Route {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, qs] = raw.split('?');
  return { path, parts: path.split('/').filter(Boolean).map(lesbar), query: new URLSearchParams(qs ?? '') };
}

let current = parse();
const listeners = new Set<() => void>();
window.addEventListener('hashchange', () => {
  current = parse();
  listeners.forEach((l) => l());
});

export function useRoute(): Route {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => current,
  );
}

export function navigate(to: string, opts: { replace?: boolean } = {}) {
  const target = '#' + (to.startsWith('/') ? to : '/' + to);
  if (opts.replace) {
    history.replaceState(null, '', target);
    current = parse();
    listeners.forEach((l) => l());
  } else location.hash = target;
}

export function back(fallback = '/') {
  if (history.length > 1 && document.referrer !== location.href) history.back();
  else navigate(fallback);
}

export const currentPath = () => current.path + (current.query.toString() ? '?' + current.query.toString() : '');
