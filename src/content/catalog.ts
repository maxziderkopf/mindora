// Katalog der Themen. Sie entstehen aus dem Ordner inhalte/ (scripts/inhalte.mjs → src/content/gen/).
// Die App installiert jedes Thema von selbst, aktualisiert es bei neuer Version und entfernt,
// was nicht mehr im Katalog steht.
import type { ContentPack } from '../lib/types';
import { KATALOG } from './gen/katalog';

export interface PackInfo {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  /** Inhaltsabhängige Versionsnummer – ändert sich der Stoff, ändert sie sich mit. */
  version: number;
  load: () => Promise<ContentPack>;
}

export const CATALOG: PackInfo[] = KATALOG;
