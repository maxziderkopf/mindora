"""Spricht Lektionen mit edge-tts ein. Wird von stimmen.mjs aufgerufen: Aufträge als JSON über stdin,
je fertiger Datei eine JSON-Zeile über stdout mit den Satzanfängen in Millisekunden (letzter Wert = Gesamtlänge).
Mit der Umgebungsvariable MINUTEN ist nach dieser Zeit Schluss, was bis dahin nicht fertig ist, bleibt offen.
"""
import asyncio
import base64
import collections
import hashlib
import html
import json
import os
import sys
import tempfile

import edge_tts

RAHMEN, RAHMEN_MS = 144, 24  # MP3 mit 48 kbit/s und 24 kHz: jeder Rahmen hat 144 Byte und dauert 24 ms
GRUPPE = 900  # Zeichen je Anfrage: genug für natürliche Betonung, klein genug für den Dienst
GRUPPE_STUECKE = 300  # bei einzelnen Stücken zählt der Zusammenhang nicht, dafür geht bei einem Abbruch weniger verloren
PAUSE_MS = 550
VORLAUF_MS, NACHLAUF_MS = 90, 150  # so viel bleibt vor und nach einem herausgeschnittenen Stück stehen
PAUSEN_MS = {"fluss": 0, "komma": 150, "trenner": 500, "satz": 750}  # zusätzliche Stille nach einem Stück
KOPF = bytes.fromhex("fff364c4")
STILLE = KOPF + bytes(RAHMEN - len(KOPF))  # stummer Rahmen
SPERREN = {}
# Der Dienst liefert zeitweise langsamer, als man spricht (gemessen: 0,8-fach), sechs Anfragen zusammen schaffen das 4,6-Fache.
# Je Stimme laufen höchstens sechs, damit eine überlastete Stimme die anderen nicht aufhält.
GLEICHZEITIG = asyncio.Semaphore(8)
JE_STIMME = collections.defaultdict(lambda: asyncio.Semaphore(6))
LEKTIONEN = collections.defaultdict(lambda: asyncio.Semaphore(4))  # eine nach der anderen, damit früh etwas ganz fertig ist
GEDULD = 45  # Sekunden ohne neue Daten, dann gilt eine Anfrage als hängen geblieben
ERNEUT = 6  # Sekunden bis zum zweiten Versuch, danach jedes Mal doppelt so lang, höchstens eine Minute
LAGER = os.path.join(tempfile.gettempdir(), "mindora-stimmen")  # fertige Teilstücke


def gruppen(texte, hoechstens=GRUPPE):
    g, laenge = [], 0
    for t in texte:
        if g and laenge + len(t) > hoechstens:
            yield g
            g, laenge = [], 0
        g.append(t)
        laenge += len(t)
    if g:
        yield g


def sprechbar(text):
    return any(z.isalnum() for z in text)


async def sprechen(texte, dienst):
    """Liefert (Ton, [Anfang je Text oder None], [Ende je Text oder None], Zweifel) für eine Gruppe. Der Zweifel
    sagt, was nicht zum Text passt: Der Dienst hat mittendrin aufgehört oder Wörter anders zurückgemeldet."""
    ganz, bereiche = "", []
    for t in texte:
        t = t.strip()
        if t and t[-1] not in ".!?:;…,":
            t += "."
        bereiche.append((len(ganz), len(ganz) + len(t)))
        ganz += t + "\n"
    ton, worte = bytearray(), []
    async with asyncio.timeout(GEDULD) as frist:
        async for m in edge_tts.Communicate(ganz, dienst, boundary="WordBoundary").stream():
            frist.reschedule(asyncio.get_running_loop().time() + GEDULD)  # langsam ist in Ordnung, Stillstand nicht
            if m["type"] == "audio":
                ton += m["data"]
            else:
                worte.append((m["offset"] / 10000, m["duration"] / 10000, html.unescape(m["text"])))
    if len(ton) % RAHMEN or any(ton[k] != 0xFF for k in range(0, len(ton), RAHMEN)):
        raise ValueError("unerwartetes MP3-Format")
    anfang, schluss, pos, verfehlt = [None] * len(texte), [None] * len(texte), 0, 0
    for ab, dauer, wort in worte:
        k = ganz.find(wort, pos)
        if k < 0 or k - pos > 200:
            verfehlt += 1
            continue
        pos = k + len(wort)
        for j, (von, bis) in enumerate(bereiche):
            if von <= k < bis:
                anfang[j] = ab if anfang[j] is None else anfang[j]
                schluss[j] = ab + dauer
    stumm = sum(a is None and sprechbar(t) for a, t in zip(anfang, texte))
    rest = sum(z.isalnum() for z in ganz[pos:])
    zweifel = None
    if verfehlt > len(worte) * 0.05 or stumm or rest > 3:
        zweifel = f"{len(worte)} Wörter, davon {verfehlt} nicht zugeordnet, {stumm} Sätze stumm, am Ende fehlen {rest} Zeichen"
    ende = worte[-1][0] + worte[-1][1] if worte else len(ton) // RAHMEN * RAHMEN_MS
    if len(texte) == 1:  # ein einzelner Text braucht keine Zuordnung
        anfang, schluss = [worte[0][0] if worte else 0], [ende]
    return bytes(ton[: (int((ende + PAUSE_MS) / RAHMEN_MS) + 1) * RAHMEN]), anfang, schluss, zweifel


async def holen(texte, dienst):
    """Wie sprechen(), aber mit Wiederholung und Zwischenlager: Nach einem Abbruch oder bei geändertem Stoff
    werden nur die Teilstücke neu gesprochen, die es noch nicht gibt."""
    if not any(map(sprechbar, texte)):
        return STILLE * 2, [None] * len(texte), [None] * len(texte)
    ort = os.path.join(LAGER, hashlib.sha1(json.dumps([2, dienst, texte]).encode()).hexdigest() + ".json")
    async with SPERREN.setdefault(ort, asyncio.Lock()):  # dasselbe Spanisch brauchen mehrere Stimmen gleichzeitig
        return await holen_oder_sprechen(ort, texte, dienst)


async def holen_oder_sprechen(ort, texte, dienst):
    if os.path.exists(ort):
        with open(ort, encoding="utf-8") as f:
            d = json.load(f)
        return base64.b64decode(d["ton"]), d["anfang"], d["ende"]
    vorher = None
    for versuch in range(9):
        try:
            async with JE_STIMME[dienst], GLEICHZEITIG:
                ton, anfang, ende, zweifel = await sprechen(texte, dienst)
            if zweifel and zweifel != vorher:  # noch einmal; kommt wieder dasselbe heraus, liegt es am Text
                vorher = zweifel
                raise ValueError(zweifel)
            break
        except Exception:
            if versuch == 8:
                raise
            await asyncio.sleep(min(60, ERNEUT * 2**versuch))  # überlastet: später noch einmal
    if zweifel and len(texte) > 1:  # in kleineren Gruppen gelingt die Zuordnung
        m = len(texte) // 2
        ton, anfang, ende = await holen(texte[:m], dienst)
        ton2, anfang2, ende2 = await holen(texte[m:], dienst)
        ab = len(ton) // RAHMEN * RAHMEN_MS
        ton += ton2
        anfang, ende = (x + [z if z is None else z + ab for z in y] for x, y in ((anfang, anfang2), (ende, ende2)))
    with open(ort + ".tmp", "w", encoding="utf-8") as f:
        json.dump({"ton": base64.b64encode(ton).decode(), "anfang": anfang, "ende": ende}, f)
    os.replace(ort + ".tmp", ort)
    return ton, anfang, ende


def ausschnitt(ton, von_ms, bis_ms):
    """Schneidet ein Stück heraus. MP3-Rahmen greifen auf bis zu 255 Byte früherer Rahmen zurück. Darum bleiben
    die zwei Rahmen davor stehen, aber stumm geschaltet: Sie liefern nur noch diese Daten."""
    ab = max(0, int(von_ms // RAHMEN_MS))
    bis = min(len(ton) // RAHMEN, int(bis_ms // RAHMEN_MS) + 1)
    out = b""
    for i, k in enumerate((ab - 2, ab - 1)):
        daten = ton[k * RAHMEN + 13 : (k + 1) * RAHMEN] if k >= 0 else bytes(131)
        out += KOPF + bytes([131 * i]) + bytes(8) + daten
    return out + ton[ab * RAHMEN : bis * RAHMEN]


def lauter(ton, stufen):
    """Hebt die Lautstärke um je 1,5 dB an, ohne neu zu kodieren: Dafür gibt es in jedem Rahmen einen 8-Bit-Wert
    (global_gain, Bit 30 bis 37 nach dem Kopf)."""
    b = bytearray(ton)
    for k in range(0, len(b), RAHMEN):
        wert = (b[k + 7] & 3) << 6 | b[k + 8] >> 2
        if wert:
            wert = min(255, wert + stufen)
            b[k + 7] = b[k + 7] & 0xFC | wert >> 6
            b[k + 8] = b[k + 8] & 3 | (wert & 63) << 2
    return bytes(b)


async def mischen(saetze, stimme, ausgleich=0):
    """Setzt gemischte Sätze zusammen. Jede Stimme spricht ihre Stücke am Stück, dann wird geschnitten.
    Liefert (Ton, [Satzanfang oder None], [(von, bis, Text) je Stück])."""
    je_stimme = {}
    for t in (t for s in saetze for t in s):
        # Mitten im Satz lässt ein Komma die Stimme oben, am Ende eines Stücks schließt ein Punkt ab
        t["sprich"] = t["text"] if t["text"][-1] in ".!?:;" or t["pause"] == "trenner" else t["text"] + ","
        je_stimme.setdefault(t["dienst"] or stimme, {})[t["sprich"]] = None
    stuecke = {}
    auftrag = [(dienst, g) for dienst, texte in je_stimme.items() for g in gruppen(list(texte), GRUPPE_STUECKE)]
    for (dienst, g), (ton, anfang, ende) in zip(auftrag, await asyncio.gather(*(holen(g, dienst) for dienst, g in auftrag))):
        for text, von, bis in zip(g, anfang, ende):
            stueck = b"" if von is None else ausschnitt(ton, von - VORLAUF_MS, bis + NACHLAUF_MS)
            stuecke[dienst, text] = stueck if dienst == stimme else lauter(stueck, ausgleich)
    ton, zeiten, stellen = bytearray(), [], []
    for s in saetze:
        zeiten.append(len(ton) // RAHMEN * RAHMEN_MS if s else None)
        for i, t in enumerate(s):
            von = len(ton) // RAHMEN * RAHMEN_MS
            ton += stuecke[t["dienst"] or stimme, t["sprich"]]
            stellen.append((von, len(ton) // RAHMEN * RAHMEN_MS, t["sprich"]))
            ton += STILLE * round(PAUSEN_MS["satz" if i == len(s) - 1 else t["pause"]] / RAHMEN_MS)
    return bytes(ton), zeiten, stellen


async def einsprechen(nr, a):
    ton, zeiten = b"", []
    try:
        async with LEKTIONEN[a["dienst"]]:
            if a.get("teile"):
                ton, zeiten, _ = await mischen(a["teile"], a["dienst"], a.get("ausgleich", 0))
            else:
                for teil, anfang, _ in await asyncio.gather(*(holen(g, a["dienst"]) for g in gruppen(a["texte"]))):
                    basis = len(ton) // RAHMEN * RAHMEN_MS
                    zeiten += [None if t is None else max(basis, round(basis + t - 80)) for t in anfang]
                    ton += teil
        gesamt = len(ton) // RAHMEN * RAHMEN_MS
        zeiten.append(gesamt)
        for i in range(len(zeiten) - 2, -1, -1):  # ohne hörbares Wort: Länge null
            if zeiten[i] is None:
                zeiten[i] = zeiten[i + 1]
        with open(a["datei"] + ".tmp", "wb") as f:
            f.write(ton)
        os.replace(a["datei"] + ".tmp", a["datei"])
        print(json.dumps({"nr": nr, "zeiten": zeiten}), flush=True)
    except Exception as e:
        print(json.dumps({"nr": nr, "fehler": f"{type(e).__name__}: {e}"[:200]}), flush=True)


async def main():
    auftraege = json.load(sys.stdin)
    os.makedirs(LAGER, exist_ok=True)
    laeufe = [asyncio.create_task(einsprechen(i, a)) for i, a in enumerate(auftraege)]
    _, offen = await asyncio.wait(laeufe, timeout=float(os.environ.get("MINUTEN") or 0) * 60 or None)
    for lauf in offen:  # die Zeit ist um: Fertiges ist gesichert, der Rest kommt beim nächsten Mal dran
        lauf.cancel()
    await asyncio.gather(*offen, return_exceptions=True)


if __name__ == "__main__":
    asyncio.run(main())
