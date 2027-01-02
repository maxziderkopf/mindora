// Passwort beim ersten Öffnen: einmal je Gerät, danach geht die App auch ohne Internet sofort auf.
// Gibt es ein neues Passwort (npm run passwort), fragt jedes Gerät noch einmal.
//
// Das hält alle ab, die nur den Link haben. Geheim ist der Stoff damit nicht: Er liegt offen im GitHub-Projekt.
import gespeichert from '../content/passwort.json';
import { put } from './db';
import { pruefsumme, type Zugang } from './pruefsumme';
import { state } from './store';

/** null: Es ist kein Passwort festgelegt, die App ist für alle offen. Beim Entwickeln (npm run dev) fragt sie auch nicht. */
const zugang = import.meta.env.MODE === 'development' ? null : (gespeichert as Zugang | null);

export const istOffen = () => !zugang || state.zugang === zugang.summe;

/** Prüft das Passwort und merkt sich auf dem Gerät, dass es gestimmt hat. */
export async function oeffne(passwort: string): Promise<boolean> {
  if (!zugang) return true;
  if ((await pruefsumme(passwort, zugang.salz, zugang.runden)) !== zugang.summe) return false;
  state.zugang = zugang.summe;
  await put('meta', { id: 'zugang', summe: zugang.summe }).catch(console.error);
  return true;
}
