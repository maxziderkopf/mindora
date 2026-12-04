// Inhaltspaket Englisch (Download über die Bibliothek).
import { PackBuilder, md } from './builder';

const b = new PackBuilder('englisch', 'subj-englisch');

const gram = b.topic('Grammar', { description: 'Zeitformen und Bedingungssätze' });

const tenses = b.topic('Tenses', {
  parent: gram,
  content: [
    md`# Zeitformen im Überblick
Im Englischen unterscheidet man nicht nur **wann** etwas passiert, sondern auch **wie**: als einmalige Handlung, als Gewohnheit oder als Vorgang, der gerade läuft. Wähle unten eine Zeitform und sieh dir an, wo sie auf dem Zeitstrahl liegt.`,
    { visual: 'tense-timeline', caption: 'Jede Zeitform mit Bildung, Verwendung, Signalwörtern und Beispiel.' },
    md`# Simple Present oder Present Progressive?
Das **Simple Present** beschreibt Gewohnheiten und Fakten. Das **Present Progressive** beschreibt, was genau jetzt passiert.

! Beispiel: Gewohnheit und gerade jetzt
I usually walk to school.
But today I am taking the bus because it is raining.

> Achtung: In der 3. Person Singular bekommt das Verb im Simple Present ein **-s**: he works, she goes, it rains. Merkhilfe: „He, she, it – das s muss mit!“

# Simple Past oder Present Perfect?
Das **Simple Past** verwendest du, wenn der Zeitpunkt in der Vergangenheit **genannt oder klar** ist. Das **Present Perfect** verwendest du, wenn das Ergebnis für die Gegenwart wichtig ist und der Zeitpunkt keine Rolle spielt.

! Beispiel: Zeitpunkt genannt oder nicht
I lost my key yesterday.
I have lost my key, so I cannot open the door.

> Merke: Mit **yesterday, last week, ago, in 2019** steht immer das Simple Past. Mit **already, just, yet, ever, never, since, for** meistens das Present Perfect.

# Zukunft: will oder going to?
- **will:** spontane Entscheidungen, Vermutungen, Versprechen.
- **going to:** feste Pläne und Absichten oder Vorhersagen, für die es sichtbare Anzeichen gibt.

! Beispiel: Plan und spontane Entscheidung
We are going to visit London in July.
The phone is ringing. I will answer it.

= Zusammenfassung
- Simple Present: Gewohnheiten, Fakten – he/she/it mit -s.
- Present Progressive: gerade jetzt (am/is/are + -ing).
- Simple Past: abgeschlossen, Zeitpunkt bekannt.
- Present Perfect: Bezug zur Gegenwart (have/has + 3. Form).
- will vs. going to: spontan/Vermutung vs. Plan/Anzeichen.`,
  ],
});
b.single(tenses, 'She ___ to school every day.', ['goes', 'go', 'is going', 'went'], 0, 'Gewohnheit (every day) → Simple Present; 3. Person Singular → goes.', 1);
b.single(tenses, 'Look! The children ___ in the garden.', ['are playing', 'play', 'played', 'have played'], 0, '„Look!“ ist ein Signal für Present Progressive – es passiert gerade jetzt.', 1);
b.single(tenses, 'I ___ my grandmother last weekend.', ['visited', 'have visited', 'visit', 'am visiting'], 0, '„last weekend“ nennt einen Zeitpunkt in der Vergangenheit → Simple Past.', 1);
b.single(tenses, 'We ___ already ___ our homework.', ['have … finished', 'did … finish', 'are … finishing', 'will … finish'], 0, '„already“ ist ein Signalwort für das Present Perfect.', 2);
b.input(tenses, 'Ergänze mit der richtigen Form von „live“: She ___ in Berlin since 2018.', ['has lived', 'has been living'], 'text', '„since“ + Zeitpunkt → Present Perfect (Simple oder Progressive).', 2);
b.single(tenses, 'Look at those dark clouds! It ___ rain.', ['is going to', 'will', 'rains', 'is raining'], 0, 'Sichtbare Anzeichen für eine Vorhersage → going to-Future.', 2);
b.tf(tenses, '„I have seen him yesterday.“ ist korrekt.', false, 'Mit „yesterday“ steht das Simple Past: „I saw him yesterday.“', 2);
b.input(tenses, 'Ergänze: While I ___ (read), the phone rang.', ['was reading'], 'text', 'Eine laufende Handlung in der Vergangenheit wird unterbrochen → Past Progressive.', 3);
b.multi(tenses, 'Welche Signalwörter deuten auf das Present Perfect hin?', ['already', 'yet', 'yesterday', 'ever'], [0, 1, 3], '„yesterday“ verlangt das Simple Past.', 2);
b.cardsFrom(tenses, [
  ['Simple Present – Bildung', 'Grundform, 3. Person Singular + -s (he works)'],
  ['Present Progressive – Bildung', 'am/is/are + Verb-ing'],
  ['Simple Past – Signalwörter', 'yesterday, last …, … ago, in 2019'],
  ['Present Perfect – Bildung', 'have/has + 3. Form (past participle)'],
  ['Present Perfect – Signalwörter', 'already, just, yet, ever, never, since, for'],
  ['going to-Future – Verwendung', 'Pläne/Absichten und Vorhersagen mit sichtbaren Anzeichen'],
]);

const ifc = b.topic('If-clauses', {
  parent: gram,
  content: [
    md`# Bedingungssätze
Ein if-Satz besteht aus der **Bedingung** (if-clause) und der **Folge** (main clause). Es gibt drei Typen – je nachdem, wie wahrscheinlich die Bedingung ist.

1. **Type I – real möglich:** if + Simple Present, will + Grundform.
2. **Type II – unwahrscheinlich oder gedacht:** if + Simple Past, would + Grundform.
3. **Type III – nicht mehr möglich (Vergangenheit):** if + Past Perfect, would have + 3. Form.

! Beispiel: Die drei Typen
If it rains, we will stay at home.
If I had more time, I would learn Spanish.
If you had studied, you would have passed the test.

> Achtung: In den if-Teil gehört **nie** „will“ oder „would“. Falsch: If it will rain … Richtig: If it rains …

+ Ausführlich: If I were …
Bei Type II verwendet man im formellen Englisch für alle Personen „were“: If I were you, I would take the job. Im Alltag hört man auch „If I was …“, in Prüfungen ist „were“ die sichere Wahl.

= Zusammenfassung
- Type I: if + present, will.
- Type II: if + past, would.
- Type III: if + past perfect, would have + 3. Form.`,
  ],
});
b.single(ifc, 'If I ___ rich, I would travel around the world.', ['were', 'am', 'will be', 'have been'], 0, 'Type II: if + Simple Past (bei „be“ meist „were“).', 1);
b.single(ifc, 'If you heat ice, it ___.', ['melts', 'would melt', 'melted', 'will melted'], 0, 'Allgemeingültige Tatsache (Type 0): if + present, present.', 2);
b.input(ifc, 'Ergänze (Type I): If it ___ (rain) tomorrow, we will stay inside.', ['rains'], 'text', 'Type I: if + Simple Present – kein „will“ im if-Teil.', 1);
b.input(ifc, 'Ergänze (Type III): If she had left earlier, she ___ (not miss) the bus.', ["would not have missed", "wouldn't have missed"], 'text', 'Type III: would have + 3. Form.', 3);
b.tf(ifc, '„If I will see him, I will tell him.“ ist korrekt.', false, 'Im if-Teil steht kein will: „If I see him, I will tell him.“', 1);
b.cardsFrom(ifc, [
  ['If-clause Type I', 'if + Simple Present → will + Grundform'],
  ['If-clause Type II', 'if + Simple Past → would + Grundform'],
  ['If-clause Type III', 'if + Past Perfect → would have + 3. Form'],
]);

const vocab = b.topic('Vocabulary', { description: 'Wortschatz als Karteikarten' });
const irr = b.topic('Irregular verbs', {
  parent: vocab,
  content: [
    md`# Unregelmäßige Verben
Viele häufige Verben bilden Simple Past und Past Participle nicht mit -ed. Lerne sie in der Reihenfolge **Infinitive – Simple Past – Past Participle**, am besten laut und in Gruppen mit ähnlichem Muster.

- Alle drei Formen gleich: cut – cut – cut, put – put – put, let – let – let
- Zweite und dritte Form gleich: buy – bought – bought, think – thought – thought
- Alle verschieden: go – went – gone, see – saw – seen, write – wrote – written

> Tipp: Die Karteikarten zu diesem Kapitel kommen dank Wiederholung in Abständen genau dann wieder, wenn du sie fast vergessen hättest.`,
  ],
});
const verbs: [string, string, string, string][] = [
  ['go', 'went', 'gone', 'gehen'], ['see', 'saw', 'seen', 'sehen'], ['write', 'wrote', 'written', 'schreiben'], ['buy', 'bought', 'bought', 'kaufen'],
  ['think', 'thought', 'thought', 'denken'], ['take', 'took', 'taken', 'nehmen'], ['give', 'gave', 'given', 'geben'], ['know', 'knew', 'known', 'wissen, kennen'],
  ['begin', 'began', 'begun', 'beginnen'], ['bring', 'brought', 'brought', 'bringen'], ['catch', 'caught', 'caught', 'fangen'], ['drive', 'drove', 'driven', 'fahren'],
  ['eat', 'ate', 'eaten', 'essen'], ['fall', 'fell', 'fallen', 'fallen'], ['forget', 'forgot', 'forgotten', 'vergessen'], ['speak', 'spoke', 'spoken', 'sprechen'],
  ['teach', 'taught', 'taught', 'unterrichten'], ['understand', 'understood', 'understood', 'verstehen'], ['choose', 'chose', 'chosen', 'wählen'], ['put', 'put', 'put', 'legen, stellen'],
];
verbs.forEach(([inf, past, pp, de]) => b.card(irr, `${inf} (${de})`, `${inf} – ${past} – ${pp}`));
b.input(irr, 'Simple Past von „go“?', ['went'], 'text', 'go – went – gone', 1);
b.input(irr, 'Past Participle von „write“?', ['written'], 'text', 'write – wrote – written', 1);
b.input(irr, 'Simple Past von „think“?', ['thought'], 'text', 'think – thought – thought', 2);
b.input(irr, 'Past Participle von „begin“?', ['begun'], 'text', 'begin – began – begun', 2);
b.single(irr, 'Welche Reihe ist richtig?', ['catch – caught – caught', 'catch – catched – catched', 'catch – cought – cought', 'catch – caught – catched'], 0, 'catch ist unregelmäßig.', 2);
b.input(irr, 'Simple Past von „choose“?', ['chose'], 'text', 'choose – chose – chosen', 3);

const it = b.topic('IT vocabulary', {
  parent: vocab,
  content: [
    md`# Englisch in der IT
In der Informatik sind viele Begriffe englisch. Wer sie sicher beherrscht, versteht Dokumentationen, Fehlermeldungen und Programmiersprachen deutlich leichter.

- A **bug** is an error in a program.
- To **debug** means to find and fix errors.
- A **variable** stores a value, and a **loop** repeats instructions.
- To **deploy** software means to make it available to users.`,
  ],
});
const itv: [string, string][] = [
  ['bug', 'Programmfehler'], ['to debug', 'Fehler suchen und beheben'], ['loop', 'Schleife'], ['variable', 'Variable'], ['to deploy', '(Software) bereitstellen / ausrollen'],
  ['database', 'Datenbank'], ['to compile', 'kompilieren, übersetzen'], ['source code', 'Quelltext'], ['requirement', 'Anforderung'], ['user interface', 'Benutzeroberfläche'],
  ['to install', 'installieren'], ['network', 'Netzwerk'], ['hard drive', 'Festplatte'], ['memory', 'Arbeitsspeicher'], ['to update', 'aktualisieren'],
  ['feature', 'Funktion, Merkmal'], ['release', 'Veröffentlichung, Version'], ['to test', 'testen'], ['input / output', 'Eingabe / Ausgabe'], ['server', 'Server, Dienstrechner'],
];
itv.forEach(([en, de]) => b.card(it, en, de));
b.input(it, 'Wie heißt „Schleife“ (Programmierung) auf Englisch?', ['loop'], 'text', 'loop – while loop, for loop', 1);
b.input(it, 'Was bedeutet „to debug“? (deutsch)', ['Fehler suchen', 'Fehler beheben', 'Fehler suchen und beheben', 'debuggen'], 'text', 'Fehler im Programm finden und beheben.', 1);
b.single(it, 'What is „source code“?', ['Quelltext', 'Quellenangabe', 'Passwort', 'Stromquelle'], 0, 'Der vom Menschen geschriebene Programmtext.', 1);
b.single(it, 'What does „to deploy“ mean?', ['Software bereitstellen', 'Software löschen', 'Software kopieren', 'Software testen'], 0, 'Deployment = Auslieferung/Bereitstellung.', 2);

export default b.build(
  { id: 'subj-englisch', name: 'Englisch', icon: 'languages', color: '#2fd38c', description: 'Grammatik und Wortschatz', lang: 'de-DE' },
  1,
);
