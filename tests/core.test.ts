import { describe, expect, it } from 'vitest';
import { compile, equivalent, equationHolds, findRoots, integrate } from '../src/lib/mathExpr';
import { checkExercise, checkNumber, checkSteps, checkText, checkVokabel, correctAnswerText, gradeQuestion, parseNumbers } from '../src/lib/answerCheck';
import { brauchbar } from '../src/lib/assistant';
import { abwechselnd, newSrs, previewLabel, schedule } from '../src/lib/srs';
import { blocksToMarkup, parseMarkup } from '../src/lib/markup';
import { pdfZeilen } from '../src/lib/pdf';
import { mathToSpeech, splitSentences, tokenizeInline, toSpeech } from '../src/lib/text';
import { blockSegments } from '../src/lib/segments';
import type { Exercise, Question } from '../src/lib/types';

describe('Mathe-Parser', () => {
  it('rechnet mit Punkt vor Strich, Potenzen und impliziter Multiplikation', () => {
    expect(compile('2 + 3 * 4').fn()).toBe(14);
    expect(compile('2^3^2').fn()).toBe(512);
    expect(compile('3x^2').fn({ x: 2 })).toBe(12);
    expect(compile('2(x+1)').fn({ x: 3 })).toBe(8);
    expect(compile('-x^2').fn({ x: 3 })).toBe(-9);
    expect(compile('sin(pi/2)').fn()).toBeCloseTo(1);
    expect(compile('sqrt(16) + |−3|').fn()).toBe(7);
    expect(compile('0,5x').fn({ x: 4 })).toBe(2);
  });
  it('erkennt gleichwertige Terme', () => {
    expect(equivalent('2x+2', '2(x+1)')).toBe(true);
    expect(equivalent("f'(x) = 6x + 2", '2 + 6x')).toBe(true);
    expect(equivalent('6(2x+1)^2', '24x^2 + 24x + 6')).toBe(true);
    expect(equivalent('x^2', '2x')).toBe(false);
  });
  it('prüft Gleichungen, Nullstellen und Integrale', () => {
    expect(equationHolds('2x + 4 = 10', { x: 3 })).toBe(true);
    expect(equationHolds('2x = 5', { x: 3 })).toBe(false);
    expect(findRoots((x) => x * x - 4, -5, 5)).toEqual([-2, 2]);
    expect(integrate((x) => 0.5 * x * x + 1, 0, 3)).toBeCloseTo(7.5, 6);
  });
});

describe('Antwortprüfung', () => {
  it('toleriert Tippfehler und Groß-/Kleinschreibung', () => {
    expect(checkText('Parabel', ['parabel']).ok).toBe(true);
    expect(checkText('Parabl', ['Parabel']).ok).toBe(true);
    expect(checkText('Gerade', ['Parabel']).ok).toBe(false);
  });
  it('zeigt lange Abstände mit Komma an', () => {
    expect(previewLabel({ ...newSrs(), reps: 5, interval: 300, ease: 2.5 }, 2)).toBe('2,1 J.');
  });
  it('hält eine falsche Ziffer nie für einen Tippfehler', () => {
    expect(checkText('116 117', ['116 117']).ok).toBe(true);
    expect(checkText('116 116', ['116 117']).ok).toBe(false);
    expect(checkText('im Jahr 1948', ['im Jahr 1949']).ok).toBe(false);
    expect(checkText('im Jar 1949', ['im Jahr 1949']).ok).toBe(true);
  });
  it('liest deutsche Zahlen und Einheiten', () => {
    expect(checkNumber('3,5', ['3.5']).ok).toBe(true);
    expect(checkNumber('490,5 N', ['490.5'], 0.6).ok).toBe(true);
    expect(checkNumber('12', ['10']).ok).toBe(false);
    const lesarten: Record<string, number[]> = {
      '0.699': [0.699], '3.125': [3125, 3.125], '1.234.567': [1234567], '1.234,5': [1234.5], '1 000 000': [1000000], '−4,5': [-4.5],
      '12 m/s': [12], '5 m²': [5], '€ 20': [20], '20,- €': [20], 'ca. 20': [20], 'x = 3': [3], '50 %': [50], '2 1/2': [2.5],
      '203 Mrd.': [203, 203e9], '1,5 Mio. Euro': [1.5, 1.5e6], '900 − 190,35 = 709,65': [709.65], '2x': [], '4 Rest 3': [], 'viel': [],
    };
    for (const [eingabe, werte] of Object.entries(lesarten)) expect(parseNumbers(eingabe), eingabe).toEqual(werte);
    expect(checkNumber('2pi', ['6.2832']).ok).toBe(true);
  });
  it('zeigt die richtige Antwort lesbar an', () => {
    const q = { type: 'order', lines: ['Hände waschen', 'Essen'] } as Question;
    expect(correctAnswerText({ ...q, lang: 'text' })).toBe('1. Hände waschen\n2. Essen');
    expect(correctAnswerText({ ...q, lang: 'python' })).toBe('1. `Hände waschen`\n2. `Essen`');
    const tippen = (...answers: string[]) => correctAnswerText({ type: 'input', answers } as Question);
    expect(tippen('Metrum', 'Versmaß')).toBe('Metrum / Versmaß');
    expect(tippen('116 116', '116116')).toBe('116 116');
    expect(tippen('el invitado/la invitada', 'el invitado', 'la invitada', 'el invitado, la invitada')).toBe('el invitado/la invitada');
    expect(tippen('Signatur', 'eine digitale Signatur', 'Unterschrift')).toBe('Signatur / Unterschrift');
  });
  it('übernimmt von Claude nur lösbare Fragen', () => {
    const q = { type: 'single' as const, prompt: 'Frage?', options: ['a', 'b'] };
    expect(brauchbar({ ...q, correct: [1] })).toBe(true);
    for (const correct of [[], [2], [0, 1], [-1]]) expect(brauchbar({ ...q, correct })).toBe(false);
    expect(brauchbar({ ...q, type: 'multi', correct: [0, 1] })).toBe(true);
    expect(brauchbar({ ...q, type: 'multi', correct: [0, 0] })).toBe(false);
    expect(brauchbar({ type: 'truefalse', prompt: 'Frage?', correct: [0] })).toBe(true);
    expect(brauchbar({ type: 'truefalse', prompt: 'Frage?', correct: [2] })).toBe(false);
    expect(brauchbar({ type: 'input', prompt: 'Frage?', answers: [' '] })).toBe(false);
  });
  it('bewertet Fragetypen', () => {
    const base = { id: 'q', nodeId: 'n', prompt: 'Testfrage', createdAt: 0, updatedAt: 0, explanation: '', difficulty: 1 as const };
    expect(gradeQuestion({ ...base, type: 'multi', options: ['a', 'b', 'c'], correct: [0, 2] }, [2, 0]).ok).toBe(true);
    expect(gradeQuestion({ ...base, type: 'multi', options: ['a', 'b', 'c'], correct: [0, 2] }, [0]).ok).toBe(false);
    expect(gradeQuestion({ ...base, type: 'truefalse', correct: [0] }, 0).ok).toBe(true);
    expect(gradeQuestion({ ...base, type: 'input', answers: ['8x - 3'], answerMode: 'expr' }, '-3 + 8x').ok).toBe(true);
    // Zeile antippen
    expect(gradeQuestion({ ...base, type: 'line', lines: ['a', 'b', 'c'], correct: [1] }, 1).ok).toBe(true);
    expect(gradeQuestion({ ...base, type: 'line', lines: ['a', 'b', 'c'], correct: [1] }, 2).ok).toBe(false);
    // Zeilen sortieren: gleiche Zeilen ("{") dürfen vertauscht sein
    const order = { ...base, type: 'order' as const, lines: ['int main()', '{', 'f();', '{', '}'] };
    expect(gradeQuestion(order, [0, 1, 2, 3, 4]).ok).toBe(true);
    expect(gradeQuestion(order, [0, 3, 2, 1, 4]).ok).toBe(true);
    expect(gradeQuestion(order, [0, 2, 1, 3, 4]).ok).toBe(false);
    expect(gradeQuestion(order, [0, 1, 2]).ok).toBe(false);
  });
  it('bewertet Vokabeln nach Max’ Regeln', () => {
    // Füllwörter und Klammerzusätze dürfen fehlen
    expect(checkVokabel('dismantle', ['to dismantle sth']).ok).toBe(true);
    expect(checkVokabel('to dismantle sth', ['to dismantle sth'])).toEqual({ ok: true });
    expect(checkVokabel('shortage', ['shortage (of)']).ok).toBe(true);
    expect(checkVokabel('dar algo a alguien', ['dar (irr.) algo a alguien']).ok).toBe(true);
    expect(checkVokabel('dar a', ['dar (irr.) algo a alguien']).ok).toBe(true);
    expect(checkVokabel('desconocido', ['desconocido, -a']).ok).toBe(true);
    expect(checkVokabel('que tal', ['¿qué tal?']).ok).toBe(true);
    // Artikel im Spanischen: fehlt oder falsch → noch nicht richtig, mit Hinweis
    expect(checkVokabel('persona', ['la persona'])).toMatchObject({ ok: false, note: expect.stringContaining('Artikel') });
    expect(checkVokabel('el mantequilla', ['la mantequilla'])).toMatchObject({ ok: false, note: expect.stringContaining('Artikel') });
    expect(checkVokabel('la persona', ['la persona']).ok).toBe(true);
    // kleiner Tippfehler ja, falsches Wort nein
    expect(checkVokabel('malnutriton', ['malnutrition']).ok).toBe(true);
    expect(checkVokabel('famine', ['urgent']).ok).toBe(false);
    expect(checkVokabel('well-known', ['well-known']).ok).toBe(true);
    expect(checkVokabel('well', ['well-known']).ok).toBe(false);
  });
  it('nimmt bei Vokabeln mit Schrägstrich oder „a alguien“ jede sinnvolle Kurzform', () => {
    const imBuch = (eingabe: string, loesung: string) =>
      expect(checkVokabel(eingabe, [loesung]), `${eingabe} | ${loesung}`).toEqual({ ok: true, note: `Richtig – im Buch steht: „${loesung}“` });
    const falsch = (eingabe: string, loesung: string) => expect(checkVokabel(eingabe, [loesung]).ok, `${eingabe} | ${loesung}`).toBe(false);

    // nur Füllwörter: voller Text zählt
    expect(checkVokabel('algo', ['algo'])).toEqual({ ok: true });
    falsch('alguien', 'algo');
    falsch('algo', 'buscar algo');

    for (const e of ['pensar en algo', 'pensar en alguien', 'pensar en']) imBuch(e, 'pensar (-ie-) en algo/alguien');
    for (const e of ['pensar', 'alguien', 'pensar con algo']) falsch(e, 'pensar (-ie-) en algo/alguien');
    for (const e of ['buscar', 'buscar algo', 'buscar a alguien', 'buscar algo/a alguien']) imBuch(e, 'buscar (c-qu) algo/a alguien');
    for (const e of ['a alguien', 'algo', 'a']) falsch(e, 'buscar (c-qu) algo/a alguien');
    imBuch('invitar', 'invitar a alguien');
    falsch('visitar', 'invitar a alguien');
    falsch('jugar', 'jugar a algo');
    falsch('tomar', 'tomar a alguien en serio');
    const ayudar = 'ayudar a alguien con algo/a hacer algo';
    for (const e of ['ayudar', 'ayudar a alguien', 'ayudar a alguien con algo', 'ayudar a alguien a hacer algo']) imBuch(e, ayudar);
    for (const e of ['ayudar a alguien de algo', 'hacer algo']) falsch(e, ayudar);
    expect(checkVokabel(ayudar, [ayudar])).toEqual({ ok: true });

    // zwei Formen: eine reicht, aber mit passendem Artikel
    for (const e of ['el invitado', 'la invitada']) imBuch(e, 'el invitado/la invitada');
    for (const e of ['invitado', 'invitada', 'la invitado', 'el invitada'])
      expect(checkVokabel(e, ['el invitado/la invitada'])).toMatchObject({ ok: false, note: expect.stringContaining('Artikel') });
    expect(checkVokabel('el invitdo', ['el invitado/la invitada'])).toMatchObject({ ok: true, note: expect.stringContaining('Tippfehler') });
    for (const e of ['el estudiante', 'la estudiante']) imBuch(e, 'el/la estudiante');
    for (const e of ['el', 'la', 'estudiante']) falsch(e, 'el/la estudiante');
    imBuch('guapo', 'guapo/a');
    imBuch('guapo', 'guapo/-a');
    falsch('a', 'guapo/a');
    for (const e of ['uno', 'dos', 'tres']) imBuch(e, 'uno/dos/tres');
    for (const e of ['help', 'to help sb']) imBuch(e, 'to help sb/sth');
    for (const e of ['begin', 'to start sth']) imBuch(e, 'to begin/to start sth');
    // mehrere Lösungen mit verschiedenem Artikel
    expect(checkVokabel('la guía', ['el guía', 'la guía'])).toEqual({ ok: true });
  });
  it('prüft Rechenwege Zeile für Zeile', () => {
    const ex = { mode: 'equation', answer: 'x = 3', hints: [], solution: [] } as unknown as Exercise;
    expect(checkSteps(ex, ['2x + 4 = 10', '2x = 6', 'x = 3'])).toEqual(['ok', 'ok', 'ok']);
    expect(checkSteps(ex, ['2x + 4 = 10', '2x = 14', 'x = 7'])).toEqual(['ok', 'wrong', 'wrong']);
    const ex2 = { mode: 'expr', answer: '12x^3 - 4x + 5', hints: [], solution: [] } as unknown as Exercise;
    expect(checkSteps(ex2, ['3*4x^3 - 2*2x + 5', '12x^3 - 4x + 5'])).toEqual(['ok', 'ok']);
    expect(checkExercise({ ...ex, answer: 'x = -1; x = 1' }, 'x = 1; x = -1').ok).toBe(true);
    expect(checkSteps(ex, ['2x + 4 = 10 | -4', '⇔ 2x = 6 | :2'])).toEqual(['ok', 'ok']);
  });
  it('rechnet Rechenwege mit Zahlen nach, ohne Richtiges für falsch zu halten', () => {
    const ex = { mode: 'number', answer: '130', hints: [], solution: [] } as unknown as Exercise;
    const pruefe = (status: string, zeilen: string[]) => zeilen.forEach((z) => expect(checkSteps(ex, [z, '']), z).toEqual([status, 'unknown']));
    pruefe('ok', [
      '1.100 · 0,2115 = 232,65', '540,80 · 1,04 = 562,43', '633 : 14,60 = 43,36', 'Zinsen: 1.000 € · 0,02 = 20 €', '10 % von 9.900 = 990', '1/8 = 0,125 = 12,5 %',
      '3 x 4 = 12', '45 · 1,20 + 60 = 54 + 60 = 114 Euro', '90 : 1.080 ≈ 0,083, also etwa 8 %', '100 : 3 ≈ 33', '1. 5 + 5 = 10', '343 m/s · 0,01 s = 3,43 m', '√16 = 4',
    ]);
    pruefe('wrong', ['1.100 · 0,2115 = 233,65', '540,80 · 1,04 = 652,43', '3 · 4 = 13', '10 % von 9.900 = 99', '45 · 8 = 350 Euro', '5 m · 3 m = 16 m²', '1/3 = 0,2']);
    pruefe('unknown', [
      '43 : 10 = 4 Rest 3', '2x + 4 = 10', 'Also höchstens 43 Stunden', '100 + 5 % = 105', '2 h = 120 min', '100 % = 250 €', '1 € + 5 ct = 6 €', '5 kg = 5 g', '2/3 = 0,6',
    ]);
    // „=“ am Zeilenanfang setzt die Zeile davor fort, gerundete Zwischenergebnisse dürfen weitergehen
    expect(checkSteps(ex, ['2 · 5', '= 10', '= 11'])).toEqual(['unknown', 'ok', 'wrong']);
    expect(checkSteps(ex, ['100 : 3 = 33,33', '33,33 · 2 = 66,67'])).toEqual(['ok', 'ok']);
    expect(checkSteps(ex, ['105 + 25', 'Zusammen: 130 Euro'])).toEqual(['unknown', 'ok']);
  });
});

describe('Spaced Repetition', () => {
  it('verlängert Intervalle bei „Gut“ und setzt bei „Nochmal“ zurück', () => {
    const now = Date.UTC(2026, 0, 1, 10);
    let s = schedule(newSrs(), 2, now);
    expect(s.interval).toBe(1);
    s = schedule(s, 2, now);
    expect(s.interval).toBe(3);
    s = schedule(s, 2, now);
    expect(s.interval).toBe(8);
    const lapse = schedule(s, 0, now);
    expect(lapse.interval).toBe(0);
    expect(lapse.lapses).toBe(1);
    expect(lapse.due - now).toBe(60_000);
  });
  it('neue Karten kommen abwechselnd aus den Fächern', () => {
    const fach = (x: string) => x[0];
    expect(abwechselnd(['d1', 'd2', 'd3', 's1', 's2', 'w1'], fach)).toEqual(['d1', 's1', 'w1', 'd2', 's2', 'd3']);
    expect(abwechselnd(['d1', 'd2'], fach)).toEqual(['d1', 'd2']);
    expect(abwechselnd([], fach)).toEqual([]);
  });
});

describe('Text & Vorlesen', () => {
  it('trennt Sätze ohne Abkürzungen und Formeln zu zerschneiden', () => {
    expect(splitSentences('Das ist z. B. wichtig. Die Formel $f(x) = x^2. $ bleibt. Ende!')).toEqual(['Das ist z. B. wichtig.', 'Die Formel $f(x) = x^2. $ bleibt.', 'Ende!']);
    expect(splitSentences('Pi ist 3.14 groß. Weiter geht es.')).toHaveLength(2);
  });
  it('liest Formeln verständlich vor', () => {
    expect(mathToSpeech('x^2')).toContain('Quadrat');
    expect(mathToSpeech('\\frac{1}{2}')).toBe('1 durch 2');
    expect(toSpeech('Die Ableitung $f\'(x) = 2x$ ist **wichtig**.')).not.toContain('$');
  });
  it('verrät beim Vorlesen keine Flagge und liest keine Schriftgrößen vor', () => {
    expect(toSpeech('Welches Land ist das? $\\Huge \\text{🇫🇷}$')).toBe('Welches Land ist das?');
    expect(toSpeech('Was bedeutet 🇪🇸 **beber**? 🏴󠁧󠁢󠁳󠁣󠁴󠁿')).toBe('Was bedeutet beber?');
  });
  it('hält Geldbeträge und Malpunkte nicht für Formeln oder Kursivschrift', () => {
    expect(tokenizeInline('Das kostet 5 $ und 10 $.')).toEqual([{ t: 'text', v: 'Das kostet 5 $ und 10 $.' }]);
    expect(tokenizeInline('2*3*4')).toEqual([{ t: 'text', v: '2*3*4' }]);
    expect(tokenizeInline('Wert $x^2$, *leise*').map((t) => t.t)).toEqual(['text', 'math', 'text', 'italic']);
  });
  it('macht aus PDF-Text Zeilen und nur bei echtem Abstand Absätze', () => {
    const s = (str: string, y: number, hasEOL = false) => ({ str, hasEOL, height: 12, transform: [12, 0, 0, 12, 0, y] });
    expect(pdfZeilen([s('Erste Zeile', 700, true), s('zweite Zeile mit x', 686), s('2', 690), s('', 690, true), s('Neuer Absatz', 660, true)])).toBe('Erste Zeile\nzweite Zeile mit x2\n\nNeuer Absatz');
  });
  it('Satz-Segmente sind für Anzeige und Vorlesen identisch nummeriert', () => {
    const blocks = parseMarkup('# Titel\n\nErster Satz. Zweiter Satz.\n\n> Merke: Ein Merksatz.\n\n1. Schritt eins\n2. Schritt zwei');
    const segs = blocks.flatMap((b) => blockSegments(b));
    expect(segs.map((s) => s.id.split('~')[1])).toEqual(['0', '0', '1', '0', '0', '1']);
    expect(segs[3].speak.startsWith('Merke:')).toBe(true);
  });
});

describe('Editor-Auszeichnung', () => {
  it('Zeichnungen und Code-Bildunterschriften überstehen den Editor', () => {
    const src = [
      '~~~zeichnung Eine Rastnase',
      '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>',
      '~~~',
      '',
      '```cpp Hallo Welt',
      'int main() {}',
      '```',
    ].join('\n');
    const blocks = parseMarkup(src);
    expect(blocks.map((b) => b.type)).toEqual(['svg', 'code']);
    expect((blocks[0] as any).caption).toBe('Eine Rastnase');
    expect((blocks[1] as any).caption).toBe('Hallo Welt');
    const again = parseMarkup(blocksToMarkup(blocks)).map((b) => ({ ...b, id: '' }));
    expect(again).toEqual(blocks.map((b) => ({ ...b, id: '' })));
  });

  it('wandelt Markup in Blöcke und zurück', () => {
    const src = '# Überschrift\n\nText mit **fett**.\n\n> Tipp: Gut gemacht\n\n! Beispiel: Test\nInhalt\n\n- a\n- b\n\n$$ x^2 || Quadrat $$\n\n~~~python\nprint(1)\n~~~\n\n[grafik:function-plot fn="x^2" tangent=true]';
    const blocks = parseMarkup(src);
    expect(blocks.map((b) => b.type)).toEqual(['heading', 'text', 'callout', 'example', 'list', 'formula', 'code', 'visual']);
    const v = blocks[7] as any;
    expect(v.params).toEqual({ fn: 'x^2', tangent: true });
    const again = parseMarkup(blocksToMarkup(blocks)).map((b) => ({ ...b, id: '' }));
    expect(again).toEqual(blocks.map((b) => ({ ...b, id: '' })));
  });
});

export type { Question };
