// Katalog der Inhaltspakete. "seed-*" werden mit der App ausgeliefert und vorab für offline gespeichert,
// "pack-*" werden erst beim Herunterladen aus der Bibliothek geladen und danach lokal gespeichert.
import type { ContentPack } from '../lib/types';
// Versionen der importierten Pakete – schreibt scripts/import-apps.mjs, sobald sich ein Inhalt ändert.
import VERSIONS from './pack-versions.json';

export interface PackInfo {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  bundled: boolean;
  /** Aktuelle Paketversion. Ist eine ältere installiert, lädt die App die neue von selbst nach. */
  version: number;
  load: () => Promise<ContentPack>;
}

const RAW: Omit<PackInfo, 'version'>[] = [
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
    id: 'cpp', name: 'C++', icon: 'code', color: '#22c5e0', bundled: false,
    description: 'Deine C++-Lernapp: 10 Kapitel, 39 Lektionen, Quiz, 24 Programmieraufgaben mit Musterlösung, Training (Ausgabe vorhersagen, Fehler finden, Code-Puzzle) und Spickzettel.',
    load: () => import('./pack-cpp').then((m) => m.default),
  },
  {
    id: 'oop', name: 'OOP', icon: 'layers', color: '#c06cff', bundled: false,
    description: 'Deine OOP-Lernseite: 29 Kapitel von Klassen über Beziehungen und Vererbung bis UML und Datenstrukturen – 180 Fragen, 234 Karteikarten.',
    load: () => import('./pack-oop').then((m) => m.default),
  },
  {
    id: 'vokabeln', name: 'Vokabeln', icon: 'languages', color: '#ffcc4d', bundled: false,
    description: 'Deine Englisch- und Spanisch-Listen aus dem Vault – Karten in beide Richtungen, Auswahl und Schreiben.',
    load: () => import('./pack-vokabeln').then((m) => m.default),
  },
  {
    id: 'druck3d', name: '3D-Druck', icon: 'printer', color: '#ff8a3d', bundled: false,
    description: 'Dein Nachschlagewerk „3D-Druck Wissen“: 90 Einträge in 14 Themen mit Zeichnungen, dazu Karteikarten und Zuordnungsfragen.',
    load: () => import('./pack-3d-druck').then((m) => m.default),
  },
  {
    id: 'englisch', name: 'Englisch', icon: 'languages', color: '#2fd38c', bundled: false,
    description: 'Zeitformen mit Zeitstrahl, if-Sätze, unregelmäßige Verben und IT-Vokabeln als Karteikarten.',
    load: () => import('./pack-englisch').then((m) => m.default),
  },
];

export const CATALOG: PackInfo[] = RAW.map((p) => ({ ...p, version: (VERSIONS as Record<string, { version: number }>)[p.id]?.version ?? 1 }));
