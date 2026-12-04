// Registry aller interaktiven Grafiken. Neue Visualisierungen hier eintragen – im Editor sind sie dann
// mit [grafik:name parameter=wert] nutzbar.
import { Component, type ReactNode } from 'react';
import { DiceSim, FunctionPlot, MatrixTransform, ProbabilityTree, Riemann, UnitCircle, VectorAdd } from './math';
import { BinaryBits, BinarySearch, CodeStepper, Cycle, Flowchart, SortViz, SqlJoin, StackQueue } from './cs';
import { Circuit, Incline, Projectile, TenseTimeline } from './physics';

export const VISUALS: Record<string, { label: string; component: (p: any) => ReactNode; example: string }> = {
  'function-plot': { label: 'Funktionsplotter (Tangente, Ableitung, besondere Punkte)', component: FunctionPlot, example: '[grafik:function-plot fn="x^3-3x" tangent=true analysis=true]' },
  riemann: { label: 'Riemann-Summen / Integral', component: Riemann, example: '[grafik:riemann fn="0.5x^2+1" a=0 b=3]' },
  'unit-circle': { label: 'Einheitskreis sin/cos', component: UnitCircle, example: '[grafik:unit-circle]' },
  'vector-add': { label: 'Vektoraddition', component: VectorAdd, example: '[grafik:vector-add]' },
  'matrix-transform': { label: 'Matrix als Abbildung', component: MatrixTransform, example: '[grafik:matrix-transform]' },
  'dice-sim': { label: 'Würfelsimulation', component: DiceSim, example: '[grafik:dice-sim dice=2]' },
  'probability-tree': { label: 'Baumdiagramm', component: ProbabilityTree, example: '[grafik:probability-tree red=3 blue=2]' },
  'sort-viz': { label: 'Sortieralgorithmen', component: SortViz, example: '[grafik:sort-viz algorithm=bubble]' },
  'binary-search': { label: 'Binäre Suche', component: BinarySearch, example: '[grafik:binary-search]' },
  'stack-queue': { label: 'Stack & Queue', component: StackQueue, example: '[grafik:stack-queue mode=stack]' },
  'code-stepper': { label: 'Code Schritt für Schritt', component: CodeStepper, example: '(nur über Inhaltspakete mit Ablauf-Daten)' },
  flowchart: { label: 'Ablaufdiagramm', component: Flowchart, example: '(nur über Inhaltspakete mit Knoten-Daten)' },
  'sql-join': { label: 'SQL JOIN', component: SqlJoin, example: '[grafik:sql-join]' },
  'binary-bits': { label: 'Binärzahlen', component: BinaryBits, example: '[grafik:binary-bits]' },
  cycle: { label: 'Prozesszyklus', component: Cycle, example: '(nur über Inhaltspakete)' },
  projectile: { label: 'Schräger Wurf', component: Projectile, example: '[grafik:projectile v0=15 angle=45]' },
  incline: { label: 'Schiefe Ebene', component: Incline, example: '[grafik:incline angle=25]' },
  circuit: { label: 'Reihen-/Parallelschaltung', component: Circuit, example: '[grafik:circuit mode=parallel]' },
  'tense-timeline': { label: 'Englische Zeitformen', component: TenseTimeline, example: '[grafik:tense-timeline]' },
};

class Boundary extends Component<{ children: ReactNode }, { err: string | null }> {
  state = { err: null as string | null };
  static getDerivedStateFromError(e: Error) {
    return { err: e.message };
  }
  render() {
    if (this.state.err) return <div className="visual muted small">Grafik konnte nicht angezeigt werden: {this.state.err}</div>;
    return this.props.children;
  }
}

export function Visual({ name, params }: { name: string; params?: Record<string, any> }) {
  const v = VISUALS[name];
  if (!v) return <div className="visual muted small">Unbekannte Grafik „{name}“. Verfügbar: {Object.keys(VISUALS).join(', ')}</div>;
  const C = v.component;
  return (
    <Boundary>
      <C {...(params ?? {})} />
    </Boundary>
  );
}
