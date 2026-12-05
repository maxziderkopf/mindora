import { describe, expect, it } from 'vitest';
import { compile, equivalent, equationHolds, findRoots, integrate } from '../src/lib/mathExpr';
import { checkExercise, checkNumber, checkSteps, checkText, checkVokabel, gradeQuestion } from '../src/lib/answerCheck';
import { newSrs, schedule } from '../src/lib/srs';
import { blocksToMarkup, parseMarkup } from '../src/lib/markup';
import { mathToSpeech, splitSentences, toSpeech } from '../src/lib/text';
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
  it('liest deutsche Zahlen und Einheiten', () => {
    expect(checkNumber('3,5', ['3.5']).ok).toBe(true);
    expect(checkNumber('490,5 N', ['490.5'], 0.6).ok).toBe(true);
    expect(checkNumber('12', ['10']).ok).toBe(false);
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
  it('prüft Rechenwege Zeile für Zeile', () => {
    const ex = { mode: 'equation', answer: 'x = 3', hints: [], solution: [] } as unknown as Exercise;
    expect(checkSteps(ex, ['2x + 4 = 10', '2x = 6', 'x = 3'])).toEqual(['ok', 'ok', 'ok']);
    expect(checkSteps(ex, ['2x + 4 = 10', '2x = 14', 'x = 7'])).toEqual(['ok', 'wrong', 'wrong']);
    const ex2 = { mode: 'expr', answer: '12x^3 - 4x + 5', hints: [], solution: [] } as unknown as Exercise;
    expect(checkSteps(ex2, ['3*4x^3 - 2*2x + 5', '12x^3 - 4x + 5'])).toEqual(['ok', 'ok']);
    expect(checkExercise({ ...ex, answer: 'x = -1; x = 1' }, 'x = 1; x = -1').ok).toBe(true);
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
