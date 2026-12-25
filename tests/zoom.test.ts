// Originalseiten: Zoomen und Schieben rechnet richtig und lässt die Seite nie aus dem Bild rutschen.
import { describe, expect, it } from 'vitest';
import { MAX_ZOOM, begrenzt, gezoomt, type Masse } from '../src/lib/zoom';

const HANDY: Masse = { fb: 390, fh: 700, sb: 390, sh: 525 };

describe('Originalseiten zoomen und schieben', () => {
  it('eine Seite, die ganz hineinpasst, liegt in der Mitte', () => {
    expect(begrenzt({ z: 1, x: -50, y: 300 }, HANDY)).toEqual({ z: 1, x: 0, y: 87.5 });
  });

  it('eine große Seite lässt sich in alle Richtungen schieben', () => {
    expect(begrenzt({ z: 2, x: -120, y: -200 }, HANDY)).toEqual({ z: 2, x: -120, y: -200 });
  });

  it('am Rand der Seite ist Schluss', () => {
    expect(begrenzt({ z: 2, x: 80, y: 60 }, HANDY)).toEqual({ z: 2, x: 0, y: 0 });
    expect(begrenzt({ z: 2, x: -999, y: -999 }, HANDY)).toEqual({ z: 2, x: -390, y: -350 });
  });

  it('beim Zoomen bleibt die Stelle zwischen den Fingern stehen', () => {
    const p = { x: 100, y: 250 };
    const vorher = { z: 1.5, x: -40, y: -30 };
    const nachher = gezoomt(vorher, 3, p);
    expect((p.x - nachher.x) / nachher.z).toBeCloseTo((p.x - vorher.x) / vorher.z);
    expect((p.y - nachher.y) / nachher.z).toBeCloseTo((p.y - vorher.y) / vorher.z);
  });

  it('kleiner als 100 % und größer als das Höchstmaß geht nicht', () => {
    expect(gezoomt({ z: 1, x: 0, y: 0 }, 0.3, { x: 0, y: 0 }).z).toBe(1);
    expect(gezoomt({ z: 1, x: 0, y: 0 }, 99, { x: 0, y: 0 }).z).toBe(MAX_ZOOM);
  });
});
