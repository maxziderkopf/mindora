// Inhaltspaket Physik (Download über die Bibliothek).
import { PackBuilder, md } from './builder';

const b = new PackBuilder('physik', 'subj-physik');

const mech = b.topic('Mechanik', { description: 'Bewegungen und Kräfte' });

const bew = b.topic('Bewegungen', {
  parent: mech,
  content: [
    md`# Gleichförmige Bewegung
Bewegt sich ein Körper mit **konstanter Geschwindigkeit**, legt er in gleichen Zeiten gleiche Strecken zurück.

$$ s = v \cdot t || Weg = Geschwindigkeit mal Zeit $$

> Merke: Umrechnung: $1\,\frac{m}{s} = 3{,}6\,\frac{km}{h}$. Von m/s nach km/h multiplizierst du mit 3,6.

# Gleichmäßig beschleunigte Bewegung
Nimmt die Geschwindigkeit gleichmäßig zu, ist die **Beschleunigung** $a$ konstant. Aus dem Stand gilt:

$$ v = a \cdot t \qquad s = \frac{1}{2} a t^2 || Bewegungsgesetze aus dem Stand $$

! Beispiel: Anfahrendes Auto
Ein Auto beschleunigt mit $a = 3\,\frac{m}{s^2}$ aus dem Stand. Nach 4 s hat es $v = 12\,\frac{m}{s}$ (43,2 km/h) und ist $s = \frac{1}{2} \cdot 3 \cdot 16 = 24$ m weit gefahren.

# Freier Fall
Ohne Luftwiderstand fallen alle Körper gleich schnell. Die Fallbeschleunigung auf der Erde ist $g \approx 9{,}81\,\frac{m}{s^2}$.`,
    { visual: 'function-plot', params: { fn: '0.5*a*x^2', params: { a: { min: 1, max: 10, step: 0.5, value: 3, label: 'Beschleunigung a in m/s²' } }, editable: false, tangent: true, x0: 2, xmin: 0, xmax: 6, ymin: 0, ymax: 60 }, caption: 'Weg-Zeit-Diagramm s(t) = ½·a·t². Die Tangentensteigung ist die Momentangeschwindigkeit v(t) = a·t.' },
    md`= Zusammenfassung
- Gleichförmig: $s = v \cdot t$.
- Beschleunigt aus dem Stand: $v = a t$, $s = \frac{1}{2} a t^2$.
- Freier Fall: $a = g \approx 9{,}81\,\frac{m}{s^2}$.`,
  ],
});
b.input(bew, 'Ein Radfahrer fährt 15 Minuten lang mit 20 km/h. Wie viele Kilometer legt er zurück?', ['5'], 'number', 's = v · t = 20 km/h · 0,25 h = 5 km.', 1);
b.input(bew, 'Rechne 25 m/s in km/h um.', ['90'], 'number', '25 · 3,6 = 90 km/h.', 1);
b.input(bew, md`Ein Körper beschleunigt aus dem Stand mit $2\,\frac{m}{s^2}$. Welchen Weg (in m) hat er nach 5 s zurückgelegt?`, ['25'], 'number', md`$s = \frac{1}{2} \cdot 2 \cdot 25 = 25$ m.`, 2);
b.tf(bew, 'Ohne Luftwiderstand fällt eine Feder genauso schnell wie ein Hammer.', true, 'Im Vakuum ist die Fallbeschleunigung für alle Körper gleich (berühmtes Experiment auf dem Mond, Apollo 15).', 1);
b.single(bew, 'Welche Einheit hat die Beschleunigung?', ['m/s²', 'm/s', 'km/h', 'N'], 0, 'Geschwindigkeitsänderung (m/s) pro Zeit (s).', 1);
b.cardsFrom(bew, [
  ['Gleichförmige Bewegung', 's = v · t'],
  ['Beschleunigte Bewegung aus dem Stand', 'v = a · t und s = ½ · a · t²'],
  ['Umrechnung m/s → km/h', 'mal 3,6'],
  ['Fallbeschleunigung g', '≈ 9,81 m/s²'],
]);
b.exercise(bew, {
  title: 'Bremsweg', prompt: 'Ein Auto bremst aus 20 m/s gleichmäßig mit 5 m/s² bis zum Stillstand. Wie lang ist der Bremsweg in Metern? (Tipp: s = v² / (2a))', mode: 'number', answer: '40', difficulty: 2,
  hints: ['Setze in s = v² / (2a) ein.', 'v² = 400, 2a = 10'],
  solution: ['s = v² / (2a)', 's = 400 / 10', 's = 40 m'],
});

const wurf = b.topic('Schräger Wurf', {
  parent: mech,
  content: [
    md`# Überlagerung zweier Bewegungen
Beim schrägen Wurf überlagern sich zwei unabhängige Bewegungen:
- **waagerecht:** gleichförmig mit $v_x = v_0 \cos \alpha$
- **senkrecht:** nach oben geworfen und gleichzeitig vom freien Fall gebremst: $v_y = v_0 \sin \alpha - g t$

Die Bahnkurve ist eine **Parabel**.`,
    { visual: 'projectile', params: { v0: 15, angle: 45 }, caption: 'Verändere Abwurfwinkel und Geschwindigkeit. Bei welchem Winkel fliegt der Ball am weitesten?' },
    md`> Merke: Ohne Luftwiderstand und bei gleicher Abwurf- und Aufprallhöhe erreicht man die **größte Weite bei 45°**. Winkel wie 30° und 60° ergeben dieselbe Weite.

! Beispiel: Wurfweite berechnen
Für $h_0 = 0$ gilt $w = \frac{v_0^2 \cdot \sin(2\alpha)}{g}$. Mit $v_0 = 15\,\frac{m}{s}$ und $\alpha = 45°$: $w = \frac{225 \cdot 1}{9{,}81} \approx 22{,}9$ m.

+ Ausführlich: Warum 45°?
Die Weite hängt von $\sin(2\alpha)$ ab. Der Sinus wird bei 90° maximal, also bei $2\alpha = 90°$ bzw. $\alpha = 45°$. Mit Luftwiderstand ist der optimale Winkel in der Praxis etwas kleiner.

= Zusammenfassung
- Waagerecht gleichförmig, senkrecht beschleunigt.
- Bahn ist eine Parabel.
- Maximale Weite bei 45° (ohne Luftwiderstand, $h_0 = 0$).`,
  ],
});
b.single(wurf, 'Bei welchem Abwurfwinkel ist die Wurfweite (ohne Luftwiderstand, gleiche Höhe) maximal?', ['45°', '30°', '60°', '90°'], 0, 'Die Weite ist proportional zu sin(2α), maximal bei α = 45°.', 1);
b.tf(wurf, 'Beim schrägen Wurf bleibt die waagerechte Geschwindigkeit (ohne Luftwiderstand) konstant.', true, 'In x-Richtung wirkt keine Kraft.', 2);
b.tf(wurf, 'Ein Wurf mit 30° und einer mit 60° erreichen bei gleichem v₀ dieselbe Weite.', true, 'sin(60°) = sin(120°) – komplementäre Winkel ergeben dieselbe Weite.', 2);
b.input(wurf, 'Welche Form hat die Flugbahn beim schrägen Wurf ohne Luftwiderstand?', ['Parabel', 'Wurfparabel'], 'text', 'Die y-Koordinate hängt quadratisch von der Zeit bzw. von x ab.', 1);
b.cardsFrom(wurf, [
  ['Wurfweite (h₀ = 0)', 'w = v₀² · sin(2α) / g'],
  ['Komponenten der Abwurfgeschwindigkeit', 'vₓ = v₀ · cos α, v_y = v₀ · sin α'],
]);

const kraft = b.topic('Kräfte & schiefe Ebene', {
  parent: mech,
  content: [
    md`# Die Newtonschen Gesetze
1. **Trägheitsprinzip:** Ein Körper bleibt in Ruhe oder bewegt sich gleichförmig geradlinig, solange keine resultierende Kraft auf ihn wirkt.
2. **Aktionsprinzip:** $F = m \cdot a$ – Kraft gleich Masse mal Beschleunigung.
3. **Wechselwirkungsprinzip:** Übt A eine Kraft auf B aus, übt B eine gleich große, entgegengesetzte Kraft auf A aus („actio = reactio“).

> Merke: Die Einheit der Kraft ist das **Newton**: $1\,N = 1\,kg \cdot \frac{m}{s^2}$. Die Gewichtskraft ist $F_G = m \cdot g$.

# Die schiefe Ebene
Auf einer schiefen Ebene zerlegt man die Gewichtskraft in zwei Teile:
- **Hangabtriebskraft** $F_H = F_G \cdot \sin \alpha$ (zieht den Körper hangabwärts)
- **Normalkraft** $F_N = F_G \cdot \cos \alpha$ (drückt senkrecht auf die Ebene)

Die Reibung wirkt der Bewegung entgegen: $F_R = \mu \cdot F_N$.`,
    { visual: 'incline', params: { angle: 25, mass: 5, mu: 0.3 }, caption: 'Erhöhe den Winkel, bis der Körper zu rutschen beginnt. Wann ist F_H größer als die maximale Haftreibung?' },
    md`! Beispiel: Kiste auf der Rampe
Eine 10-kg-Kiste steht auf einer Rampe mit 30°. $F_G = 98{,}1$ N, $F_H = 98{,}1 \cdot \sin 30° \approx 49$ N. Bei einer Haftreibungszahl von 0,5 ist $F_{R,max} = 0{,}5 \cdot 98{,}1 \cdot \cos 30° \approx 42{,}5$ N – die Kiste rutscht.

= Zusammenfassung
- $F = m \cdot a$, Gewichtskraft $F_G = m g$.
- Schiefe Ebene: $F_H = F_G \sin \alpha$, $F_N = F_G \cos \alpha$.
- Reibung: $F_R = \mu F_N$.`,
  ],
});
b.input(kraft, 'Welche Kraft (in N) ist nötig, um einen Körper mit 2 kg mit 3 m/s² zu beschleunigen?', ['6'], 'number', 'F = m · a = 2 · 3 = 6 N.', 1);
b.single(kraft, 'Wie lautet das zweite Newtonsche Gesetz?', ['F = m · a', 'F = m · g · h', 'actio = reactio', 'p = m · v'], 0, 'Aktionsprinzip: Kraft = Masse × Beschleunigung.', 1);
b.single(kraft, 'Wie berechnet man die Hangabtriebskraft?', ['F_G · sin α', 'F_G · cos α', 'F_G · tan α', 'F_G / sin α'], 0, 'Die Komponente entlang der Ebene ist F_G · sin α.', 2);
b.tf(kraft, 'Je steiler die schiefe Ebene, desto kleiner die Normalkraft.', true, 'F_N = F_G · cos α, und cos α wird mit wachsendem Winkel kleiner.', 2);
b.input(kraft, 'Wie groß ist die Gewichtskraft (in N) eines Körpers mit 50 kg? (g = 9,81 m/s²)', ['490.5'], 'number', '50 · 9,81 = 490,5 N.', 1, 0.6);
b.cardsFrom(kraft, [
  ['1. Newtonsches Gesetz', 'Trägheitsprinzip: ohne resultierende Kraft keine Änderung des Bewegungszustands'],
  ['2. Newtonsches Gesetz', 'F = m · a'],
  ['3. Newtonsches Gesetz', 'actio = reactio – Kräfte treten paarweise auf'],
  ['Hangabtriebskraft', 'F_H = F_G · sin α'],
  ['Normalkraft (schiefe Ebene)', 'F_N = F_G · cos α'],
]);
b.exercise(kraft, {
  title: 'Hangabtriebskraft', prompt: 'Ein Körper mit 20 kg liegt auf einer schiefen Ebene mit 30°. Berechne die Hangabtriebskraft in N (g = 9,81 m/s²).', mode: 'number', answer: '98.1', tolerance: 0.6, difficulty: 2,
  hints: ['F_G = m · g', 'F_H = F_G · sin 30°, und sin 30° = 0,5'],
  solution: ['F_G = 20 · 9,81 = 196,2 N', 'F_H = 196,2 · 0,5', 'F_H = 98,1 N'],
});

const el = b.topic('Elektrizitätslehre', { description: 'Strom, Spannung, Widerstand' });
const ohm = b.topic('Ohmsches Gesetz & Schaltungen', {
  parent: el,
  content: [
    md`# Spannung, Stromstärke, Widerstand
- Die **Spannung** $U$ (in Volt) ist der „Antrieb“ für den Strom.
- Die **Stromstärke** $I$ (in Ampere) gibt an, wie viel Ladung pro Sekunde fließt.
- Der **Widerstand** $R$ (in Ohm, $\Omega$) bremst den Strom.

$$ U = R \cdot I || Ohmsches Gesetz $$

> Tipp: Mit dem „URI“-Dreieck merkst du dir alle drei Formen: $U = R \cdot I$, $R = \frac{U}{I}$, $I = \frac{U}{R}$.

# Reihen- und Parallelschaltung`,
    { visual: 'circuit', params: { mode: 'reihe' }, caption: 'Vergleiche Reihen- und Parallelschaltung: Was passiert mit dem Gesamtstrom, wenn du R₂ verkleinerst?' },
    md`! Beispiel: Lichterkette
Bei alten Lichterketten in Reihenschaltung ging die ganze Kette aus, wenn eine Birne kaputt war – der Stromkreis war unterbrochen. Die Steckdosen im Haus sind dagegen **parallel** geschaltet: Jedes Gerät bekommt die volle Spannung von 230 V und funktioniert unabhängig.

> Achtung: In der Parallelschaltung ist der Gesamtwiderstand **kleiner** als der kleinste Einzelwiderstand: $\frac{1}{R} = \frac{1}{R_1} + \frac{1}{R_2}$.

= Zusammenfassung
- Ohmsches Gesetz: $U = R \cdot I$.
- Reihe: gleicher Strom, Spannungen addieren sich, $R = R_1 + R_2$.
- Parallel: gleiche Spannung, Ströme addieren sich, $\frac{1}{R} = \frac{1}{R_1} + \frac{1}{R_2}$.`,
  ],
});
b.input(ohm, 'An einem Widerstand von 100 Ω liegen 12 V. Wie groß ist die Stromstärke in mA?', ['120'], 'number', 'I = U / R = 12 / 100 = 0,12 A = 120 mA.', 1);
b.input(ohm, 'Zwei Widerstände von 30 Ω und 60 Ω sind in Reihe geschaltet. Wie groß ist der Gesamtwiderstand in Ω?', ['90'], 'number', 'In Reihe: R = R₁ + R₂ = 90 Ω.', 1);
b.input(ohm, 'Dieselben Widerstände (30 Ω und 60 Ω) parallel: Gesamtwiderstand in Ω?', ['20'], 'number', '1/R = 1/30 + 1/60 = 3/60 → R = 20 Ω.', 2);
b.single(ohm, 'Welche Größe ist in einer Reihenschaltung überall gleich?', ['Die Stromstärke', 'Die Spannung', 'Der Widerstand', 'Die Leistung'], 0, 'Es gibt nur einen Weg für den Strom.', 1);
b.tf(ohm, 'Die Steckdosen im Haushalt sind parallel geschaltet.', true, 'So liegt an jedem Gerät die volle Netzspannung.', 1);
b.multi(ohm, 'Welche Aussagen gelten für die Parallelschaltung?', ['An allen Zweigen liegt dieselbe Spannung', 'Die Ströme der Zweige addieren sich', 'Der Gesamtwiderstand ist größer als jeder Einzelwiderstand', 'Fällt ein Gerät aus, funktionieren die anderen weiter'], [0, 1, 3], 'Der Gesamtwiderstand ist kleiner als der kleinste Einzelwiderstand.', 2);
b.cardsFrom(ohm, [
  ['Ohmsches Gesetz', 'U = R · I'],
  ['Reihenschaltung', 'I überall gleich, U = U₁ + U₂, R = R₁ + R₂'],
  ['Parallelschaltung', 'U überall gleich, I = I₁ + I₂, 1/R = 1/R₁ + 1/R₂'],
  ['Einheit des Widerstands', 'Ohm (Ω) = V / A'],
]);
b.exercise(ohm, {
  title: 'Strom berechnen', prompt: 'Eine Lampe hat einen Widerstand von 460 Ω und wird an 230 V betrieben. Wie groß ist die Stromstärke in A?', mode: 'number', answer: '0.5', difficulty: 1,
  hints: ['I = U / R'],
  solution: ['I = U / R = 230 / 460', 'I = 0,5 A'],
});

const leist = b.topic('Elektrische Leistung & Energie', {
  parent: el,
  content: [
    md`# Leistung und Energie
Die **elektrische Leistung** gibt an, wie viel Energie pro Sekunde umgesetzt wird:

$$ P = U \cdot I || Leistung in Watt (W) $$

Die umgesetzte **Energie** hängt von der Leistung und der Zeit ab: $E = P \cdot t$. Im Alltag misst man sie in **Kilowattstunden** (kWh).

! Beispiel: Was kostet das Zocken?
Eine Konsole mit Fernseher braucht zusammen 200 W. Spielst du 3 Stunden, sind das $0{,}2\,kW \cdot 3\,h = 0{,}6\,kWh$. Bei 35 Cent pro kWh kostet das 21 Cent.

> Merke: 1 kWh ist die Energie, die ein Gerät mit 1000 W in einer Stunde umsetzt.

= Zusammenfassung
- $P = U \cdot I$ (Watt).
- $E = P \cdot t$ (Wattsekunden oder kWh).
- Kosten = Energie in kWh × Preis pro kWh.`,
  ],
});
b.input(leist, 'Ein Föhn wird an 230 V betrieben, es fließen 8 A. Wie groß ist die Leistung in W?', ['1840'], 'number', 'P = U · I = 230 · 8 = 1840 W.', 1);
b.input(leist, 'Ein 2000-W-Heizlüfter läuft 3 Stunden. Wie viele kWh verbraucht er?', ['6'], 'number', '2 kW · 3 h = 6 kWh.', 1);
b.single(leist, 'Was ist 1 kWh?', ['Die Energie, die 1000 W in einer Stunde umsetzen', 'Eine Leistung von 1000 W', 'Eine Stromstärke', '1000 Volt pro Stunde'], 0, 'kWh ist eine Energieeinheit, keine Leistung.', 2);
b.cardsFrom(leist, [
  ['Elektrische Leistung', 'P = U · I, Einheit Watt (W)'],
  ['Elektrische Energie', 'E = P · t, z. B. in kWh'],
]);
b.exercise(leist, {
  title: 'Stromkosten', prompt: 'Ein Laptop (60 W) läuft jeden Tag 5 Stunden. Was kostet das in 30 Tagen bei 0,35 € pro kWh? (in Euro)', mode: 'number', answer: '3.15', tolerance: 0.02, difficulty: 2,
  hints: ['Energie pro Tag: 0,06 kW · 5 h', 'Dann mal 30 Tage und mal 0,35 €'],
  solution: ['Pro Tag: 0,06 kW · 5 h = 0,3 kWh', '30 Tage: 9 kWh', 'Kosten: 9 · 0,35 € = 3,15 €'],
});

export default b.build(
  { id: 'subj-physik', name: 'Physik', icon: 'atom', color: '#ff8a3d', description: 'Mechanik und Elektrizitätslehre', lang: 'de-DE' },
  1,
);
