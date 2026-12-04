// Zentrale Icon-Zuordnung (lucide-react). Fächer speichern nur den Schlüssel.
import {
  Activity, Atom, BarChart3, Binary, BookOpen, Brain, Calculator, Calendar, Check, ChevronLeft, ChevronRight, Code2, Compass, Cpu, Crown,
  Database, FlaskConical, Flame, Globe, GraduationCap, Headphones, Home, Languages, Layers, Library, Lightbulb, List, MessageCircle, Moon, Music,
  Palette, Pencil, Printer, Sigma, Sparkles, Star, Sun, Target, Trophy, Zap, Landmark, Leaf, HeartPulse, Briefcase, Dumbbell, Goal, Copy,
  type LucideIcon,
} from 'lucide-react';

export const SUBJECT_ICONS: Record<string, LucideIcon> = {
  sigma: Sigma, code: Code2, atom: Atom, languages: Languages, calculator: Calculator, cpu: Cpu, database: Database, flask: FlaskConical,
  globe: Globe, book: BookOpen, brain: Brain, palette: Palette, music: Music, landmark: Landmark, leaf: Leaf, heart: HeartPulse,
  briefcase: Briefcase, dumbbell: Dumbbell, binary: Binary, lightbulb: Lightbulb, layers: Layers, graduation: GraduationCap, printer: Printer,
};

const GENERIC: Record<string, LucideIcon> = {
  ...SUBJECT_ICONS,
  check: Check, cards: Copy, flame: Flame, pencil: Pencil, headphones: Headphones, target: Target, zap: Zap, calendar: Calendar, trophy: Trophy,
  sparkles: Sparkles, crown: Crown, library: Library, star: Star, moon: Moon, sun: Sun, message: MessageCircle, list: List, activity: Activity,
  compass: Compass, home: Home, chart: BarChart3, goal: Goal, left: ChevronLeft, right: ChevronRight,
};

export function Icon({ name, size = 20, className, style }: { name: string; size?: number; className?: string; style?: React.CSSProperties }) {
  const C = GENERIC[name] ?? Sparkles;
  return <C size={size} className={className} style={style} />;
}

export const SUBJECT_COLORS = ['#8b6cff', '#4f8cff', '#2fd38c', '#ff8a3d', '#ff5c8a', '#22c5e0', '#ffcc4d', '#c06cff', '#5ee0a0', '#ff6b6b'];
