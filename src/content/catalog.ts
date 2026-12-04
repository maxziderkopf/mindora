// Katalog der Inhaltspakete. "seed-*" werden mit der App ausgeliefert und vorab für offline gespeichert,
// "pack-*" werden erst beim Herunterladen aus der Bibliothek geladen und danach lokal gespeichert.
import type { ContentPack } from '../lib/types';

export interface PackInfo {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  bundled: boolean;
  load: () => Promise<ContentPack>;
}

export const CATALOG: PackInfo[] = [
  {
    id: 'mathematik', name: 'Mathematik', icon: 'sigma', color: '#8b6cff', bundled: true,
    description: 'Analysis (Ableitungen, Kurvendiskussion, Integrale), Trigonometrie, Lineare Algebra, Wahrscheinlichkeitsrechnung – mit interaktiven Graphen.',
    load: () => import('./seed-mathematik').then((m) => m.default),
  },
  {
    id: 'informatik', name: 'Informatik', icon: 'code', color: '#4f8cff', bundled: true,
    description: 'Python, Java, C++, Algorithmen & Datenstrukturen, Datenbanken/SQL, Zahlensysteme, Softwareentwicklung – mit Code-Animationen.',
    load: () => import('./seed-informatik').then((m) => m.default),
  },
  {
    id: 'physik', name: 'Physik', icon: 'atom', color: '#ff8a3d', bundled: false,
    description: 'Mechanik (Bewegung, Wurf, Kräfte, schiefe Ebene) und Elektrizitätslehre (Ohmsches Gesetz, Schaltungen) – mit Simulationen.',
    load: () => import('./pack-physik').then((m) => m.default),
  },
  {
    id: 'englisch', name: 'Englisch', icon: 'languages', color: '#2fd38c', bundled: false,
    description: 'Zeitformen mit Zeitstrahl, if-Sätze, unregelmäßige Verben und IT-Vokabeln als Karteikarten.',
    load: () => import('./pack-englisch').then((m) => m.default),
  },
];
