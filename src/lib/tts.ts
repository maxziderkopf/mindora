// Vorlese-Engine auf Basis der Web Speech API.
// - spricht Satz für Satz (robust gegen Abbrüche langer Texte in Chrome/Android)
// - Pause = anhalten und am Satzanfang fortsetzen (zuverlässiger als speechSynthesis.pause auf Mobilgeräten)
// - meldet Wortgrenzen für die Hervorhebung, Media-Session-Steuerung (Kopfhörer/Sperrbildschirm)
import { useSyncExternalStore } from 'react';
import { state as appState, nextLesson, updateSettings } from './store';
import { lessonSegments } from './segments';
import type { TopicNode } from './types';
import { record } from './gamification';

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
}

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
  s: TtsState = { supported: !!synth, track: null, index: 0, playing: false, rate: 1, voices: [], word: null, singleBlock: null };
  private listeners = new Set<() => void>();
  private token = 0;
  private listenStart = 0;
  private wakeLock: any = null;
  onTrackEnd: ((t: TtsTrack) => TtsTrack | null) | null = null;

  constructor() {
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
    this.setupMediaSession();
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
    this.set({ track, index: Math.max(0, Math.min(index, track.segments.length - 1)), word: null, singleBlock: null, rate: appState.profile.settings.ttsRate });
    this.updateMediaMetadata();
    if (autoplay) this.play();
  }

  play() {
    if (!synth || !this.s.track) return;
    if (!this.s.playing) this.listenStart = Date.now();
    this.set({ playing: true });
    this.speakCurrent();
    this.requestWakeLock();
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'playing';
  }

  pause() {
    this.flushListen();
    this.cancelSpeech();
    this.set({ playing: false, word: null });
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
    if (this.s.playing) this.speakCurrent();
  }

  setVoice(uri: string | null, en = false) {
    updateSettings(en ? { ttsVoiceEn: uri } : { ttsVoice: uri });
    if (this.s.playing) this.speakCurrent();
  }

  /** Einen beliebigen kurzen Text sofort vorlesen (z. B. Quizfrage), ohne die Playlist zu ändern. */
  speakOnce(text: string, lang?: string) {
    if (!synth) return;
    if (this.s.playing) this.pause();
    synth.cancel();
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
    try {
      synth?.cancel();
    } catch {
      /* ignorieren */
    }
  }

  private speakCurrent() {
    const t = this.s.track;
    if (!synth || !t) return;
    const seg = t.segments[this.s.index];
    if (!seg) return;
    const tok = ++this.token;
    synth.cancel();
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
    u.onend = () => {
      if (tok === this.token) this.advance();
    };
    u.onerror = (e: SpeechSynthesisErrorEvent) => {
      if (tok !== this.token) return;
      if (e.error === 'interrupted' || e.error === 'canceled') return;
      console.warn('TTS-Fehler', e.error);
      if (e.error === 'not-allowed') this.pause();
      else this.advance();
    };
    // Kurze Verzögerung: Chrome verschluckt sonst gelegentlich das Utterance direkt nach cancel()
    setTimeout(() => {
      if (tok === this.token) synth.speak(u);
    }, 40);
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
      this.speakCurrent();
      return;
    }
    // Ende des Tracks
    const nextTrack = this.onTrackEnd?.(t) ?? null;
    if (nextTrack) {
      this.flushListen();
      this.listenStart = Date.now();
      this.set({ track: nextTrack, index: 0, word: null });
      this.updateMediaMetadata();
      this.speakCurrent();
    } else {
      this.pause();
      this.set({ index: 0 });
    }
  }

  private flushListen() {
    if (!this.listenStart) return;
    const seconds = Math.round((Date.now() - this.listenStart) / 1000);
    this.listenStart = 0;
    if (seconds >= 5) record('listen', Math.floor(seconds / 60), { seconds, nodeId: this.s.track?.nodeId });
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

/** Baut eine Vorlese-Playlist für eine Lektion. */
export function buildLessonTrack(node: TopicNode, expanded: Set<string> = new Set()): TtsTrack {
  const subject = appState.subjects[node.subjectId];
  const lang = subject?.lang ?? 'de-DE';
  const segs = lessonSegments(node.blocks, lang, expanded).map((s) => ({ ...s, lang: detectLang(s.speak, lang) }));
  const titleSeg: TtsSegment = { id: `title-${node.id}`, speak: node.title, blockId: `title-${node.id}`, lang: 'de-DE' };
  return { id: node.id, title: node.title, subtitle: subject?.name, nodeId: node.id, route: `/learn/${node.id}`, lang, segments: [titleSeg, ...segs] };
}

// Automatisch mit dem nächsten Kapitel weitermachen
tts.onTrackEnd = (t) => {
  if (!t.nodeId || !appState.profile.settings.ttsAutoNext) return null;
  const n = nextLesson(t.nodeId);
  if (!n || n.subjectId !== appState.nodes[t.nodeId]?.subjectId) return null;
  return buildLessonTrack(n);
};
