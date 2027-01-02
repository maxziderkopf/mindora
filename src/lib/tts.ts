// Vorlese-Engine: natürliche Stimmen als Tondatei (lib/stimmen.ts), sonst die Gerätestimme (Web Speech API).
// - Tondateien laufen auch bei gesperrtem Bildschirm weiter und liegen nach dem ersten Hören auf dem Gerät
// - spricht Satz für Satz (robust gegen Abbrüche langer Texte in Chrome/Android)
// - Pause = anhalten und am Satzanfang fortsetzen (zuverlässiger als speechSynthesis.pause auf Mobilgeräten)
// - meldet Wortgrenzen für die Hervorhebung, Media-Session-Steuerung (Kopfhörer/Sperrbildschirm)
import { useSyncExternalStore } from 'react';
import { state as appState, nextLesson, updateSettings } from './store';
import { lessonSegments } from './segments';
import { textPruefsumme, vorleseTexte } from './stimmen';
import { holeTon, probeUrl, tonFuer } from './stimmdateien';
import { merkeSatz, startsatz, zuEndeGehoert } from './hoeren';
import type { ID, TopicNode } from './types';
import { record } from './activity';

export interface TtsSegment {
  id: string;
  speak: string;
  display?: string;
  blockId?: string;
  lang?: string;
}

export interface TtsTrack {
  id: string;
  title: string;
  subtitle?: string;
  nodeId?: string;
  route?: string;
  lang: string;
  segments: TtsSegment[];
  /** Zuordnung zur Tondatei: Prüfsumme des Textes und die Kennungen aller Sätze darin. */
  ton?: { summe: string; ids: string[] };
  /** Nur nachgelesen: Die gemerkte Stelle im Kapitel bleibt, wie sie war. */
  ohneStelle?: boolean;
}

export interface VoiceInfo {
  uri: string;
  name: string;
  lang: string;
  local: boolean;
}

export interface TtsState {
  supported: boolean;
  track: TtsTrack | null;
  index: number;
  playing: boolean;
  rate: number;
  voices: VoiceInfo[];
  word: { segId: string; start: number; len: number } | null;
  singleBlock: string | null;
  /** Tondatei wird gerade geholt. */
  laedt: boolean;
  /** Natürliche Stimme nicht erreichbar, die Gerätestimme springt ein. */
  ersatz: boolean;
}

const STILLE = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

export const RATES = [0.75, 1, 1.25, 1.5, 1.75, 2];

const synth: SpeechSynthesis | null = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;

const EN_WORDS = new Set('the is are you i have has was were will do does did to of and in it he she they we been going this that with for not be can what my your at on'.split(' '));
const DE_WORDS = new Set('der die das und ist sind ich nicht ein eine mit zu auf für wird werden du wir sie es den dem des im von bei wenn dass auch man'.split(' '));

/** Grobe Spracherkennung pro Satz, damit englische Beispielsätze mit englischer Stimme gelesen werden. */
export function detectLang(text: string, fallback = 'de-DE'): string {
  const words = text.toLowerCase().match(/[a-zäöüß']+/g) ?? [];
  let en = 0,
    de = 0;
  for (const w of words) {
    if (EN_WORDS.has(w)) en++;
    if (DE_WORDS.has(w)) de++;
    if (/[äöüß]/.test(w)) de += 2;
  }
  if (en >= 2 && en > de * 1.5) return 'en-GB';
  if (de >= 1 && de >= en) return 'de-DE';
  return fallback;
}

class TtsEngine {
  s: TtsState = { supported: !!synth || typeof Audio !== 'undefined', track: null, index: 0, playing: false, rate: 1, voices: [], word: null, singleBlock: null, laedt: false, ersatz: false };
  private listeners = new Set<() => void>();
  private token = 0;
  private listenStart = 0;
  private wakeLock: any = null;
  private audio: HTMLAudioElement | null = null;
  /** Welche Datei im Audio-Element liegt, mit Anfang und Ende je Satz des aktuellen Tracks. */
  private datei: { url: string; blob: string } | null = null;
  private bereiche: [number, number][] = [];
  /** true, solange die Tondatei wirklich für uns läuft (sonst sind Ereignisse Nachzügler). */
  private laeuft = false;
  private taktgeber = 0;
  /** Sätze hintereinander, die die Gerätestimme nicht wirklich gesprochen hat – bei dreien anhalten, statt durch die Lektion zu rasen. */
  private pannen = 0;
  onTrackEnd: ((t: TtsTrack) => TtsTrack | null) | null = null;

  constructor() {
    this.setupMediaSession();
    if (!synth) return;
    const load = () => {
      this.s = {
        ...this.s,
        voices: synth
          .getVoices()
          .map((v) => ({ uri: v.voiceURI, name: v.name, lang: v.lang, local: v.localService }))
          .sort((a, b) => a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name)),
      };
      this.emit();
    };
    load();
    synth.addEventListener?.('voiceschanged', load);
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  getState = () => this.s;
  private set(patch: Partial<TtsState>) {
    this.s = { ...this.s, ...patch };
    this.emit();
  }
  private emit() {
    this.listeners.forEach((l) => l());
  }

  load(track: TtsTrack, index = 0, autoplay = true) {
    this.cancelSpeech();
    this.set({ track, index: Math.max(0, Math.min(index, track.segments.length - 1)), word: null, singleBlock: null, ersatz: false, rate: appState.profile.settings.ttsRate });
    this.updateMediaMetadata();
    if (autoplay) this.play();
  }

  play() {
    if (!this.s.track) return;
    this.entsperren();
    if (!this.s.playing) this.listenStart = Date.now();
    this.set({ playing: true });
    this.merke();
    this.speakCurrent();
    this.requestWakeLock();
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'playing';
  }

  pause() {
    this.flushListen();
    this.cancelSpeech();
    this.set({ playing: false, word: null, laedt: false });
    this.releaseWakeLock();
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'paused';
  }

  toggle() {
    this.s.playing ? this.pause() : this.play();
  }

  stop() {
    this.pause();
    this.set({ track: null, index: 0, singleBlock: null });
  }

  seek(index: number, autoplay = this.s.playing) {
    const t = this.s.track;
    if (!t) return;
    this.cancelSpeech();
    this.set({ index: Math.max(0, Math.min(index, t.segments.length - 1)), word: null });
    if (autoplay) this.play();
    else this.merke();
  }

  next() {
    this.seek(this.s.index + 1);
  }
  prev() {
    this.seek(this.s.index - 1);
  }

  /** Zum nächsten / vorherigen Abschnitt (Block) springen. */
  nextBlock() {
    const t = this.s.track;
    if (!t) return;
    const cur = t.segments[this.s.index]?.blockId;
    const i = t.segments.findIndex((s, k) => k > this.s.index && s.blockId !== cur);
    if (i >= 0) this.seek(i);
  }
  prevBlock() {
    const t = this.s.track;
    if (!t) return;
    const cur = t.segments[this.s.index]?.blockId;
    let i = this.s.index;
    while (i > 0 && t.segments[i - 1].blockId === cur) i--; // Anfang des aktuellen Blocks
    if (i === this.s.index || this.s.index - i < 1) {
      // schon am Anfang → Anfang des vorherigen Blocks
      const prevBlock = t.segments[i - 1]?.blockId;
      while (i > 0 && t.segments[i - 1].blockId === prevBlock) i--;
    }
    this.seek(i);
  }

  /** Einen einzelnen Absatz (Block) abspielen und danach anhalten. */
  playBlock(blockId: string) {
    const t = this.s.track;
    if (!t) return;
    const i = t.segments.findIndex((s) => s.blockId === blockId);
    if (i < 0) return;
    this.cancelSpeech();
    this.set({ index: i, singleBlock: blockId, word: null });
    this.play();
  }

  setRate(rate: number) {
    this.set({ rate });
    updateSettings({ ttsRate: rate });
    if (this.laeuft) this.tempo();
    else if (this.s.playing) this.speakCurrent();
  }

  /** Natürliche Stimme (oder „geraet“) wählen; läuft gerade etwas, geht es ab dem aktuellen Satz mit ihr weiter. */
  setVorleser(id: string) {
    updateSettings({ vorleser: id });
    this.set({ ersatz: false });
    if (this.s.playing) this.speakCurrent();
  }

  /** Kurze Hörprobe einer natürlichen Stimme. */
  async probe(id: string) {
    const u = probeUrl(id);
    if (!u) return;
    if (this.s.playing) this.pause();
    this.cancelSpeech();
    this.entsperren();
    const tok = this.token;
    if (!(await this.lege(u, tok))) return;
    this.tempo();
    this.audio!.currentTime = 0;
    this.audio!.play().catch(() => {});
  }

  setVoice(uri: string | null, en = false) {
    updateSettings(en ? { ttsVoiceEn: uri } : { ttsVoice: uri });
    if (this.s.playing) this.speakCurrent();
  }

  /** Einen beliebigen kurzen Text sofort vorlesen (z. B. Quizfrage), ohne die Playlist zu ändern. */
  speakOnce(text: string, lang?: string) {
    if (!synth) return;
    if (this.s.playing) this.pause();
    this.cancelSpeech();
    const u = new SpeechSynthesisUtterance(text);
    const L = lang ?? detectLang(text);
    u.lang = L;
    const v = this.pickVoice(L);
    if (v) u.voice = v;
    u.rate = this.s.rate || appState.profile.settings.ttsRate;
    synth.speak(u);
  }

  pickVoice(lang: string): SpeechSynthesisVoice | null {
    if (!synth) return null;
    const all = synth.getVoices();
    const pref = lang.startsWith('en') ? appState.profile.settings.ttsVoiceEn : appState.profile.settings.ttsVoice;
    if (pref) {
      const v = all.find((x) => x.voiceURI === pref);
      if (v && (!navigator.onLine ? v.localService : true)) return v;
    }
    const base = lang.slice(0, 2);
    const online = navigator.onLine;
    const ranked = all
      .filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(base))
      .map((v) => {
        let score = 0;
        if (v.lang.replace('_', '-') === lang) score += 3;
        if (/natural|neural|premium|enhanced/i.test(v.name)) score += online || v.localService ? 4 : -10;
        if (/google/i.test(v.name)) score += online ? 2 : -10;
        if (v.localService) score += online ? 0 : 5;
        return { v, score };
      })
      .sort((a, b) => b.score - a.score);
    return ranked[0]?.v ?? null;
  }

  private cancelSpeech() {
    this.token++;
    this.laeuft = false;
    clearTimeout(this.taktgeber);
    this.audio?.pause();
    try {
      synth?.cancel();
    } catch {
      /* ignorieren */
    }
  }

  private speakCurrent() {
    const t = this.s.track;
    if (!t) return;
    const seg = t.segments[this.s.index];
    if (!seg) return;
    this.cancelSpeech();
    const tok = this.token;
    const ton = this.s.ersatz ? null : tonFuer(appState.profile.settings.vorleser, t.ton?.summe);
    if (ton) return void this.spieleTon(t, ton, tok);
    if (!synth) return this.pause();
    const lang = seg.lang ?? t.lang;
    const u = new SpeechSynthesisUtterance(seg.speak);
    u.lang = lang;
    const v = this.pickVoice(lang);
    if (v) u.voice = v;
    u.rate = this.s.rate;
    u.onboundary = (e: SpeechSynthesisEvent) => {
      if (tok !== this.token || e.name !== 'word') return;
      const len = e.charLength || (seg.speak.slice(e.charIndex).match(/^[^\s.,;:!?]+/)?.[0].length ?? 0);
      this.set({ word: { segId: seg.id, start: e.charIndex, len } });
    };
    let beginn = 0;
    const weiter = (panne: boolean) => {
      if (panne) this.pannen++;
      else if (seg.speak.length > 20) this.pannen = 0;
      if (this.pannen >= 3) {
        this.pannen = 0;
        this.pause();
      } else this.advance();
    };
    u.onend = () => {
      if (tok !== this.token) return;
      // Manche Browser ohne Stimme melden sofort „fertig“, ohne etwas zu sagen
      const stumm = seg.speak.length > 20 && Date.now() - beginn < 150;
      weiter(stumm);
    };
    u.onerror = (e: SpeechSynthesisErrorEvent) => {
      if (tok !== this.token) return;
      if (e.error === 'interrupted' || e.error === 'canceled') return;
      console.warn('TTS-Fehler', e.error);
      if (e.error === 'not-allowed') this.pause();
      else weiter(true);
    };
    // Kurze Verzögerung: Chrome verschluckt sonst gelegentlich das Utterance direkt nach cancel()
    setTimeout(() => {
      if (tok !== this.token) return;
      beginn = Date.now();
      synth.speak(u);
    }, 40);
  }

  // ---------- Tondateien ----------

  private element(): HTMLAudioElement {
    if (this.audio) return this.audio;
    const a = (this.audio = new Audio());
    a.preload = 'auto';
    a.addEventListener('timeupdate', () => this.takt());
    a.addEventListener('ended', () => this.takt(true));
    // Vom System angehalten (Anruf, Kopfhörer abgezogen): Anzeige nachziehen
    a.addEventListener('pause', () => {
      if (this.laeuft && !a.ended) this.pause();
    });
    return a;
  }

  /** iPhone erlaubt Ton nur, wenn direkt beim Tippen etwas abgespielt wird – die Datei kommt erst danach. */
  private entsperren() {
    if (this.audio || typeof Audio === 'undefined') return;
    const a = this.element();
    a.src = STILLE;
    a.play().catch(() => {});
  }

  private tempo() {
    const a = this.element();
    a.defaultPlaybackRate = a.playbackRate = this.s.rate || appState.profile.settings.ttsRate;
  }

  /** Legt eine Datei ins Audio-Element. false = nicht erreichbar oder inzwischen überholt. */
  private async lege(u: string, tok: number): Promise<boolean> {
    if (this.datei?.url === u) return true;
    const blob = await holeTon(u);
    if (!blob || tok !== this.token) return false;
    const a = this.element();
    const alt = this.datei;
    this.datei = { url: u, blob: URL.createObjectURL(blob) };
    a.src = this.datei.blob;
    if (alt) URL.revokeObjectURL(alt.blob);
    if (a.readyState < 1) {
      await new Promise<void>((r) => {
        a.addEventListener('loadedmetadata', () => r(), { once: true });
        a.addEventListener('error', () => r(), { once: true });
      });
    }
    if (a.error) this.datei = null;
    return !a.error && tok === this.token;
  }

  private async spieleTon(t: TtsTrack, ton: { url: string; zeiten: number[] }, tok: number) {
    const platz = new Map(t.ton!.ids.map((id, i) => [id, i]));
    this.bereiche = t.segments.map((s) => {
      const i = platz.get(s.id) ?? 0;
      return [ton.zeiten[i], ton.zeiten[i + 1]];
    });
    if (this.datei?.url !== ton.url) this.set({ laedt: true });
    const ok = await this.lege(ton.url, tok);
    if (tok !== this.token) return;
    this.set({ laedt: false });
    const a = this.element();
    try {
      if (!ok) throw new Error('nicht erreichbar');
      this.tempo();
      a.currentTime = this.bereiche[this.s.index][0] / 1000;
      await a.play();
      if (tok !== this.token) return;
      this.laeuft = true;
    } catch (e) {
      if (tok !== this.token) return;
      if ((e as Error).name === 'NotAllowedError') return this.pause();
      this.set({ ersatz: true });
      this.speakCurrent();
      return;
    }
    // Nächstes Kapitel schon holen, damit es ohne Pause (und ohne Netz) weitergeht
    const n = this.onTrackEnd?.(t);
    const naechster = n && tonFuer(appState.profile.settings.vorleser, n.ton?.summe);
    if (naechster) void holeTon(naechster.url);
  }

  /** Zieht den aktuellen Satz nach und überspringt, was nicht zum Track gehört (zugeklappte Vertiefungen). */
  private takt(zuEnde = false) {
    const t = this.s.track;
    const a = this.audio;
    if (!this.laeuft || !t || !a) return;
    clearTimeout(this.taktgeber);
    const jetzt = zuEnde ? Infinity : a.currentTime * 1000;
    let i = this.s.index;
    const start = i;
    while (jetzt >= this.bereiche[i][1] - 15) {
      const n = i + 1;
      const fertig = n >= t.segments.length;
      if (fertig || (this.s.singleBlock && t.segments[n].blockId !== this.s.singleBlock)) {
        this.set({ index: i });
        this.merke(start);
        this.cancelSpeech();
        this.advance();
        return;
      }
      if (this.bereiche[n][0] > this.bereiche[i][1] + 15) {
        a.currentTime = this.bereiche[n][0] / 1000;
        i = n;
        break;
      }
      i = n;
    }
    if (i !== start) {
      this.set({ index: i, word: null });
      this.merke(start);
    }
    const rest = (this.bereiche[i][1] - a.currentTime * 1000) / (a.playbackRate || 1);
    if (rest < 400) this.taktgeber = window.setTimeout(() => this.takt(), Math.max(10, rest));
  }

  private advance() {
    const t = this.s.track;
    if (!t || !this.s.playing) return;
    const nextIdx = this.s.index + 1;
    if (this.s.singleBlock && t.segments[nextIdx]?.blockId !== this.s.singleBlock) {
      this.set({ singleBlock: null });
      this.pause();
      return;
    }
    if (nextIdx < t.segments.length) {
      this.set({ index: nextIdx, word: null });
      this.merke(nextIdx - 1);
      this.speakCurrent();
      return;
    }
    // Ende des Tracks
    if (t.nodeId && !t.ohneStelle) zuEndeGehoert(t.nodeId);
    const nextTrack = this.onTrackEnd?.(t) ?? null;
    if (nextTrack) {
      this.flushListen();
      this.listenStart = Date.now();
      this.set({ track: nextTrack, index: 0, word: null, ersatz: false });
      this.merke();
      this.updateMediaMetadata();
      this.speakCurrent();
    } else {
      this.pause();
      this.set({ index: 0 });
    }
  }

  /** Die Stelle bei jedem Satz merken: Ist der Bildschirm aus, kommt später keine Gelegenheit mehr. */
  private merke(von = this.s.index) {
    const { track: t, index, singleBlock } = this.s;
    if (t?.nodeId && !t.ohneStelle && !singleBlock) merkeSatz(t.nodeId, t.segments, index, von);
  }

  private flushListen() {
    if (!this.listenStart) return;
    const seconds = Math.round((Date.now() - this.listenStart) / 1000);
    this.listenStart = 0;
    if (seconds >= 5) record('listen', { seconds, nodeId: this.s.track?.nodeId });
  }

  private async requestWakeLock() {
    if (!appState.profile.settings.ttsWakeLock || this.wakeLock) return;
    try {
      this.wakeLock = await (navigator as any).wakeLock?.request('screen');
    } catch {
      this.wakeLock = null;
    }
  }
  private releaseWakeLock() {
    try {
      this.wakeLock?.release();
    } catch {
      /* ignorieren */
    }
    this.wakeLock = null;
  }

  private setupMediaSession() {
    if (!('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    const h = (a: MediaSessionAction, fn: () => void) => {
      try {
        ms.setActionHandler(a, fn);
      } catch {
        /* nicht unterstützt */
      }
    };
    h('play', () => this.play());
    h('pause', () => this.pause());
    h('nexttrack', () => this.nextBlock());
    h('previoustrack', () => this.prevBlock());
    h('seekforward', () => this.next());
    h('seekbackward', () => this.prev());
  }

  private updateMediaMetadata() {
    if (!('mediaSession' in navigator) || !this.s.track || typeof MediaMetadata === 'undefined') return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: this.s.track.title, artist: this.s.track.subtitle ?? 'Mindora', album: 'Mindora' });
  }
}

export const tts = new TtsEngine();

export function useTts(): TtsState {
  return useSyncExternalStore(tts.subscribe, tts.getState);
}

/** Ein Kapitel anhören, ab der Stelle, an der das Vorlesen zuletzt aufgehört hat. */
export function hoereKapitel(id: ID) {
  const t = buildLessonTrack(appState.nodes[id]);
  tts.load(t, startsatz(id, t.segments));
}

/** Baut eine Vorlese-Playlist für eine Lektion. */
export function buildLessonTrack(node: TopicNode, expanded: Set<string> = new Set()): TtsTrack {
  const subject = appState.subjects[node.subjectId];
  const lang = subject?.lang ?? 'de-DE';
  const segs = lessonSegments(node.blocks, lang, expanded).map((s) => ({ ...s, lang: detectLang(s.speak, lang) }));
  const titleSeg: TtsSegment = { id: `title-${node.id}`, speak: node.title, blockId: `title-${node.id}`, lang: 'de-DE' };
  const texte = vorleseTexte(node, lang);
  const ton = { summe: textPruefsumme(texte.map((x) => x.text)), ids: texte.map((x) => x.id) };
  return { ton, id: node.id, title: node.title, subtitle: subject?.name, nodeId: node.id, route: `/learn/${node.id}`, lang, segments: [titleSeg, ...segs] };
}

// Automatisch mit dem nächsten Kapitel weitermachen
tts.onTrackEnd = (t) => {
  if (!t.nodeId || !appState.profile.settings.ttsAutoNext) return null;
  const n = nextLesson(t.nodeId);
  if (!n || n.subjectId !== appState.nodes[t.nodeId]?.subjectId) return null;
  return { ...buildLessonTrack(n), ohneStelle: t.ohneStelle };
};
