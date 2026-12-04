// Beispielinhalte Informatik.
import { PackBuilder, md } from './builder';

const b = new PackBuilder('informatik', 'subj-informatik');

// ================= Zahlensysteme =================
const zs = b.topic('Zahlensysteme', {
  content: [
    md`# Warum Binärzahlen?
Computer speichern alles mit **zwei Zuständen**: Strom an oder aus, 1 oder 0. Eine solche Stelle heißt **Bit**. Acht Bits ergeben ein **Byte**.

Im Binärsystem hat jede Stelle den doppelten Wert der Stelle rechts daneben: 1, 2, 4, 8, 16, 32, 64, 128.`,
    { visual: 'binary-bits', caption: 'Schalte Bits an und aus. Mit 8 Bit lassen sich die Zahlen 0 bis 255 darstellen.' },
    md`! Beispiel: 1011 ins Dezimalsystem
$1011_2 = 1 \cdot 8 + 0 \cdot 4 + 1 \cdot 2 + 1 \cdot 1 = 11$

# Dezimal nach Binär
1. Teile die Zahl durch 2 und notiere den Rest.
2. Teile das Ergebnis wieder durch 2 und notiere den Rest.
3. Wiederhole, bis das Ergebnis 0 ist.
4. Lies die Reste **von unten nach oben**.

# Hexadezimalsystem
Das Hexadezimalsystem hat 16 Ziffern: 0–9 und A–F (A = 10 … F = 15). Eine Hex-Ziffer fasst genau **4 Bit** zusammen. Deshalb schreibt man Bytes gern hexadezimal, z. B. Farben in HTML: \`#FF8800\`.

> Merke: 1 Byte = 8 Bit = 2 Hex-Ziffern. Der größte Wert eines Bytes ist $255 = 11111111_2 = FF_{16}$.

= Zusammenfassung
- Binär: Stellenwerte sind Zweierpotenzen.
- Dezimal → Binär: fortgesetzt durch 2 teilen, Reste rückwärts lesen.
- Hex: 4 Bit pro Ziffer, Ziffern 0–9 und A–F.`,
  ],
});
b.input(zs, 'Welcher Dezimalzahl entspricht die Binärzahl 1101?', ['13'], 'number', '8 + 4 + 0 + 1 = 13.', 1);
b.input(zs, 'Schreibe die Dezimalzahl 10 als Binärzahl.', ['1010'], 'text', '10 = 8 + 2 → 1010.', 1);
b.single(zs, 'Wie viele verschiedene Werte kann ein Byte darstellen?', ['256', '255', '8', '128'], 0, '2⁸ = 256 Werte (0 bis 255).', 1);
b.input(zs, 'Welcher Dezimalzahl entspricht die Hexadezimalzahl 1F?', ['31'], 'number', '1 · 16 + 15 = 31.', 2);
b.tf(zs, 'Eine Hexadezimalziffer entspricht genau 4 Bit.', true, '16 = 2⁴ mögliche Werte pro Ziffer.', 1);
b.single(zs, 'Was ist 255 im Hexadezimalsystem?', ['FF', 'F0', '100', 'EE'], 0, '255 = 15 · 16 + 15 = FF.', 2);
b.cardsFrom(zs, [
  ['Bit', 'Kleinste Informationseinheit: 0 oder 1'],
  ['Byte', '8 Bit – Werte von 0 bis 255'],
  ['Hex-Ziffern', '0–9 und A–F (A = 10 … F = 15)'],
  ['Dezimal → Binär', 'Fortgesetzt durch 2 teilen, Reste von unten nach oben lesen'],
]);
b.exercise(zs, {
  title: 'Binär → Dezimal', prompt: 'Wandle die Binärzahl 101101 in eine Dezimalzahl um.', mode: 'number', answer: '45', difficulty: 1,
  hints: ['Stellenwerte von rechts: 1, 2, 4, 8, 16, 32.', 'Addiere die Stellenwerte, an denen eine 1 steht.'],
  solution: ['101101 = 32 + 0 + 8 + 4 + 0 + 1', '= 45'],
});
b.exercise(zs, {
  title: 'Dezimal → Binär', prompt: 'Wandle 37 in eine Binärzahl um.', mode: 'text', answer: '100101', difficulty: 2,
  hints: ['37 : 2 = 18 Rest 1', 'Teile weiter, bis 0 herauskommt, und lies die Reste rückwärts.'],
  solution: ['37 : 2 = 18 Rest 1', '18 : 2 = 9 Rest 0', '9 : 2 = 4 Rest 1', '4 : 2 = 2 Rest 0', '2 : 2 = 1 Rest 0', '1 : 2 = 0 Rest 1', 'Rückwärts gelesen: 100101'],
});

// ================= Python =================
const py = b.topic('Python', {
  content: [
    md`# Python – einfach starten
Python ist eine Programmiersprache mit sehr **gut lesbarer Syntax**. Blöcke werden nicht mit Klammern, sondern durch **Einrückung** markiert.

~~~python
name = "Lena"          # Variable vom Typ str
alter = 16              # int
groesse = 1.68          # float
ist_schueler = True     # bool

print(f"{name} ist {alter} Jahre alt.")
~~~

> Merke: In Python musst du keinen Datentyp angeben. Der Typ ergibt sich aus dem zugewiesenen Wert (dynamische Typisierung).

# Schleifen und Listen
Mit \`for\` durchläufst du alle Elemente einer Liste. Verfolge Schritt für Schritt, wie sich die Variablen verändern:`,
    {
      visual: 'code-stepper',
      params: {
        lang: 'python', title: 'Summe einer Liste berechnen',
        code: 'zahlen = [4, 7, 1]\nsumme = 0\nfor z in zahlen:\n    summe = summe + z\nprint("Summe:", summe)',
        steps: [
          { line: 1, vars: { zahlen: '[4, 7, 1]' }, note: 'Eine Liste mit drei Zahlen wird angelegt.' },
          { line: 2, vars: { zahlen: '[4, 7, 1]', summe: 0 }, note: 'Die Summe startet bei 0.' },
          { line: 3, vars: { zahlen: '[4, 7, 1]', summe: 0, z: 4 }, note: '1. Durchlauf: z bekommt das erste Element.' },
          { line: 4, vars: { zahlen: '[4, 7, 1]', summe: 4, z: 4 }, note: 'summe = 0 + 4' },
          { line: 3, vars: { zahlen: '[4, 7, 1]', summe: 4, z: 7 }, note: '2. Durchlauf: z = 7' },
          { line: 4, vars: { zahlen: '[4, 7, 1]', summe: 11, z: 7 }, note: 'summe = 4 + 7' },
          { line: 3, vars: { zahlen: '[4, 7, 1]', summe: 11, z: 1 }, note: '3. Durchlauf: z = 1' },
          { line: 4, vars: { zahlen: '[4, 7, 1]', summe: 12, z: 1 }, note: 'summe = 11 + 1' },
          { line: 3, vars: { zahlen: '[4, 7, 1]', summe: 12, z: 1 }, note: 'Keine Elemente mehr – die Schleife endet.' },
          { line: 5, vars: { zahlen: '[4, 7, 1]', summe: 12, z: 1 }, out: 'Summe: 12', note: 'Ausgabe des Ergebnisses.' },
        ],
      },
    },
    md`# Funktionen
Mit \`def\` definierst du eigene Funktionen. \`return\` gibt ein Ergebnis zurück.

~~~python
def quadrat(x):
    return x * x

for i in range(1, 4):
    print(i, quadrat(i))   # 1 1, 2 4, 3 9
~~~

> Achtung: \`range(1, 4)\` liefert 1, 2, 3 – die obere Grenze ist **nicht** enthalten.

= Zusammenfassung
- Einrückung bestimmt Blöcke.
- Dynamische Typen: int, float, str, bool, list, dict.
- \`for\` durchläuft Listen, \`range(a, b)\` endet vor b.
- Funktionen mit \`def\` und \`return\`.`,
  ],
});
b.single(py, 'Wie werden in Python Codeblöcke (z. B. der Schleifenkörper) gekennzeichnet?', ['Durch Einrückung', 'Durch geschweifte Klammern', 'Durch begin/end', 'Durch Semikolons'], 0, 'Python nutzt die Einrückung als Teil der Syntax.', 1);
b.input(py, md`Was gibt \`print(len([3, 8, 2, 5]))\` aus?`, ['4'], 'number', 'len liefert die Anzahl der Elemente.', 1);
b.single(py, md`Welche Zahlen liefert \`range(2, 6)\`?`, ['2, 3, 4, 5', '2, 3, 4, 5, 6', '3, 4, 5, 6', '2, 4, 6'], 0, 'Die obere Grenze ist exklusiv.', 1);
b.input(py, md`Was ist der Wert von \`7 // 2\` in Python?`, ['3'], 'number', '// ist die ganzzahlige Division (abgerundet).', 2);
b.input(py, md`Was ist der Wert von \`7 % 3\`?`, ['1'], 'number', '% liefert den Rest der Division: 7 = 2 · 3 + 1.', 2);
b.tf(py, md`In Python ist \`"5" + "3"\` gleich \`"53"\`.`, true, 'Strings werden mit + aneinandergehängt (Konkatenation).', 2);
b.multi(py, 'Welche Datentypen gibt es in Python standardmäßig?', ['int', 'str', 'list', 'char'], [0, 1, 2], 'Einen eigenen char-Typ gibt es nicht – ein Zeichen ist ein String der Länge 1.', 2);
b.input(py, md`Was gibt dieser Code aus?

\`x = 3\`
\`for i in range(3): x = x * 2\`
\`print(x)\``, ['24'], 'number', '3 → 6 → 12 → 24.', 3);
b.cardsFrom(py, [
  ['Python: Funktion definieren', md`\`def name(parameter):\` und Rückgabe mit \`return\``],
  [md`\`range(a, b)\``, 'Zahlen von a bis b−1'],
  [md`Unterschied \`/\` und \`//\``, md`\`/\` liefert float, \`//\` ganzzahlige Division`],
  ['Liste in Python', md`Geordnete, veränderbare Sammlung: \`[1, 2, 3]\``],
  ['Dictionary', md`Schlüssel-Wert-Paare: \`{"name": "Lena", "alter": 16}\``],
]);
b.exercise(py, {
  title: 'Ausgabe vorhersagen', prompt: md`Was gibt dieses Programm aus?

\`summe = 0\`
\`for i in range(1, 5):\`
\`    summe += i\`
\`print(summe)\``, mode: 'number', answer: '10', difficulty: 1,
  hints: ['range(1, 5) liefert 1, 2, 3, 4.', 'Addiere die Zahlen nacheinander.'],
  solution: ['i = 1 → summe = 1', 'i = 2 → summe = 3', 'i = 3 → summe = 6', 'i = 4 → summe = 10'],
});

// ================= Java =================
const java = b.topic('Java', {
  content: [
    md`# Objektorientierung mit Java
Java ist **objektorientiert** und **statisch typisiert**: Jede Variable hat einen festen Typ, und Programme bestehen aus **Klassen**.

> Merke: Eine **Klasse** ist der Bauplan, ein **Objekt** ist ein konkretes Exemplar nach diesem Bauplan. Aus der Klasse \`Auto\` können viele Auto-Objekte erzeugt werden.`,
    {
      code: `public class Konto {
    private double kontostand;          // Attribut (gekapselt)

    public Konto(double start) {        // Konstruktor
        kontostand = start;
    }

    public void einzahlen(double betrag) {
        if (betrag > 0) {
            kontostand += betrag;
        }
    }

    public double getKontostand() {     // Getter
        return kontostand;
    }
}`, lang: 'java', caption: 'Eine Klasse mit privatem Attribut, Konstruktor und Methoden.',
    },
    md`# Kapselung
Das Attribut \`kontostand\` ist **private**: Von außen kann niemand den Kontostand direkt verändern. Nur über die Methode \`einzahlen\` – und die prüft, ob der Betrag sinnvoll ist. Dieses Prinzip heißt **Kapselung** (Datenkapselung).

# Schleifen Schritt für Schritt
Die folgende Schleife berechnet die Fakultät $4! = 1 \cdot 2 \cdot 3 \cdot 4$:`,
    {
      visual: 'code-stepper',
      params: {
        lang: 'java', title: 'for-Schleife: Fakultät',
        code: 'public class Main {\n    public static void main(String[] args) {\n        int n = 4;\n        int fakultaet = 1;\n        for (int i = 1; i <= n; i++) {\n            fakultaet = fakultaet * i;\n        }\n        System.out.println(n + "! = " + fakultaet);\n    }\n}',
        steps: [
          { line: 3, vars: { n: 4 } },
          { line: 4, vars: { n: 4, fakultaet: 1 } },
          { line: 5, vars: { n: 4, fakultaet: 1, i: 1 }, note: 'Initialisierung i = 1, Bedingung 1 <= 4 ist wahr.' },
          { line: 6, vars: { n: 4, fakultaet: 1, i: 1 } },
          { line: 5, vars: { n: 4, fakultaet: 1, i: 2 }, note: 'i++ → i = 2, Bedingung prüfen.' },
          { line: 6, vars: { n: 4, fakultaet: 2, i: 2 } },
          { line: 5, vars: { n: 4, fakultaet: 2, i: 3 } },
          { line: 6, vars: { n: 4, fakultaet: 6, i: 3 } },
          { line: 5, vars: { n: 4, fakultaet: 6, i: 4 } },
          { line: 6, vars: { n: 4, fakultaet: 24, i: 4 } },
          { line: 5, vars: { n: 4, fakultaet: 24, i: 5 }, note: 'i = 5: Bedingung 5 <= 4 ist falsch – die Schleife endet.' },
          { line: 8, vars: { n: 4, fakultaet: 24 }, out: '4! = 24', note: 'i existiert nach der Schleife nicht mehr (Gültigkeitsbereich).' },
        ],
      },
    },
    md`# Ablauf einer Schleife als Diagramm`,
    {
      visual: 'flowchart',
      params: {
        title: 'while-Schleife: Zahlen von 1 bis 3 ausgeben',
        nodes: [
          { id: 's', type: 'start', text: 'Start', col: 0, row: 0 },
          { id: 'init', type: 'process', text: 'i = 1', col: 0, row: 1 },
          { id: 'dec', type: 'decision', text: 'i <= 3 ?', col: 0, row: 2 },
          { id: 'out', type: 'io', text: 'Ausgabe i', col: 0, row: 3 },
          { id: 'inc', type: 'process', text: 'i = i + 1', col: 0, row: 4 },
          { id: 'end', type: 'end', text: 'Ende', col: 1, row: 3 },
        ],
        edges: [
          { from: 's', to: 'init' }, { from: 'init', to: 'dec' }, { from: 'dec', to: 'out', label: 'ja' }, { from: 'out', to: 'inc' }, { from: 'inc', to: 'dec' }, { from: 'dec', to: 'end', label: 'nein' },
        ],
        path: ['s', 'init', 'dec', 'out', 'inc', 'dec', 'out', 'inc', 'dec', 'out', 'inc', 'dec', 'end'],
        notes: { s: 'Programmstart', init: 'Zählvariable i wird mit 1 initialisiert.', dec: 'Bedingung prüfen: Ist i noch kleiner oder gleich 3?', out: 'Der aktuelle Wert von i wird ausgegeben.', inc: 'i wird um 1 erhöht.', end: 'Bedingung ist falsch (i = 4) – Programmende.' },
      },
      caption: 'Starte den Durchlauf und verfolge, wie oft die Bedingung geprüft wird (4-mal!).',
    },
    md`= Zusammenfassung
- Klasse = Bauplan, Objekt = Exemplar (\`new Konto(100)\`).
- Kapselung: Attribute \`private\`, Zugriff über Methoden.
- Konstruktor initialisiert neue Objekte.
- \`for (Start; Bedingung; Schritt)\` – die Bedingung wird vor jedem Durchlauf geprüft.`,
  ],
});
b.single(java, 'Was ist ein Objekt in der objektorientierten Programmierung?', ['Ein konkretes Exemplar einer Klasse', 'Der Bauplan für Daten', 'Eine Schleife', 'Ein Datentyp für Zahlen'], 0, 'Die Klasse ist der Bauplan, das Objekt das Exemplar.', 1);
b.single(java, md`Wozu dient der Modifier \`private\`?`, ['Zugriff nur innerhalb der eigenen Klasse erlauben', 'Die Variable unveränderlich machen', 'Die Methode schneller machen', 'Die Klasse überall sichtbar machen'], 0, 'private ist die Grundlage der Kapselung.', 1);
b.input(java, md`Wie oft wird \`System.out.println("Hi");\` in \`for (int i = 0; i < 5; i++)\` ausgeführt?`, ['5'], 'number', 'i = 0, 1, 2, 3, 4 → fünfmal.', 1);
b.tf(java, 'In Java muss jede Variable einen festgelegten Datentyp haben.', true, 'Java ist statisch typisiert (seit Java 10 kann der Typ mit var abgeleitet werden, er bleibt aber fest).', 1);
b.single(java, 'Was ist ein Konstruktor?', ['Eine spezielle Methode, die beim Erzeugen eines Objekts aufgerufen wird', 'Eine Methode, die Objekte löscht', 'Ein anderes Wort für Klasse', 'Eine Schleifenart'], 0, 'Er heißt wie die Klasse und hat keinen Rückgabetyp.', 2);
b.multi(java, 'Welche Datentypen sind primitive Datentypen in Java?', ['int', 'double', 'String', 'boolean'], [0, 1, 3], 'String ist eine Klasse (Referenztyp), kein primitiver Typ.', 2);
b.input(java, md`Welchen Wert hat \`x\` nach \`int x = 17 / 5;\`?`, ['3'], 'number', 'Ganzzahlige Division: Nachkommastellen werden abgeschnitten.', 2);
b.cardsFrom(java, [
  ['Klasse vs. Objekt', 'Klasse = Bauplan, Objekt = konkretes Exemplar'],
  ['Kapselung', 'Attribute private machen, Zugriff nur über Methoden (Getter/Setter)'],
  ['Konstruktor', 'Spezielle Methode mit dem Namen der Klasse, initialisiert neue Objekte'],
  ['Vererbung (Schlüsselwort)', md`\`extends\` – eine Klasse übernimmt Attribute und Methoden einer Oberklasse`],
  ['Primitive Typen in Java (Beispiele)', 'int, long, double, float, boolean, char, byte, short'],
]);

// ================= C++ =================
const cpp = b.topic('C++', {
  content: [
    md`# Speicher, Zeiger und Referenzen
In C++ arbeitest du sehr nah am Speicher. Jede Variable liegt an einer **Adresse** im Arbeitsspeicher.

- \`&x\` liefert die **Adresse** von \`x\`.
- Ein **Zeiger** (\`int* p\`) speichert eine Adresse.
- \`*p\` **dereferenziert** den Zeiger: Man greift auf den Wert an dieser Adresse zu.
- Eine **Referenz** (\`int& r = x\`) ist ein zweiter Name für dieselbe Variable.`,
    {
      visual: 'code-stepper',
      params: {
        lang: 'cpp', title: 'Zeiger und Referenzen',
        code: '#include <iostream>\nint main() {\n    int x = 5;\n    int* p = &x;\n    *p = 10;\n    int& r = x;\n    r = 20;\n    std::cout << x << std::endl;\n}',
        steps: [
          { line: 3, vars: { x: 5 }, note: 'x liegt z. B. an Adresse 0x1000.' },
          { line: 4, vars: { x: 5, p: '0x1000 (→ x)' }, note: 'p speichert die Adresse von x.' },
          { line: 5, vars: { x: 10, p: '0x1000 (→ x)' }, note: '*p = 10 schreibt an die Adresse – x ändert sich!' },
          { line: 6, vars: { x: 10, p: '0x1000 (→ x)', r: '10 (Alias für x)' }, note: 'r ist kein neuer Speicher, sondern ein anderer Name für x.' },
          { line: 7, vars: { x: 20, p: '0x1000 (→ x)', r: '20 (Alias für x)' }, note: 'Änderung über r ändert x.' },
          { line: 8, vars: { x: 20, p: '0x1000 (→ x)', r: '20 (Alias für x)' }, out: '20' },
        ],
      },
    },
    md`> Achtung: Ein Zeiger, der auf nichts Gültiges zeigt, darf nicht dereferenziert werden. Verwende \`nullptr\` für „zeigt auf nichts“ und prüfe vor dem Zugriff.

+ Ausführlich: Dynamischer Speicher
Mit \`new\` reservierst du Speicher zur Laufzeit, mit \`delete\` gibst du ihn wieder frei. Vergisst man das \`delete\`, entsteht ein **Speicherleck**. Modernes C++ verwendet deshalb meist **Smart Pointer** wie \`std::unique_ptr\`, die den Speicher automatisch freigeben.

= Zusammenfassung
- \`&x\` = Adresse, \`*p\` = Wert an der Adresse.
- Referenzen sind Aliasnamen und müssen sofort initialisiert werden.
- Speicher von \`new\` mit \`delete\` freigeben – besser Smart Pointer nutzen.`,
  ],
});
b.single(cpp, md`Was liefert der Ausdruck \`&x\` in C++?`, ['Die Speicheradresse von x', 'Den Wert von x', 'Eine Kopie von x', 'x mal 2'], 0, '& vor einer Variablen ist der Adressoperator.', 1);
b.input(cpp, md`\`int a = 3; int* p = &a; *p = *p + 4;\` – welchen Wert hat a danach?`, ['7'], 'number', 'Über *p wird direkt a verändert: 3 + 4 = 7.', 2);
b.tf(cpp, 'Eine Referenz in C++ kann nachträglich auf eine andere Variable umgelenkt werden.', false, 'Eine Referenz bleibt für immer an die Variable gebunden, mit der sie initialisiert wurde.', 2);
b.single(cpp, md`Was entsteht, wenn mit \`new\` reservierter Speicher nie freigegeben wird?`, ['Ein Speicherleck', 'Ein Syntaxfehler', 'Eine Endlosschleife', 'Ein Compilerfehler'], 0, 'Der Speicher bleibt belegt, bis das Programm endet.', 2);
b.cardsFrom(cpp, [
  ['Adressoperator', md`\`&x\` liefert die Adresse von x`],
  ['Dereferenzierung', md`\`*p\` greift auf den Wert an der Adresse in p zu`],
  ['Referenz', md`Alias für eine Variable: \`int& r = x;\``],
  ['nullptr', 'Zeigerwert für „zeigt auf nichts“'],
]);

// ================= Algorithmen & Datenstrukturen =================
const algo = b.topic('Algorithmen & Datenstrukturen');
const sort = b.topic('Sortieralgorithmen', {
  parent: algo,
  content: [
    md`# Warum sortieren?
Sortierte Daten lassen sich viel schneller durchsuchen. Es gibt viele Sortierverfahren – sie unterscheiden sich vor allem darin, **wie viele Vergleiche** sie brauchen.`,
    { visual: 'sort-viz', params: { algorithm: 'bubble' }, caption: 'Gelb = Vergleich, rot = Vertauschung, grün = fertig sortiert. Vergleiche die Anzahl der Schritte der drei Verfahren.' },
    md`# Die drei einfachen Verfahren
- **Bubblesort:** Benachbarte Elemente werden verglichen und getauscht. Große Werte „blubbern“ nach rechts.
- **Selectionsort:** Suche das kleinste Element und setze es an den Anfang, dann das zweitkleinste usw.
- **Insertionsort:** Nimm ein Element nach dem anderen und füge es links an der richtigen Stelle ein – wie beim Sortieren von Spielkarten auf der Hand.

> Merke: Diese drei Verfahren brauchen im ungünstigsten Fall etwa $n^2$ Schritte (Laufzeit $O(n^2)$). Schnellere Verfahren wie Mergesort oder Quicksort schaffen $O(n \log n)$.

! Beispiel: Wie viel macht das aus?
Bei $n = 1000$ Elementen sind $n^2 = 1\,000\,000$, aber $n \log_2 n \approx 10\,000$. Der Unterschied ist etwa Faktor 100.

= Zusammenfassung
- Bubble-, Selection- und Insertionsort: einfach, aber $O(n^2)$.
- Insertionsort ist bei fast sortierten Daten sehr schnell.
- Für große Datenmengen: Mergesort, Quicksort ($O(n \log n)$).`,
  ],
});
b.single(sort, 'Wie arbeitet Bubblesort?', ['Vergleicht benachbarte Elemente und tauscht sie bei Bedarf', 'Teilt das Feld rekursiv in Hälften', 'Sucht immer das kleinste Element', 'Verwendet einen Hash-Wert'], 0, 'Benachbarte Paare werden verglichen und getauscht.', 1);
b.single(sort, 'Welche Laufzeit hat Bubblesort im schlechtesten Fall?', ['$O(n^2)$', '$O(n)$', '$O(\\log n)$', '$O(n \\log n)$'], 0, 'Zwei verschachtelte Schleifen über n Elemente.', 2);
b.tf(sort, 'Insertionsort ist bei fast sortierten Daten besonders schnell.', true, 'Dann muss kaum ein Element verschoben werden – nahezu lineare Laufzeit.', 2);
b.single(sort, 'Welches Verfahren sortiert wie man Spielkarten auf der Hand einordnet?', ['Insertionsort', 'Bubblesort', 'Selectionsort', 'Binäre Suche'], 0, 'Jede neue Karte wird an der passenden Stelle eingefügt.', 1);
b.multi(sort, 'Welche Verfahren haben eine durchschnittliche Laufzeit von O(n log n)?', ['Mergesort', 'Quicksort', 'Bubblesort', 'Selectionsort'], [0, 1], 'Merge- und Quicksort arbeiten nach dem Prinzip „Teile und herrsche“.', 3);
b.cardsFrom(sort, [
  ['Bubblesort', 'Benachbarte Elemente vergleichen und tauschen – O(n²)'],
  ['Selectionsort', 'Kleinstes Element suchen und nach vorne setzen – O(n²)'],
  ['Insertionsort', 'Elemente nacheinander an der richtigen Stelle einfügen – O(n²), gut bei fast sortierten Daten'],
  ['Mergesort', 'Teile und herrsche: halbieren, sortieren, zusammenführen – O(n log n)'],
]);

const suche = b.topic('Suchen', {
  parent: algo,
  content: [
    md`# Lineare und binäre Suche
Bei der **linearen Suche** schaust du dir ein Element nach dem anderen an. Das funktioniert immer, braucht aber im schlechtesten Fall $n$ Vergleiche.

Bei der **binären Suche** muss die Liste **sortiert** sein. Du schaust in die Mitte: Ist der gesuchte Wert größer, suchst du nur noch rechts weiter, sonst links. Jeder Schritt halbiert den Suchbereich.`,
    { visual: 'binary-search', caption: 'Wähle eine Zahl und gehe Schritt für Schritt durch die Suche. Vergleiche mit der Anzahl bei linearer Suche.' },
    md`> Merke: Binäre Suche braucht höchstens etwa $\log_2 n$ Schritte. Bei einer Million Einträgen sind das nur rund 20 Vergleiche!

! Beispiel: Telefonbuch
Niemand liest ein Telefonbuch von vorne. Man schlägt es in der Mitte auf und entscheidet, ob man vorne oder hinten weitersucht – das ist binäre Suche.

= Zusammenfassung
- Lineare Suche: $O(n)$, keine Voraussetzung.
- Binäre Suche: $O(\log n)$, Liste muss sortiert sein.`,
  ],
});
b.single(suche, 'Welche Voraussetzung braucht die binäre Suche?', ['Die Daten müssen sortiert sein', 'Die Daten müssen Zahlen sein', 'Die Liste muss eine gerade Länge haben', 'Keine'], 0, 'Nur bei sortierten Daten kann man eine Hälfte ausschließen.', 1);
b.input(suche, 'Wie viele Vergleiche braucht die binäre Suche höchstens bei 1024 Elementen? (ungefähr)', ['10', '11'], 'number', 'log₂(1024) = 10 (je nach Zählweise 10–11).', 2);
b.tf(suche, 'Lineare Suche funktioniert auch bei unsortierten Daten.', true, 'Sie prüft einfach jedes Element.', 1);
b.cardsFrom(suche, [
  ['Binäre Suche – Prinzip', 'In der Mitte vergleichen, eine Hälfte verwerfen, wiederholen'],
  ['Laufzeit binäre Suche', 'O(log n)'],
  ['Laufzeit lineare Suche', 'O(n)'],
]);

const ds = b.topic('Stack & Queue', {
  parent: algo,
  content: [
    md`# Zwei wichtige Datenstrukturen
Ein **Stack** (Stapel) arbeitet nach dem **LIFO-Prinzip**: Last In, First Out. Eine **Queue** (Warteschlange) arbeitet nach dem **FIFO-Prinzip**: First In, First Out.`,
    { visual: 'stack-queue', params: { mode: 'stack' }, caption: 'Füge Elemente hinzu und entnimm sie wieder. Wechsle zwischen Stack und Queue.' },
    md`# Wo werden sie eingesetzt?
- **Stack:** Rückgängig-Funktion (Undo) in Programmen, Aufrufstapel von Funktionen, Klammerprüfung.
- **Queue:** Druckaufträge, Tastatureingaben, Warteschlangen bei Servern, Breitensuche.

> Tipp: Eselsbrücke – Stack wie ein Tellerstapel (oben drauf, oben weg), Queue wie die Schlange an der Kasse.

= Zusammenfassung
- Stack: push / pop, LIFO.
- Queue: enqueue / dequeue, FIFO.`,
  ],
});
b.single(ds, 'Nach welchem Prinzip arbeitet ein Stack?', ['LIFO – Last In, First Out', 'FIFO – First In, First Out', 'Zufällig', 'Sortiert nach Größe'], 0, 'Das zuletzt abgelegte Element wird zuerst entnommen.', 1);
b.input(ds, 'Auf einen leeren Stack werden 1, 2, 3 gelegt (push). Welche Zahl liefert das erste pop?', ['3'], 'number', 'Das zuletzt abgelegte Element liegt oben.', 1);
b.input(ds, 'In eine leere Queue werden 1, 2, 3 eingereiht. Welche Zahl liefert das erste dequeue?', ['1'], 'number', 'FIFO: Wer zuerst kommt, wird zuerst bedient.', 1);
b.single(ds, 'Welche Datenstruktur eignet sich für eine Rückgängig-Funktion (Undo)?', ['Stack', 'Queue', 'Array mit fester Größe', 'Binärbaum'], 0, 'Die letzte Aktion wird zuerst rückgängig gemacht.', 2);
b.cardsFrom(ds, [
  ['Stack', 'LIFO – Operationen push und pop'],
  ['Queue', 'FIFO – Operationen enqueue und dequeue'],
]);

// ================= Datenbanken =================
const db = b.topic('Datenbanken', {
  content: [
    md`# Relationale Datenbanken
Eine relationale Datenbank speichert Daten in **Tabellen**. Jede Zeile ist ein Datensatz, jede Spalte ein Attribut. Ein **Primärschlüssel** identifiziert jeden Datensatz eindeutig; ein **Fremdschlüssel** verweist auf den Primärschlüssel einer anderen Tabelle.

# SQL-Grundlagen
~~~sql
SELECT name, alter
FROM schueler
WHERE alter >= 16
ORDER BY name;
~~~

1. \`SELECT\` – welche Spalten?
2. \`FROM\` – aus welcher Tabelle?
3. \`WHERE\` – welche Zeilen (Bedingung)?
4. \`ORDER BY\` – in welcher Reihenfolge?

# Tabellen verknüpfen mit JOIN`,
    { visual: 'sql-join', caption: 'Wechsle zwischen INNER und LEFT JOIN und tippe Zeilen an, um die Verknüpfung zu sehen.' },
    md`> Merke: \`INNER JOIN\` liefert nur Zeilen mit Partner in beiden Tabellen. \`LEFT JOIN\` behält alle Zeilen der linken Tabelle und füllt fehlende Werte mit \`NULL\`.

+ Ausführlich: Aggregatfunktionen
Mit \`COUNT\`, \`SUM\`, \`AVG\`, \`MIN\` und \`MAX\` fasst du Werte zusammen. Zusammen mit \`GROUP BY\` entstehen Auswertungen pro Gruppe, z. B. die Anzahl der Schüler pro Klasse: \`SELECT klasse_id, COUNT(*) FROM schueler GROUP BY klasse_id;\` Bedingungen auf Gruppen formuliert man mit \`HAVING\`.

= Zusammenfassung
- Tabellen mit Primär- und Fremdschlüsseln.
- SELECT … FROM … WHERE … ORDER BY.
- JOIN verknüpft Tabellen über Schlüssel.`,
  ],
});
b.single(db, 'Welches SQL-Schlüsselwort filtert Zeilen nach einer Bedingung?', ['WHERE', 'SELECT', 'ORDER BY', 'FROM'], 0, 'WHERE schränkt die Zeilen ein.', 1);
b.single(db, 'Was ist ein Primärschlüssel?', ['Ein Attribut, das jeden Datensatz eindeutig identifiziert', 'Das erste Attribut einer Tabelle', 'Ein Passwort für die Datenbank', 'Ein Verweis auf eine andere Tabelle'], 0, 'Der Verweis auf eine andere Tabelle ist der Fremdschlüssel.', 1);
b.tf(db, 'Ein LEFT JOIN liefert immer alle Zeilen der linken Tabelle.', true, 'Fehlende Partner werden mit NULL aufgefüllt.', 2);
b.input(db, 'Mit welcher Aggregatfunktion zählt man Datensätze in SQL?', ['COUNT', 'COUNT()', 'COUNT(*)'], 'text', 'COUNT(*) zählt alle Zeilen.', 1);
b.multi(db, 'Welche Aussagen über SQL sind richtig?', ['ORDER BY sortiert das Ergebnis', 'GROUP BY fasst Zeilen zu Gruppen zusammen', 'HAVING filtert Gruppen', 'WHERE kann Aggregatfunktionen wie COUNT(*) direkt filtern'], [0, 1, 2], 'Bedingungen auf Aggregaten gehören in HAVING, nicht in WHERE.', 3);
b.cardsFrom(db, [
  ['Primärschlüssel', 'Identifiziert jeden Datensatz eindeutig'],
  ['Fremdschlüssel', 'Verweist auf den Primärschlüssel einer anderen Tabelle'],
  ['INNER JOIN', 'Nur Zeilen mit Partner in beiden Tabellen'],
  ['LEFT JOIN', 'Alle Zeilen der linken Tabelle, fehlende Partner = NULL'],
  ['Reihenfolge einer SELECT-Abfrage', 'SELECT … FROM … WHERE … GROUP BY … HAVING … ORDER BY'],
]);

// ================= Softwareentwicklung =================
const se = b.topic('Softwareentwicklung', {
  content: [
    md`# Vorgehensmodelle
Software entsteht nicht einfach durch Programmieren. Ein **Vorgehensmodell** legt fest, in welchen Schritten ein Projekt abläuft.

# Wasserfallmodell
Die Phasen **Anforderungen → Entwurf → Implementierung → Test → Betrieb** werden nacheinander durchlaufen. Jede Phase wird abgeschlossen, bevor die nächste beginnt.
> Achtung: Spät erkannte Fehler in den Anforderungen sind im Wasserfallmodell teuer, weil man viele Phasen wiederholen muss.

# Agile Entwicklung mit Scrum
Scrum arbeitet in kurzen Zyklen, den **Sprints** (höchstens ein Monat, oft zwei Wochen). Nach jedem Sprint gibt es ein nutzbares Zwischenergebnis, das **Inkrement**.`,
    {
      visual: 'cycle',
      params: {
        title: 'Der Scrum-Zyklus', center: 'Sprint',
        items: [
          { title: 'Product Backlog', text: 'Der **Product Owner** sammelt und priorisiert alle Anforderungen in einer Liste.' },
          { title: 'Sprint Planning', text: 'Das Team wählt die Einträge für den Sprint aus und plant, wie es das Sprint-Ziel erreicht (Sprint Backlog).' },
          { title: 'Daily Scrum', text: 'Täglich höchstens **15 Minuten**: Fortschritt zum Sprint-Ziel prüfen und den Tag planen.' },
          { title: 'Sprint Review', text: 'Das Inkrement wird den Beteiligten vorgestellt; das Feedback fließt ins Product Backlog.' },
          { title: 'Retrospektive', text: 'Das Team reflektiert seine Zusammenarbeit und beschließt Verbesserungen für den nächsten Sprint.' },
        ],
      },
      caption: 'Tippe die Stationen an oder lass den Zyklus automatisch ablaufen.',
    },
    md`# Rollen in Scrum
- **Product Owner:** verantwortet das Produkt und priorisiert das Product Backlog.
- **Scrum Master:** sorgt dafür, dass Scrum verstanden und gelebt wird, und räumt Hindernisse aus dem Weg.
- **Developers:** setzen die Arbeit um und erstellen das Inkrement.

= Zusammenfassung
- Wasserfall: linear, gut planbar, unflexibel bei Änderungen.
- Scrum: iterativ in Sprints, regelmäßiges Feedback.
- Ereignisse: Sprint Planning, Daily Scrum, Sprint Review, Retrospektive.`,
  ],
});
b.single(se, 'Wer priorisiert in Scrum das Product Backlog?', ['Der Product Owner', 'Der Scrum Master', 'Der Kunde direkt', 'Die Geschäftsführung'], 0, 'Der Product Owner ist für den Wert des Produkts und die Reihenfolge im Backlog verantwortlich.', 1);
b.input(se, 'Wie viele Minuten dauert das Daily Scrum höchstens?', ['15'], 'number', 'Das Daily Scrum ist auf 15 Minuten begrenzt.', 1);
b.tf(se, 'Im Wasserfallmodell werden die Phasen nacheinander durchlaufen.', true, 'Jede Phase baut auf der abgeschlossenen vorherigen auf.', 1);
b.single(se, 'Was passiert in der Sprint-Retrospektive?', ['Das Team verbessert seine Arbeitsweise', 'Das Produkt wird an Kunden ausgeliefert', 'Neue Anforderungen werden geschrieben', 'Der Code wird getestet'], 0, 'Die Retrospektive dient der Verbesserung der Zusammenarbeit und der Prozesse.', 2);
b.multi(se, 'Welche Vorteile hat agiles Vorgehen gegenüber dem Wasserfallmodell?', ['Frühes Feedback durch regelmäßige Zwischenergebnisse', 'Leichtere Anpassung an geänderte Anforderungen', 'Der komplette Funktionsumfang steht schon zu Beginn fest', 'Probleme werden früher sichtbar'], [0, 1, 3], 'Agil heißt gerade, dass sich Anforderungen ändern dürfen.', 2);
b.cardsFrom(se, [
  ['Sprint', 'Zeitlich begrenzter Entwicklungszyklus (max. 1 Monat) mit nutzbarem Inkrement'],
  ['Product Owner', 'Verantwortet das Produkt, priorisiert das Product Backlog'],
  ['Scrum Master', 'Unterstützt das Team beim Einsatz von Scrum, beseitigt Hindernisse'],
  ['Wasserfallmodell – Phasen', 'Anforderungen → Entwurf → Implementierung → Test → Betrieb'],
]);

export default b.build(
  { id: 'subj-informatik', name: 'Informatik', icon: 'code', color: '#4f8cff', description: 'Programmieren, Algorithmen, Datenbanken, Softwareentwicklung', lang: 'de-DE' },
  1,
);
