// Globaler Vorlese-Player: Mini-Leiste unten, aufklappbar mit Geschwindigkeit, Stimmen und Absatz-Sprüngen.
import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Pause, Play, Rewind, FastForward, SkipBack, SkipForward, X, Gauge, Mic2, Check, Download } from 'lucide-react';
import { RATES, tts, useTts } from '../lib/tts';
import { navigate, useRoute } from '../lib/router';
import { state, useStore } from '../lib/store';
import { STIMMEN } from '../lib/stimmen';
import { ladePaket, megabyte, pakete, pruefeStand, tonFuer, useLadeStand } from '../lib/stimmdateien';
import { Sheet } from '../components/ui';

export function Player({ focus }: { focus: boolean }) {
  const s = useTts();
  const { path } = useRoute();
  const app = useStore();
  const [open, setOpen] = useState(false);
  const [voiceSheet, setVoiceSheet] = useState(false);

  useEffect(() => {
    document.documentElement.style.setProperty('--player-h', s.track ? (open ? '230px' : '76px') : '0px');
  }, [s.track, open]);

  if (!s.track || !s.supported) return null;
  const seg = s.track.segments[s.index];
  const progress = (s.index + 1) / s.track.segments.length;
  const rate = s.rate || app.profile.settings.ttsRate;
  const vorleser = app.profile.settings.vorleser;
  const ohneAufnahme = vorleser !== 'geraet' && !tonFuer(vorleser, s.track.ton?.summe);
  const cycleRate = () => tts.setRate(RATES[(RATES.indexOf(rate) + 1) % RATES.length] ?? 1);

  return (
    <>
      <div className={`player ${focus ? 'focus' : ''}`} role="region" aria-label="Vorlese-Player">
        <div className="player-progress">
          <div style={{ width: `${progress * 100}%` }} />
        </div>
        <div className="player-main">
          <div className="player-title" onClick={() => s.track?.route && s.track.route !== path && navigate(s.track.route)}>
            <div className="t ellipsis">
              {s.playing && (
                <span className="speaking-bars" style={{ marginRight: 8 }}>
                  <i /><i /><i />
                </span>
              )}
              {s.track.title}
            </div>
            <div className="s ellipsis">
              {s.track.subtitle ? `${s.track.subtitle} · ` : ''}{s.laedt ? 'Stimme lädt …' : `Satz ${s.index + 1}/${s.track.segments.length}`}{s.ersatz ? ' · Gerätestimme (kein Internet)' : ohneAufnahme && ' · Gerätestimme'}
            </div>
          </div>
          <button className="iconbtn sm" aria-label="Vorheriger Satz" onClick={() => tts.prev()}>
            <Rewind size={18} />
          </button>
          <button className="playbtn" aria-label={s.playing ? 'Pause' : 'Abspielen'} onClick={() => tts.toggle()}>
            {s.playing ? <Pause size={22} fill="#fff" /> : <Play size={22} fill="#fff" style={{ marginLeft: 2 }} />}
          </button>
          <button className="iconbtn sm" aria-label="Nächster Satz" onClick={() => tts.next()}>
            <FastForward size={18} />
          </button>
          <button className="btn sm ghost" style={{ minWidth: 52, padding: '0 6px' }} onClick={cycleRate} aria-label="Geschwindigkeit">
            {rate.toLocaleString('de-DE')}×
          </button>
          <button className="iconbtn sm" aria-label={open ? 'Einklappen' : 'Mehr'} onClick={() => setOpen(!open)}>
            {open ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
          </button>
        </div>
        {open && (
          <div className="player-expanded">
            <div className="player-now">„{seg?.speak}“</div>
            <div className="player-controls">
              <button className="iconbtn" aria-label="Vorheriger Abschnitt" title="Vorheriger Abschnitt" onClick={() => tts.prevBlock()}>
                <SkipBack size={20} />
              </button>
              <button className="iconbtn" aria-label="Satz zurück" onClick={() => tts.prev()}>
                <Rewind size={20} />
              </button>
              <button className="playbtn lg" aria-label={s.playing ? 'Pause' : 'Abspielen'} onClick={() => tts.toggle()}>
                {s.playing ? <Pause size={26} fill="#fff" /> : <Play size={26} fill="#fff" style={{ marginLeft: 3 }} />}
              </button>
              <button className="iconbtn" aria-label="Satz vor" onClick={() => tts.next()}>
                <FastForward size={20} />
              </button>
              <button className="iconbtn" aria-label="Nächster Abschnitt" title="Nächster Abschnitt" onClick={() => tts.nextBlock()}>
                <SkipForward size={20} />
              </button>
            </div>
            <div className="row wrap" style={{ justifyContent: 'center', marginTop: 10, gap: 6 }}>
              <Gauge size={16} className="muted" />
              {RATES.map((r) => (
                <button key={r} className={`chip ${r === rate ? 'on' : ''}`} onClick={() => tts.setRate(r)}>
                  {r.toLocaleString('de-DE')}×
                </button>
              ))}
              <button className="chip" onClick={() => setVoiceSheet(true)}>
                <Mic2 size={14} /> Stimme: {STIMMEN.find((x) => x.id === app.profile.settings.vorleser)?.name ?? 'Gerät'}
              </button>
              <button className="chip" onClick={() => tts.stop()}>
                <X size={14} /> Beenden
              </button>
            </div>
          </div>
        )}
      </div>
      <VoiceSheet open={voiceSheet} onClose={() => setVoiceSheet(false)} />
    </>
  );
}

export function VoiceSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useTts();
  useStore();
  const st = state.profile.settings;
  const de = s.voices.filter((v) => v.lang.toLowerCase().startsWith('de'));
  const en = s.voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const list = (voices: typeof de, current: string | null, isEn: boolean) => (
    <div className="list">
      <div className={`list-item ${!current ? 'on' : ''}`} onClick={() => tts.setVoice(null, isEn)}>
        <div className="grow">
          <div className="bold">Automatisch</div>
          <div className="tiny muted">Beste verfügbare Stimme (offline: lokale Stimme)</div>
        </div>
        {!current && <span className="chip on">aktiv</span>}
      </div>
      {voices.map((v) => (
        <div key={v.uri} className="list-item" onClick={() => tts.setVoice(v.uri, isEn)}>
          <div className="grow">
            <div className="bold small">{v.name}</div>
            <div className="tiny muted">
              {v.lang} · {v.local ? 'offline verfügbar' : 'benötigt Internet'}
            </div>
          </div>
          <button
            className="btn sm ghost"
            onClick={(e) => {
              e.stopPropagation();
              tts.setVoice(v.uri, isEn);
              tts.speakOnce(isEn ? 'Hello! This is how I sound.' : 'Hallo! So klinge ich.', v.lang);
            }}
          >
            Probe
          </button>
          {current === v.uri && <span className="chip on">aktiv</span>}
        </div>
      ))}
      {!voices.length && <div className="muted small" style={{ padding: 10 }}>Keine Stimmen gefunden. Installiere in den Systemeinstellungen eine Sprachausgabe.</div>}
    </div>
  );
  const wahl = STIMMEN.find((x) => x.id === st.vorleser);
  const waehle = (id: string) => {
    const lief = s.playing;
    tts.setVorleser(id);
    if (!lief) id === 'geraet' ? tts.speakOnce('Hallo! So klinge ich.', 'de-DE') : void tts.probe(id);
  };
  return (
    <Sheet open={open} onClose={onClose} title="Stimme wählen">
      <div className="small muted" style={{ marginBottom: 10 }}>Antippen: anhören und auswählen.</div>
      <div className="stimmen" role="radiogroup" aria-label="Vorlesestimme">
        {[...STIMMEN, { id: 'geraet', name: 'Gerätestimme', info: 'klingt einfacher' }].map((x) => {
          const an = x.id === (wahl?.id ?? 'geraet');
          return (
            <button key={x.id} role="radio" aria-checked={an} className={an ? 'on' : ''} onClick={() => waehle(x.id)}>
              {an ? <Check size={18} /> : <Play size={16} />}
              <span className="grow"><b>{x.name}</b><small>{x.info}</small></span>
            </button>
          );
        })}
      </div>
      {wahl && <Unterwegs stimme={wahl.id} />}
      <div className="tiny muted" style={{ margin: '12px 0' }}>Spanische Wörter liest immer Álvaro. Ganz neue Lektionen, andere Fremdsprachen und Quizfragen liest die Gerätestimme.</div>
      <details className="geraetestimmen">
        <summary className="small">Gerätestimme ändern</summary>
        <div className="label" style={{ margin: '12px 0 6px' }}>Deutsch</div>
        {list(de, st.ttsVoice, false)}
        <div className="label" style={{ margin: '16px 0 6px' }}>Englisch (für englische Sätze)</div>
        {list(en, st.ttsVoiceEn, true)}
      </details>
    </Sheet>
  );
}

/** Die Lektionen eines Fachs mit der gewählten Stimme aufs Gerät laden, damit Anhören im Bus ohne Internet geht. */
function Unterwegs({ stimme }: { stimme: string }) {
  const { da, schlange, fehler } = useLadeStand();
  const faecher = useMemo(() => pakete(stimme), [stimme]);
  useEffect(() => void pruefeStand(), []);
  if (!faecher.length) return null;
  return (
    <>
      <div className="label" style={{ margin: '20px 0 8px' }}>Für unterwegs laden</div>
      <div className="rows">
        {faecher.map((f) => {
          const fehlt = f.dateien.filter((d) => !da.has(d.url));
          const platz = schlange.findIndex((x) => x.id === f.id);
          const fertig = f.dateien.length - fehlt.length;
          const info = !fehlt.length ? 'geladen' : platz === 0 ? `lädt … ${fertig} von ${f.dateien.length}` : platz > 0 ? 'kommt gleich' : `${fertig ? 'noch ' : ''}${megabyte(fehlt)} MB`;
          return (
            <button key={f.id} className="rowitem unterwegs" disabled={!fehlt.length || platz >= 0} onClick={() => ladePaket(f)}>
              <b className="grow">{f.name}</b>
              <span className="small muted">{info}</span>
              {fehlt.length ? <Download size={18} /> : <Check size={18} className="da" />}
            </button>
          );
        })}
      </div>
      {fehler && <div className="small" role="alert" style={{ marginTop: 8, color: 'var(--error)' }}>Das hat nicht geklappt. Prüfe Internet und freien Speicher und tippe noch einmal.</div>}
    </>
  );
}
