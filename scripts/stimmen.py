"""Spricht Lektionen mit edge-tts ein. Wird von stimmen.mjs aufgerufen: Aufträge als JSON über stdin,
je fertiger Datei eine JSON-Zeile über stdout mit den Satzanfängen in Millisekunden (letzter Wert = Gesamtlänge).
"""
import asyncio
import base64
import hashlib
import html
import json
import os
import sys
import tempfile

import edge_tts

RAHMEN, RAHMEN_MS = 144, 24  # MP3 mit 48 kbit/s und 24 kHz: jeder Rahmen hat 144 Byte und dauert 24 ms
GRUPPE = 900  # Zeichen je Anfrage: genug für natürliche Betonung, klein genug für den Dienst
PAUSE_MS = 550
LAGER = os.path.join(tempfile.gettempdir(), "mindora-stimmen")  # fertige Teilstücke


def gruppen(texte):
    g, laenge = [], 0
    for i, t in enumerate(texte):
        if g and laenge + len(t) > GRUPPE:
            yield g
            g, laenge = [], 0
        g.append(i)
        laenge += len(t)
    if g:
        yield g


async def sprechen(texte, dienst):
    """Liefert (Ton, [Anfang je Text oder None]) für eine Gruppe."""
    ganz, bereiche = "", []
    for t in texte:
        t = t.strip()
        if t and t[-1] not in ".!?:;…":
            t += "."
        bereiche.append((len(ganz), len(ganz) + len(t)))
        ganz += t + "\n"
    ton, worte = bytearray(), []
    async for m in edge_tts.Communicate(ganz, dienst, boundary="WordBoundary").stream():
        if m["type"] == "audio":
            ton += m["data"]
        else:
            worte.append((m["offset"] / 10000, m["duration"] / 10000, html.unescape(m["text"])))
    if len(ton) % RAHMEN or any(ton[k] != 0xFF for k in range(0, len(ton), RAHMEN)):
        raise ValueError("unerwartetes MP3-Format")
    anfang, pos, verfehlt = [None] * len(texte), 0, 0
    for ab, _, wort in worte:
        k = ganz.find(wort, pos)
        if k < 0 or k - pos > 200:
            verfehlt += 1
            continue
        pos = k + len(wort)
        for j, (von, bis) in enumerate(bereiche):
            if von <= k < bis and anfang[j] is None:
                anfang[j] = ab
    if not worte or verfehlt > len(worte) * 0.05:
        raise ValueError(f"{verfehlt} von {len(worte)} Wörtern nicht zugeordnet")
    ende = worte[-1][0] + worte[-1][1] + PAUSE_MS
    return bytes(ton[: (int(ende / RAHMEN_MS) + 1) * RAHMEN]), anfang


async def holen(texte, dienst):
    """Wie sprechen(), aber mit Wiederholung und Zwischenlager: Nach einem Abbruch oder bei geändertem Stoff
    werden nur die Teilstücke neu gesprochen, die es noch nicht gibt."""
    ort = os.path.join(LAGER, hashlib.sha1(json.dumps([dienst, texte]).encode()).hexdigest() + ".json")
    if os.path.exists(ort):
        with open(ort, encoding="utf-8") as f:
            d = json.load(f)
        return base64.b64decode(d["ton"]), d["anfang"]
    for versuch in range(5):
        try:
            ton, anfang = await asyncio.wait_for(sprechen(texte, dienst), 240)
            break
        except Exception:
            if versuch == 4:
                raise
            await asyncio.sleep(15 * 2**versuch)  # der Dienst bremst bei zu vielen Anfragen
    with open(ort + ".tmp", "w", encoding="utf-8") as f:
        json.dump({"ton": base64.b64encode(ton).decode(), "anfang": anfang}, f)
    os.replace(ort + ".tmp", ort)
    return ton, anfang


async def auftrag(nr, a, grenze):
    async with grenze:
        await einsprechen(nr, a)


async def einsprechen(nr, a):
    texte = a["texte"]
    ton, zeiten = b"", [None] * len(texte)
    try:
        for g in gruppen(texte):
            teil, anfang = await holen([texte[i] for i in g], a["dienst"])
            basis = len(ton) // RAHMEN * RAHMEN_MS
            for i, t in zip(g, anfang):
                if t is not None:
                    zeiten[i] = max(basis, round(basis + t - 80))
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
    grenze = asyncio.Semaphore(3)
    await asyncio.gather(*(auftrag(i, a, grenze) for i, a in enumerate(auftraege)))


asyncio.run(main())
