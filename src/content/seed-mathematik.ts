// Beispielinhalte Mathematik (Oberstufen-Niveau).
import { PackBuilder, md } from './builder';

const b = new PackBuilder('mathematik', 'subj-mathematik');

// ================= Analysis =================
const analysis = b.topic('Analysis', {
  description: 'Funktionen untersuchen: Steigung, Extrempunkte, Flächen.',
  content: [
    md`# Worum geht es in der Analysis?
Die Analysis untersucht, wie sich **Funktionen verändern**. Die zentralen Werkzeuge sind die **Ableitung** (wie steil ist ein Graph?) und das **Integral** (welche Fläche liegt unter einem Graphen?).

> Merke: Ableiten und Integrieren sind Umkehroperationen – das besagt der Hauptsatz der Differential- und Integralrechnung.

Arbeite die Kapitel am besten in dieser Reihenfolge durch: Ableitungen, Kurvendiskussion, Integrale.`,
  ],
});

const abl = b.topic('Ableitungen', {
  parent: analysis,
  content: [
    md`# Was ist eine Ableitung?
Die Ableitung $f'(x_0)$ gibt die **Steigung des Graphen** von $f$ an der Stelle $x_0$ an. Anschaulich ist das die Steigung der **Tangente**, die den Graphen in diesem Punkt berührt.

> Merke: Die Ableitung beschreibt die momentane Änderungsrate – also wie schnell sich der Funktionswert an einer Stelle ändert.

! Beispiel: Geschwindigkeit beim Radfahren
Ist $s(t)$ der zurückgelegte Weg nach $t$ Sekunden, dann ist $s'(t)$ die Momentangeschwindigkeit. Genau diesen Wert zeigt der Tacho an.

# Vom Differenzenquotienten zur Ableitung
Die Steigung einer **Sekante** durch zwei Punkte des Graphen berechnet man mit dem Differenzenquotienten. Lässt man den zweiten Punkt immer näher an den ersten rücken, wird aus der Sekante die Tangente.

$$ f'(x_0) = \lim_{h \to 0} \frac{f(x_0 + h) - f(x_0)}{h} || Differentialquotient (h-Methode) $$`,
    { visual: 'function-plot', params: { fn: '0.5x^2', tangent: true, x0: 1, xmin: -4, xmax: 4, ymin: -2, ymax: 6 }, caption: 'Ziehe den Punkt auf dem Graphen: Die blaue Tangente und das gelbe Steigungsdreieck zeigen f′(x₀).' },
    md`# Ableitungsregeln
1. **Potenzregel:** $f(x) = x^n \Rightarrow f'(x) = n \cdot x^{n-1}$
2. **Faktorregel:** Ein konstanter Faktor bleibt erhalten: $(c \cdot f)' = c \cdot f'$
3. **Summenregel:** Summen werden gliedweise abgeleitet: $(f + g)' = f' + g'$
4. **Konstantenregel:** Eine Konstante hat die Ableitung null: $(c)' = 0$

! Beispiel: Ein Polynom ableiten
Gegeben ist $f(x) = 3x^4 - 2x^2 + 5x - 7$.
Gliedweise abgeleitet: $f'(x) = 3 \cdot 4x^3 - 2 \cdot 2x + 5 = 12x^3 - 4x + 5$.

> Achtung: Aus $5x$ wird $5$, weil $x = x^1$ abgeleitet $1 \cdot x^0 = 1$ ergibt. Die Konstante $-7$ fällt komplett weg.

+ Ausführlich: Produkt- und Kettenregel
Für Produkte gilt die **Produktregel** $(u \cdot v)' = u' \cdot v + u \cdot v'$. Zum Beispiel hat $f(x) = x^2 \cdot \sin(x)$ die Ableitung $f'(x) = 2x \cdot \sin(x) + x^2 \cdot \cos(x)$.
Für verkettete Funktionen gilt die **Kettenregel**: äußere Ableitung mal innere Ableitung. So wird $(3x + 1)^5$ zu $5(3x + 1)^4 \cdot 3 = 15(3x + 1)^4$.

# Wichtige Ableitungen
- $(\sin x)' = \cos x$ und $(\cos x)' = -\sin x$
- $(e^x)' = e^x$ – die e-Funktion ist ihre eigene Ableitung
- $(\ln x)' = \frac{1}{x}$ für $x > 0$
- $(\sqrt{x})' = \frac{1}{2\sqrt{x}}$ für $x > 0$`,
    { visual: 'function-plot', params: { fn: 'x^3 - 3x', derivative: true, xmin: -3, xmax: 3, ymin: -4, ymax: 4 }, caption: 'Orange gestrichelt ist der Graph der Ableitung. Wo f′ null ist, hat f eine waagerechte Tangente.' },
    md`= Zusammenfassung
- Die Ableitung ist die Steigung der Tangente bzw. die momentane Änderungsrate.
- Potenzregel: $x^n$ wird zu $n \cdot x^{n-1}$.
- Summen gliedweise ableiten, konstante Faktoren bleiben stehen, Konstanten fallen weg.
- Für Produkte und Verkettungen gibt es die Produkt- und die Kettenregel.`,
  ],
});

b.single(abl, md`Was gibt die Ableitung $f'(x_0)$ geometrisch an?`, ['Die Steigung der Tangente an der Stelle $x_0$', 'Die Fläche unter dem Graphen bis $x_0$', 'Den Funktionswert an der Stelle $x_0$', 'Den Abstand des Graphen zur x-Achse'], 0, 'Die Ableitung an einer Stelle ist die Steigung der Tangente in diesem Punkt (momentane Änderungsrate).', 1);
b.input(abl, md`Leite ab: $f(x) = x^3$`, ['3x^2'], 'expr', md`Potenzregel: $x^3 \to 3 \cdot x^{3-1} = 3x^2$.`, 1);
b.input(abl, md`Leite ab: $f(x) = 4x^2 - 3x + 2$`, ['8x - 3'], 'expr', md`Gliedweise: $4x^2 \to 8x$, $-3x \to -3$, die Konstante $2$ fällt weg.`, 1);
b.single(abl, md`Was ist die Ableitung von $f(x) = 5$?`, ['$0$', '$5$', '$5x$', '$1$'], 0, 'Konstanten ändern sich nicht – ihre Steigung ist überall null.', 1);
b.tf(abl, md`Die Ableitung von $e^x$ ist wieder $e^x$.`, true, 'Das ist die besondere Eigenschaft der natürlichen Exponentialfunktion.', 1);
b.input(abl, md`Leite ab: $f(x) = 2x^5 - x^3 + 7x$`, ['10x^4 - 3x^2 + 7'], 'expr', md`$2x^5 \to 10x^4$, $-x^3 \to -3x^2$, $7x \to 7$.`, 2);
b.input(abl, md`Wie groß ist die Steigung von $f(x) = x^2$ an der Stelle $x = 3$?`, ['6'], 'number', md`$f'(x) = 2x$, also $f'(3) = 6$.`, 2);
b.multi(abl, 'Welche Aussagen sind richtig?', [md`$(\sin x)' = \cos x$`, md`$(\cos x)' = \sin x$`, md`$(\ln x)' = \frac{1}{x}$`, md`$(x^2)' = 2x$`], [0, 2, 3], md`Achtung beim Kosinus: $(\cos x)' = -\sin x$ mit Minuszeichen.`, 2);
b.input(abl, md`Kettenregel: Leite $f(x) = (2x + 1)^3$ ab.`, ['6(2x+1)^2'], 'expr', md`Äußere Ableitung $3(2x+1)^2$ mal innere Ableitung $2$ ergibt $6(2x+1)^2$.`, 3);
b.single(abl, md`Produktregel: Was ist die Ableitung von $f(x) = x \cdot e^x$?`, ['$e^x + x \cdot e^x$', '$e^x$', '$x \cdot e^x$', '$1 + e^x$'], 0, md`$u = x$, $v = e^x$: $u'v + uv' = 1 \cdot e^x + x \cdot e^x$.`, 3);
b.tf(abl, md`Hat ein Graph an einer Stelle eine waagerechte Tangente, gilt dort $f'(x) = 0$.`, true, 'Eine waagerechte Gerade hat die Steigung 0 – genau diese Stellen sucht man bei Extrempunkten.', 2);

b.cardsFrom(abl, [
  ['Potenzregel', md`$(x^n)' = n \cdot x^{n-1}$`],
  ['Summenregel', md`$(f + g)' = f' + g'$ – gliedweise ableiten`],
  ['Produktregel', md`$(u \cdot v)' = u' \cdot v + u \cdot v'$`],
  ['Kettenregel', md`$f(g(x))' = f'(g(x)) \cdot g'(x)$ – äußere mal innere Ableitung`],
  [md`Ableitung von $\sin x$`, md`$\cos x$`],
  [md`Ableitung von $\cos x$`, md`$-\sin x$`],
  [md`Ableitung von $e^x$`, md`$e^x$`],
  [md`Ableitung von $\ln x$`, md`$\frac{1}{x}$`],
  ['Was beschreibt der Differenzenquotient?', md`Die Steigung der Sekante: $\frac{f(x_0+h) - f(x_0)}{h}$`],
]);

b.exercise(abl, {
  title: 'Polynom ableiten', prompt: md`Bilde die Ableitung von $f(x) = 3x^4 - 2x^2 + 5x - 7$.`, mode: 'expr', answer: '12x^3 - 4x + 5', difficulty: 1,
  hints: ['Leite jeden Summanden einzeln ab (Summenregel).', md`Potenzregel: $x^n \to n \cdot x^{n-1}$, also $3x^4 \to 12x^3$.`, md`$5x$ wird zu $5$, die Konstante $-7$ fällt weg.`],
  solution: [md`$3x^4 \to 3 \cdot 4x^3 = 12x^3$`, md`$-2x^2 \to -4x$`, md`$5x \to 5$ und $-7 \to 0$`, md`$f'(x) = 12x^3 - 4x + 5$`],
});
b.exercise(abl, {
  title: 'Steigung an einer Stelle', prompt: md`Bestimme die Steigung von $f(x) = x^3 - 2x$ an der Stelle $x = 2$.`, mode: 'number', answer: '10', difficulty: 2,
  hints: ['Bilde zuerst die Ableitung.', md`$f'(x) = 3x^2 - 2$`, md`Setze $x = 2$ ein.`],
  solution: [md`$f'(x) = 3x^2 - 2$`, md`$f'(2) = 3 \cdot 4 - 2 = 10$`],
});
b.exercise(abl, {
  title: 'Waagerechte Tangente', prompt: md`An welcher Stelle hat $f(x) = x^2 - 6x + 1$ eine waagerechte Tangente?`, mode: 'equation', answer: 'x = 3', difficulty: 2,
  hints: [md`Waagerechte Tangente bedeutet $f'(x) = 0$.`, md`$f'(x) = 2x - 6$`, md`Löse $2x - 6 = 0$.`],
  solution: [md`$f'(x) = 2x - 6$`, md`$2x - 6 = 0 \quad | +6$`, md`$2x = 6 \quad | :2$`, md`$x = 3$`],
});
b.exercise(abl, {
  title: 'Kettenregel', prompt: md`Leite $f(x) = (x^2 + 1)^3$ mit der Kettenregel ab.`, mode: 'expr', answer: '6x(x^2+1)^2', difficulty: 3,
  hints: [md`Äußere Funktion: $u^3$, innere Funktion: $x^2 + 1$.`, md`Äußere Ableitung: $3(x^2 + 1)^2$, innere Ableitung: $2x$.`],
  solution: [md`Äußere Ableitung: $3(x^2+1)^2$`, md`Innere Ableitung: $2x$`, md`$f'(x) = 3(x^2+1)^2 \cdot 2x = 6x(x^2+1)^2$`],
});

const kd = b.topic('Kurvendiskussion', {
  parent: analysis,
  content: [
    md`# Ziel der Kurvendiskussion
Bei einer Kurvendiskussion untersuchst du eine Funktion so gründlich, dass du ihren Graphen ohne Wertetabelle skizzieren kannst. Dazu bestimmst du Schritt für Schritt die **besonderen Punkte**.

1. **Definitionsbereich:** Für welche $x$ ist $f$ definiert?
2. **Symmetrie:** Achsensymmetrisch, wenn $f(-x) = f(x)$; punktsymmetrisch zum Ursprung, wenn $f(-x) = -f(x)$.
3. **Nullstellen:** Löse $f(x) = 0$.
4. **Extrempunkte:** Löse $f'(x) = 0$ und prüfe mit $f''(x)$.
5. **Wendepunkte:** Löse $f''(x) = 0$ und prüfe den Vorzeichenwechsel.
6. **Verhalten im Unendlichen:** Was passiert für $x \to \pm\infty$?

# Extrempunkte
> Merke: Notwendige Bedingung $f'(x_0) = 0$. Hinreichend: Ist zusätzlich $f''(x_0) < 0$, liegt ein **Hochpunkt** vor; ist $f''(x_0) > 0$, ein **Tiefpunkt**.

! Beispiel: $f(x) = x^3 - 3x$
Ableitungen: $f'(x) = 3x^2 - 3$ und $f''(x) = 6x$.
Aus $3x^2 - 3 = 0$ folgt $x = 1$ oder $x = -1$.
$f''(1) = 6 > 0$, also Tiefpunkt $T(1 \mid -2)$. $f''(-1) = -6 < 0$, also Hochpunkt $H(-1 \mid 2)$.
Aus $f''(x) = 6x = 0$ folgt der Wendepunkt $W(0 \mid 0)$.`,
    { visual: 'function-plot', params: { fn: 'x^3 - 3x', analysis: true, tangent: false, xmin: -3, xmax: 3, ymin: -4, ymax: 4 }, caption: 'Besondere Punkte werden automatisch berechnet. Gib eigene Funktionen ein und vergleiche.' },
    md`# Wendepunkte
An einem Wendepunkt ändert der Graph seine **Krümmung**: von einer Rechtskurve in eine Linkskurve oder umgekehrt. Dort ist die Steigung lokal am größten oder am kleinsten.

> Tipp: Beim Autofahren auf einer S-Kurve ist der Wendepunkt genau die Stelle, an der du das Lenkrad von links nach rechts umlenkst.

+ Ausführlich: Warum reicht f′(x) = 0 nicht?
Die Funktion $f(x) = x^3$ hat bei $x = 0$ eine waagerechte Tangente, denn $f'(0) = 0$. Trotzdem ist dort kein Extrempunkt, sondern ein **Sattelpunkt**: Der Graph steigt vorher und nachher. Deshalb braucht man die hinreichende Bedingung über $f''$ oder einen Vorzeichenwechsel von $f'$.`,
    { visual: 'function-plot', params: { fn: 'a*x^3 + b*x^2 + c*x', params: { a: { min: -1, max: 1, step: 0.1, value: 0.5 }, b: { min: -3, max: 3, step: 0.1, value: 0 }, c: { min: -4, max: 4, step: 0.1, value: -2 } }, analysis: true, editable: false, xmin: -4, xmax: 4, ymin: -6, ymax: 6 }, caption: 'Verändere die Parameter a, b und c und beobachte, wie sich Hoch-, Tief- und Wendepunkte verschieben.' },
    md`= Zusammenfassung
- Extrempunkte: $f'(x) = 0$ und $f''(x) \neq 0$ (negativ = Hochpunkt, positiv = Tiefpunkt).
- Wendepunkte: $f''(x) = 0$ mit Vorzeichenwechsel von $f''$.
- Symmetrie und Verhalten im Unendlichen helfen beim Skizzieren.`,
  ],
});

b.single(kd, 'Welche Bedingung ist notwendig für einen Extrempunkt bei $x_0$?', [md`$f'(x_0) = 0$`, md`$f(x_0) = 0$`, md`$f''(x_0) = 0$`, md`$f'(x_0) > 0$`], 0, 'An Hoch- und Tiefpunkten ist die Tangente waagerecht, also die Steigung null.', 1);
b.single(kd, md`Es gilt $f'(2) = 0$ und $f''(2) = -4$. Was liegt bei $x = 2$ vor?`, ['Ein Hochpunkt', 'Ein Tiefpunkt', 'Ein Wendepunkt', 'Eine Nullstelle'], 0, md`Negative zweite Ableitung bedeutet Rechtskrümmung – der Graph hat dort ein Maximum.`, 2);
b.tf(kd, md`Der Graph von $f(x) = x^4 - 2x^2$ ist achsensymmetrisch zur y-Achse.`, true, md`Nur gerade Exponenten: $f(-x) = f(x)$.`, 1);
b.tf(kd, md`$f(x) = x^3$ hat bei $x = 0$ einen Tiefpunkt.`, false, md`Dort ist ein Sattelpunkt: $f'(0) = 0$, aber $f'$ wechselt das Vorzeichen nicht.`, 2);
b.input(kd, md`Bestimme die x-Koordinate des Tiefpunkts von $f(x) = x^2 - 4x + 1$.`, ['2'], 'number', md`$f'(x) = 2x - 4 = 0 \Rightarrow x = 2$; $f''(x) = 2 > 0$ → Tiefpunkt.`, 2);
b.input(kd, md`Bei welcher x-Stelle hat $f(x) = x^3 - 6x^2$ einen Wendepunkt?`, ['2'], 'number', md`$f''(x) = 6x - 12 = 0 \Rightarrow x = 2$.`, 3);
b.multi(kd, md`Welche Funktionen sind punktsymmetrisch zum Ursprung?`, [md`$f(x) = x^3 - x$`, md`$f(x) = x^2 + 1$`, md`$f(x) = \sin x$`, md`$f(x) = x^5$`], [0, 2, 3], md`Punktsymmetrie: $f(-x) = -f(x)$ – das gilt bei Funktionen mit nur ungeraden Exponenten und beim Sinus.`, 2);
b.single(kd, md`Wie verhält sich $f(x) = -2x^3 + x$ für $x \to +\infty$?`, ['$f(x) \to -\infty$', '$f(x) \to +\infty$', '$f(x) \to 0$', '$f(x) \to 1$'], 0, md`Der Term mit dem höchsten Exponenten bestimmt das Verhalten: $-2x^3 \to -\infty$.`, 2);

b.cardsFrom(kd, [
  ['Notwendige Bedingung für Extrempunkte', md`$f'(x_0) = 0$`],
  ['Hinreichende Bedingung für einen Hochpunkt', md`$f'(x_0) = 0$ und $f''(x_0) < 0$`],
  ['Hinreichende Bedingung für einen Tiefpunkt', md`$f'(x_0) = 0$ und $f''(x_0) > 0$`],
  ['Bedingung für einen Wendepunkt', md`$f''(x_0) = 0$ und Vorzeichenwechsel von $f''$ (bzw. $f'''(x_0) \neq 0$)`],
  ['Achsensymmetrie zur y-Achse', md`$f(-x) = f(x)$`],
  ['Punktsymmetrie zum Ursprung', md`$f(-x) = -f(x)$`],
]);

b.exercise(kd, {
  title: 'Extrempunkte bestimmen', prompt: md`Bestimme die x-Stellen der Extrempunkte von $f(x) = x^3 - 3x$. (Mehrere Lösungen mit ; trennen)`, mode: 'equation', answer: 'x = -1; x = 1', difficulty: 2,
  hints: [md`Setze $f'(x) = 0$.`, md`$f'(x) = 3x^2 - 3$`, md`$3x^2 = 3 \Rightarrow x^2 = 1$`],
  solution: [md`$f'(x) = 3x^2 - 3 = 0$`, md`$x^2 = 1$`, md`$x_1 = -1$, $x_2 = 1$`, md`$f''(-1) = -6 < 0$ → Hochpunkt, $f''(1) = 6 > 0$ → Tiefpunkt`],
});
b.exercise(kd, {
  title: 'y-Wert des Hochpunkts', prompt: md`Der Hochpunkt von $f(x) = -x^2 + 4x + 1$ liegt bei $x = 2$. Berechne seinen y-Wert.`, mode: 'number', answer: '5', difficulty: 1,
  hints: [md`Setze $x = 2$ in $f(x)$ ein.`],
  solution: [md`$f(2) = -4 + 8 + 1 = 5$`, md`Hochpunkt $H(2 \mid 5)$`],
});
b.exercise(kd, {
  title: 'Wendestelle', prompt: md`Bestimme die Wendestelle von $f(x) = x^3 + 3x^2 - 2$.`, mode: 'equation', answer: 'x = -1', difficulty: 3,
  hints: [md`Bilde die zweite Ableitung.`, md`$f'(x) = 3x^2 + 6x$, $f''(x) = 6x + 6$`],
  solution: [md`$f''(x) = 6x + 6 = 0$`, md`$6x = -6$`, md`$x = -1$; $f'''(x) = 6 \neq 0$ → Wendestelle`],
});

const integ = b.topic('Integrale', {
  parent: analysis,
  content: [
    md`# Fläche unter einem Graphen
Das bestimmte Integral $\int_a^b f(x)\,dx$ misst die **orientierte Fläche** zwischen dem Graphen von $f$ und der x-Achse im Intervall von $a$ bis $b$. Flächen unterhalb der x-Achse zählen dabei negativ.

Man kann diese Fläche annähern, indem man sie mit schmalen **Rechtecken** füllt. Je mehr Rechtecke, desto genauer – im Grenzfall erhält man den exakten Wert.`,
    { visual: 'riemann', params: { fn: '0.5x^2 + 1', a: 0, b: 3 }, caption: 'Erhöhe die Anzahl der Rechtecke: Die Summe nähert sich dem exakten Integral (hier 7,5).' },
    md`# Stammfunktionen
Eine Funktion $F$ heißt **Stammfunktion** von $f$, wenn $F'(x) = f(x)$ gilt. Integrieren ist also das Umkehren des Ableitens.

$$ \int x^n\,dx = \frac{x^{n+1}}{n+1} + C \quad (n \neq -1) || Potenzregel für Stammfunktionen $$

> Merke: Hauptsatz der Differential- und Integralrechnung: $\int_a^b f(x)\,dx = F(b) - F(a)$.

! Beispiel: Fläche unter einer Parabel
Gesucht ist $\int_0^3 (0{,}5x^2 + 1)\,dx$.
Eine Stammfunktion ist $F(x) = \frac{1}{6}x^3 + x$.
$F(3) - F(0) = 4{,}5 + 3 - 0 = 7{,}5$ Flächeneinheiten.

> Achtung: Liegt ein Teil der Fläche unter der x-Achse, musst du für den Flächeninhalt die Nullstellen bestimmen und die Teilflächen einzeln mit Betrag addieren.

= Zusammenfassung
- Das Integral ist der Grenzwert von Rechtecksummen.
- $F$ ist Stammfunktion von $f$, wenn $F' = f$.
- Bestimmtes Integral: $F(b) - F(a)$.`,
  ],
});

b.single(integ, md`Was ist eine Stammfunktion von $f(x) = 2x$?`, ['$F(x) = x^2$', '$F(x) = 2$', '$F(x) = 2x^2$', '$F(x) = x$'], 0, md`Prüfe durch Ableiten: $(x^2)' = 2x$.`, 1);
b.input(integ, md`Berechne $\int_0^2 3x^2\,dx$.`, ['8'], 'number', md`Stammfunktion $x^3$: $2^3 - 0^3 = 8$.`, 2);
b.tf(integ, md`Liegt der Graph im ganzen Intervall unterhalb der x-Achse, ist das bestimmte Integral negativ.`, true, 'Flächen unter der x-Achse werden beim bestimmten Integral negativ gezählt.', 2);
b.input(integ, md`Gib eine Stammfunktion von $f(x) = 4x^3$ an (ohne $+C$).`, ['x^4'], 'expr', md`$(x^4)' = 4x^3$.`, 1);
b.single(integ, 'Was besagt der Hauptsatz der Differential- und Integralrechnung?', [md`$\int_a^b f(x)\,dx = F(b) - F(a)$`, md`$f'(x) = F(x)$`, md`$\int_a^b f(x)\,dx = f(b) - f(a)$`, 'Jede Funktion ist integrierbar'], 0, 'Man berechnet ein bestimmtes Integral mit einer Stammfunktion an den Grenzen.', 2);
b.input(integ, md`Berechne $\int_1^3 (2x + 1)\,dx$.`, ['10'], 'number', md`$F(x) = x^2 + x$: $F(3) - F(1) = 12 - 2 = 10$.`, 2);
b.multi(integ, 'Welche Funktionen sind Stammfunktionen von $f(x) = \\cos x$?', [md`$\sin x$`, md`$\sin x + 5$`, md`$-\sin x$`, md`$\cos x$`], [0, 1], 'Stammfunktionen unterscheiden sich nur um eine Konstante C.', 3);

b.cardsFrom(integ, [
  ['Was ist eine Stammfunktion?', md`Eine Funktion $F$ mit $F'(x) = f(x)$`],
  [md`Stammfunktion von $x^n$`, md`$\frac{x^{n+1}}{n+1} + C$ (für $n \neq -1$)`],
  ['Hauptsatz', md`$\int_a^b f(x)\,dx = F(b) - F(a)$`],
  [md`Stammfunktion von $\frac{1}{x}$`, md`$\ln|x| + C$`],
  [md`Stammfunktion von $e^x$`, md`$e^x + C$`],
]);
b.exercise(integ, {
  title: 'Bestimmtes Integral', prompt: md`Berechne $\int_0^3 (0{,}5x^2 + 1)\,dx$.`, mode: 'number', answer: '7.5', difficulty: 2,
  hints: ['Bestimme zuerst eine Stammfunktion.', md`$F(x) = \frac{1}{6}x^3 + x$`, md`Berechne $F(3) - F(0)$.`],
  solution: [md`$F(x) = \frac{1}{6}x^3 + x$`, md`$F(3) = 4{,}5 + 3 = 7{,}5$`, md`$F(0) = 0$`, md`Integral $= 7{,}5$`],
});
b.exercise(integ, {
  title: 'Stammfunktion', prompt: md`Bestimme eine Stammfunktion von $f(x) = 6x^2 - 4x + 3$ (ohne $+C$).`, mode: 'expr', answer: '2x^3 - 2x^2 + 3x', difficulty: 2,
  hints: ['Integriere jeden Summanden einzeln.', md`$6x^2 \to 2x^3$`],
  solution: [md`$6x^2 \to \frac{6}{3}x^3 = 2x^3$`, md`$-4x \to -2x^2$`, md`$3 \to 3x$`, md`$F(x) = 2x^3 - 2x^2 + 3x$`],
});

// ================= Trigonometrie =================
const trig = b.topic('Trigonometrie', {
  content: [
    md`# Sinus und Kosinus am Einheitskreis
Am **Einheitskreis** (Radius 1) entspricht jeder Winkel $\alpha$ einem Punkt $P$ auf dem Kreis. Seine x-Koordinate ist $\cos \alpha$, seine y-Koordinate ist $\sin \alpha$.`,
    { visual: 'unit-circle', caption: 'Drehe den Winkel und beobachte, wie aus der Kreisbewegung die Sinuskurve entsteht.' },
    md`> Merke: $\sin^2 \alpha + \cos^2 \alpha = 1$ – das folgt direkt aus dem Satz des Pythagoras am Einheitskreis.

# Im rechtwinkligen Dreieck
- $\sin \alpha = \frac{\text{Gegenkathete}}{\text{Hypotenuse}}$
- $\cos \alpha = \frac{\text{Ankathete}}{\text{Hypotenuse}}$
- $\tan \alpha = \frac{\text{Gegenkathete}}{\text{Ankathete}}$

! Beispiel: Höhe eines Baumes
Du stehst 20 m von einem Baum entfernt und siehst die Spitze unter einem Winkel von 35°. Dann gilt $h = 20 \cdot \tan 35° \approx 14$ m.

# Bogenmaß
Neben dem Gradmaß gibt es das **Bogenmaß**: Es ist die Länge des Bogens am Einheitskreis. Ein Vollkreis hat $360° = 2\pi$. Umrechnung: $x = \frac{\alpha}{180°} \cdot \pi$.

= Zusammenfassung
- Am Einheitskreis: $P(\cos \alpha \mid \sin \alpha)$.
- Im Dreieck: Merksatz „GAGA HHAA“ – Gegenkathete/Ankathete zu Hypotenuse.
- $180° = \pi$ im Bogenmaß.`,
  ],
});
b.single(trig, md`Welchen Wert hat $\sin 90°$?`, ['$1$', '$0$', '$-1$', '$0{,}5$'], 0, 'Bei 90° liegt der Punkt ganz oben auf dem Einheitskreis: (0 | 1).', 1);
b.single(trig, md`Welchen Wert hat $\cos 180°$?`, ['$-1$', '$0$', '$1$', '$0{,}5$'], 0, 'Bei 180° liegt der Punkt bei (−1 | 0).', 1);
b.input(trig, 'Wie viel Grad entsprechen dem Bogenmaß $\\pi$?', ['180'], 'number', md`$\pi$ entspricht dem halben Kreis, also 180°.`, 1);
b.tf(trig, md`Für jeden Winkel gilt $\sin^2 \alpha + \cos^2 \alpha = 1$.`, true, 'Satz des Pythagoras am Einheitskreis.', 2);
b.single(trig, 'In einem rechtwinkligen Dreieck ist $\\sin \\alpha$ gleich …', ['Gegenkathete durch Hypotenuse', 'Ankathete durch Hypotenuse', 'Gegenkathete durch Ankathete', 'Hypotenuse durch Gegenkathete'], 0, 'Merksatz GAGA HHAA: Sinus = G/H, Kosinus = A/H, Tangens = G/A.', 1);
b.input(trig, md`Ein Dreieck hat eine Hypotenuse von 10 cm und $\alpha = 30°$. Wie lang ist die Gegenkathete (in cm)?`, ['5'], 'number', md`$10 \cdot \sin 30° = 10 \cdot 0{,}5 = 5$.`, 2);
b.cardsFrom(trig, [
  ['sin α im Dreieck', 'Gegenkathete / Hypotenuse'],
  ['cos α im Dreieck', 'Ankathete / Hypotenuse'],
  ['tan α im Dreieck', 'Gegenkathete / Ankathete'],
  [md`$\sin 30°$`, md`$0{,}5$`],
  ['360° im Bogenmaß', md`$2\pi$`],
]);

// ================= Lineare Algebra =================
const la = b.topic('Lineare Algebra', { description: 'Vektoren, Matrizen und lineare Abbildungen.' });
const vek = b.topic('Vektoren', {
  parent: la,
  content: [
    md`# Was ist ein Vektor?
Ein **Vektor** beschreibt eine Verschiebung mit **Richtung** und **Länge**. In der Ebene schreibt man ihn mit zwei Koordinaten, z. B. $\vec{a} = \begin{pmatrix} 3 \\ 1 \end{pmatrix}$: drei nach rechts, eins nach oben.

# Rechnen mit Vektoren
- **Addition:** koordinatenweise. Geometrisch hängt man die Pfeile aneinander.
- **Vielfaches:** $k \cdot \vec{a}$ streckt den Pfeil um den Faktor $k$.
- **Betrag (Länge):** $|\vec{a}| = \sqrt{a_1^2 + a_2^2}$
- **Skalarprodukt:** $\vec{a} \cdot \vec{b} = a_1 b_1 + a_2 b_2$`,
    { visual: 'vector-add', caption: 'Ziehe die Pfeilspitzen von a und b. Die Summe a + b ist die Diagonale des Parallelogramms.' },
    md`> Merke: Ist das Skalarprodukt null, stehen die Vektoren **senkrecht** (orthogonal) zueinander.

! Beispiel: Kräfte addieren
Zwei Personen ziehen an einem Schlitten: eine mit $\begin{pmatrix} 3 \\ 1 \end{pmatrix}$, die andere mit $\begin{pmatrix} 1 \\ 2 \end{pmatrix}$ (in 100 N). Die Gesamtkraft ist $\begin{pmatrix} 4 \\ 3 \end{pmatrix}$ mit Betrag $\sqrt{16 + 9} = 5$, also 500 N.

= Zusammenfassung
- Vektoren werden koordinatenweise addiert.
- Länge über den Satz des Pythagoras.
- Skalarprodukt null bedeutet orthogonal.`,
  ],
});
b.input(vek, md`Berechne den Betrag von $\vec{a} = \begin{pmatrix} 3 \\ 4 \end{pmatrix}$.`, ['5'], 'number', md`$\sqrt{3^2 + 4^2} = \sqrt{25} = 5$.`, 1);
b.single(vek, md`Was ist $\begin{pmatrix} 2 \\ -1 \end{pmatrix} + \begin{pmatrix} 1 \\ 4 \end{pmatrix}$?`, [md`$\begin{pmatrix} 3 \\ 3 \end{pmatrix}$`, md`$\begin{pmatrix} 2 \\ -4 \end{pmatrix}$`, md`$\begin{pmatrix} 3 \\ 5 \end{pmatrix}$`, md`$\begin{pmatrix} 1 \\ 3 \end{pmatrix}$`], 0, 'Koordinatenweise addieren: 2 + 1 = 3 und −1 + 4 = 3.', 1);
b.input(vek, md`Berechne das Skalarprodukt $\begin{pmatrix} 2 \\ 3 \end{pmatrix} \cdot \begin{pmatrix} 4 \\ -1 \end{pmatrix}$.`, ['5'], 'number', md`$2 \cdot 4 + 3 \cdot (-1) = 8 - 3 = 5$.`, 2);
b.tf(vek, md`Die Vektoren $\begin{pmatrix} 1 \\ 2 \end{pmatrix}$ und $\begin{pmatrix} -2 \\ 1 \end{pmatrix}$ stehen senkrecht aufeinander.`, true, md`Skalarprodukt: $1 \cdot (-2) + 2 \cdot 1 = 0$.`, 2);
b.cardsFrom(vek, [
  ['Betrag eines Vektors (2D)', md`$|\vec{a}| = \sqrt{a_1^2 + a_2^2}$`],
  ['Skalarprodukt (2D)', md`$\vec{a} \cdot \vec{b} = a_1 b_1 + a_2 b_2$`],
  ['Wann sind zwei Vektoren orthogonal?', 'Wenn ihr Skalarprodukt 0 ist.'],
]);
b.exercise(vek, {
  title: 'Länge der Summe', prompt: md`Gegeben: $\vec{a} = \begin{pmatrix} 3 \\ 1 \end{pmatrix}$, $\vec{b} = \begin{pmatrix} 1 \\ 2 \end{pmatrix}$. Berechne $|\vec{a} + \vec{b}|$.`, mode: 'number', answer: '5', difficulty: 2,
  hints: ['Addiere zuerst die Vektoren.', md`$\vec{a} + \vec{b} = \begin{pmatrix} 4 \\ 3 \end{pmatrix}$`],
  solution: [md`$\vec{a} + \vec{b} = \begin{pmatrix} 4 \\ 3 \end{pmatrix}$`, md`$|\vec{a} + \vec{b}| = \sqrt{16 + 9} = 5$`],
});

const mat = b.topic('Matrizen', {
  parent: la,
  content: [
    md`# Matrizen als Abbildungen
Eine $2 \times 2$-Matrix $A = \begin{pmatrix} a & b \\ c & d \end{pmatrix}$ verwandelt jeden Vektor in einen neuen Vektor: $A \cdot \begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} ax + by \\ cx + dy \end{pmatrix}$.

> Merke: Die **Spalten** der Matrix sind die Bilder der Einheitsvektoren. Die erste Spalte zeigt, wohin $\vec{e}_1$ wandert, die zweite, wohin $\vec{e}_2$ wandert.`,
    { visual: 'matrix-transform', caption: 'Verändere die Einträge oder wähle eine Vorlage. Das gelbe Quadrat zeigt, wie Flächen verzerrt werden.' },
    md`# Determinante
Die **Determinante** $\det A = ad - bc$ gibt an, um welchen Faktor Flächen vergrößert werden. Ist sie null, wird die Ebene auf eine Gerade zusammengedrückt – die Matrix ist dann **nicht umkehrbar**.

! Beispiel: Drehung um 90°
$A = \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$ dreht jeden Vektor um 90° gegen den Uhrzeigersinn. Ihre Determinante ist $0 \cdot 0 - (-1) \cdot 1 = 1$: Flächen bleiben gleich groß.

= Zusammenfassung
- Matrix mal Vektor: Zeile mal Spalte.
- Spalten = Bilder der Einheitsvektoren.
- $\det A = ad - bc$ ist der Flächenfaktor.`,
  ],
});
b.input(mat, md`Berechne $\det \begin{pmatrix} 3 & 1 \\ 2 & 4 \end{pmatrix}$.`, ['10'], 'number', md`$3 \cdot 4 - 1 \cdot 2 = 10$.`, 1);
b.single(mat, md`Was ergibt $\begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix} \cdot \begin{pmatrix} 3 \\ 1 \end{pmatrix}$?`, [md`$\begin{pmatrix} 5 \\ 1 \end{pmatrix}$`, md`$\begin{pmatrix} 3 \\ 2 \end{pmatrix}$`, md`$\begin{pmatrix} 4 \\ 1 \end{pmatrix}$`, md`$\begin{pmatrix} 3 \\ 7 \end{pmatrix}$`], 0, md`Erste Zeile: $1 \cdot 3 + 2 \cdot 1 = 5$; zweite Zeile: $0 \cdot 3 + 1 \cdot 1 = 1$.`, 2);
b.tf(mat, 'Eine Matrix mit Determinante 0 ist umkehrbar.', false, 'Bei det = 0 gehen Informationen verloren (Fläche wird 0) – keine Umkehrung möglich.', 2);
b.cardsFrom(mat, [
  ['Determinante einer 2×2-Matrix', md`$\det\begin{pmatrix} a & b \\ c & d \end{pmatrix} = ad - bc$`],
  ['Was zeigen die Spalten einer Abbildungsmatrix?', 'Die Bilder der Einheitsvektoren.'],
]);

// ================= Wahrscheinlichkeit =================
const ws = b.topic('Wahrscheinlichkeitsrechnung', { description: 'Zufall berechenbar machen.' });
const lap = b.topic('Grundbegriffe & Laplace', {
  parent: ws,
  content: [
    md`# Zufallsexperimente
Ein **Zufallsexperiment** hat mehrere mögliche Ergebnisse, und man kann nicht vorhersagen, welches eintritt. Alle möglichen Ergebnisse bilden die **Ergebnismenge** $\Omega$, z. B. beim Würfeln $\Omega = \{1, 2, 3, 4, 5, 6\}$. Ein **Ereignis** ist eine Teilmenge davon, etwa „gerade Zahl“ $= \{2, 4, 6\}$.

# Laplace-Experimente
Sind alle Ergebnisse **gleich wahrscheinlich**, gilt die Laplace-Formel:

$$ P(E) = \frac{\text{Anzahl günstiger Ergebnisse}}{\text{Anzahl möglicher Ergebnisse}} || Laplace-Wahrscheinlichkeit $$

! Beispiel: Gerade Augenzahl
Beim Würfeln gibt es 3 günstige von 6 möglichen Ergebnissen: $P = \frac{3}{6} = 0{,}5$.

# Gesetz der großen Zahlen
Wiederholt man ein Experiment sehr oft, nähert sich die **relative Häufigkeit** der Wahrscheinlichkeit an. Probiere es aus!`,
    { visual: 'dice-sim', params: { dice: 1 }, caption: 'Würfle 1000-mal: Die Balken nähern sich der gelben Linie (1/6).' },
    md`> Achtung: Bei der Augensumme zweier Würfel sind die Summen **nicht** gleich wahrscheinlich. Die 7 kommt am häufigsten vor (6 von 36 Möglichkeiten), die 2 und die 12 nur je einmal.

+ Ausführlich: Gegenereignis
Oft ist es einfacher, das Gegenteil zu berechnen: $P(\bar{E}) = 1 - P(E)$. Die Wahrscheinlichkeit, bei zwei Würfen **mindestens eine** Sechs zu würfeln, ist $1 - \left(\frac{5}{6}\right)^2 = \frac{11}{36} \approx 30{,}6\,\%$.

= Zusammenfassung
- Laplace: günstige durch mögliche Ergebnisse.
- Relative Häufigkeiten stabilisieren sich bei vielen Versuchen.
- Gegenereignis: $P(\bar{E}) = 1 - P(E)$.`,
  ],
});
b.single(lap, 'Wie groß ist die Wahrscheinlichkeit, mit einem fairen Würfel eine Zahl größer als 4 zu würfeln?', ['$\\frac{1}{3}$', '$\\frac{1}{2}$', '$\\frac{1}{6}$', '$\\frac{2}{3}$'], 0, 'Günstig sind 5 und 6, also 2 von 6 = 1/3.', 1);
b.input(lap, 'Wie viele Möglichkeiten gibt es, mit zwei Würfeln die Augensumme 7 zu erzielen?', ['6'], 'number', '(1,6), (2,5), (3,4), (4,3), (5,2), (6,1).', 2);
b.tf(lap, 'Nach fünfmal „Kopf“ beim Münzwurf ist „Zahl“ im nächsten Wurf wahrscheinlicher.', false, 'Die Münze hat kein Gedächtnis – jeder Wurf ist unabhängig, P bleibt 0,5 (Spielerfehlschluss).', 1);
b.input(lap, md`Wie groß ist die Wahrscheinlichkeit für mindestens eine Sechs bei zwei Würfen? (Dezimalzahl, 3 Nachkommastellen)`, ['0.306'], 'number', md`$1 - (5/6)^2 = 11/36 \approx 0{,}306$.`, 3, 0.002);
b.single(lap, 'Was beschreibt das Gesetz der großen Zahlen?', ['Relative Häufigkeiten nähern sich bei vielen Versuchen der Wahrscheinlichkeit an', 'Seltene Ereignisse werden irgendwann häufiger', 'Nach vielen Misserfolgen kommt ein Erfolg', 'Große Zahlen sind wahrscheinlicher'], 0, 'Über viele Wiederholungen stabilisiert sich die relative Häufigkeit.', 1);
b.cardsFrom(lap, [
  ['Laplace-Formel', 'P(E) = Anzahl günstiger / Anzahl möglicher Ergebnisse'],
  ['Gegenereignis', md`$P(\bar{E}) = 1 - P(E)$`],
  ['Ergebnismenge Ω', 'Menge aller möglichen Ergebnisse eines Zufallsexperiments'],
]);
b.exercise(lap, {
  title: 'Karten ziehen', prompt: 'Aus einem Skatblatt (32 Karten, davon 8 Herz) wird eine Karte gezogen. Wie groß ist die Wahrscheinlichkeit für Herz? (als Dezimalzahl)', mode: 'number', answer: '0.25', difficulty: 1,
  hints: ['Laplace: günstige durch mögliche Ergebnisse.'],
  solution: ['P(Herz) = 8 / 32', '= 1/4 = 0,25'],
});

const baum = b.topic('Baumdiagramme & Pfadregeln', {
  parent: ws,
  content: [
    md`# Mehrstufige Zufallsexperimente
Läuft ein Experiment in mehreren Stufen ab (z. B. zweimal aus einer Urne ziehen), stellt man es mit einem **Baumdiagramm** dar. An jedem Ast steht die Wahrscheinlichkeit für diesen Schritt.

1. **Pfadregel (Produktregel):** Die Wahrscheinlichkeit eines Pfades ist das **Produkt** der Wahrscheinlichkeiten entlang des Pfades.
2. **Summenregel:** Die Wahrscheinlichkeit eines Ereignisses ist die **Summe** der Wahrscheinlichkeiten aller zugehörigen Pfade.`,
    { visual: 'probability-tree', params: { red: 3, blue: 2 }, caption: 'Wechsle zwischen „mit“ und „ohne Zurücklegen“ und beobachte, wie sich die Wahrscheinlichkeiten der zweiten Stufe ändern.' },
    md`! Beispiel: Zwei rote Kugeln
Eine Urne enthält 3 rote und 2 blaue Kugeln. Ohne Zurücklegen gilt: $P(\text{rot, rot}) = \frac{3}{5} \cdot \frac{2}{4} = \frac{6}{20} = 0{,}3$.

> Tipp: Kontrolle – die Summe aller Pfadwahrscheinlichkeiten muss immer 1 ergeben.

= Zusammenfassung
- Entlang eines Pfades multiplizieren.
- Mehrere Pfade eines Ereignisses addieren.
- Ohne Zurücklegen ändern sich die Wahrscheinlichkeiten in der zweiten Stufe.`,
  ],
});
b.input(baum, md`Urne mit 3 roten und 2 blauen Kugeln, zweimal ziehen **mit** Zurücklegen. Wie groß ist $P(\text{rot, rot})$?`, ['0.36'], 'number', md`$\frac{3}{5} \cdot \frac{3}{5} = \frac{9}{25} = 0{,}36$.`, 2);
b.single(baum, 'Was besagt die Pfadregel?', ['Wahrscheinlichkeiten entlang eines Pfades werden multipliziert', 'Wahrscheinlichkeiten entlang eines Pfades werden addiert', 'Alle Pfade sind gleich wahrscheinlich', 'Man nimmt immer den längsten Pfad'], 0, 'Produktregel: entlang des Pfades multiplizieren.', 1);
b.input(baum, md`Gleiche Urne (3 rot, 2 blau) **ohne** Zurücklegen: Wie groß ist die Wahrscheinlichkeit für genau eine rote Kugel?`, ['0.6'], 'number', md`$P(rb) + P(br) = \frac{3}{5}\cdot\frac{2}{4} + \frac{2}{5}\cdot\frac{3}{4} = 0{,}3 + 0{,}3 = 0{,}6$.`, 3);
b.tf(baum, 'Die Summe der Wahrscheinlichkeiten aller Pfade eines Baumdiagramms ist 1.', true, 'Irgendein Ergebnis tritt immer ein.', 1);
b.cardsFrom(baum, [
  ['Pfadregel (Produktregel)', 'Wahrscheinlichkeiten entlang eines Pfades multiplizieren'],
  ['Summenregel', 'Wahrscheinlichkeiten aller Pfade eines Ereignisses addieren'],
]);

export default b.build(
  { id: 'subj-mathematik', name: 'Mathematik', icon: 'sigma', color: '#8b6cff', description: 'Analysis, Trigonometrie, Lineare Algebra, Stochastik', lang: 'de-DE' },
  1,
);
