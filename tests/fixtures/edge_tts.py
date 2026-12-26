"""Attrappe des Sprachdienstes für tests/einsprechen.test.ts: spricht nichts, liefert nur MP3-Rahmen und Wortgrenzen.
In der Datei PROTOKOLL steht je Anfrage eine Zeile mit der Zahl der Anfragen, die gerade gleichzeitig laufen."""
import asyncio
import os
import re

RAHMEN = bytes([0xFF, 0xF3, 0x64, 0xC4]) + bytes(140)  # 24 ms
laufend = 0
gehangen = set()


class Communicate:
    def __init__(self, text, voice, boundary=None):
        self.text = text

    async def stream(self):
        global laufend
        laufend += 1
        with open(os.environ["PROTOKOLL"], "a", encoding="utf-8") as f:
            f.write(f"{laufend} {self.text[:20]!r}\n")
        try:
            if "hängt beim ersten Mal" in self.text and self.text not in gehangen:  # beim ersten Mal kommt nichts mehr
                gehangen.add(self.text)
                await asyncio.sleep(60)
            for i, wort in enumerate(re.findall(r"\w+", self.text)):
                if i % 20 == 0:
                    await asyncio.sleep(0.05)
                yield {"type": "audio", "data": RAHMEN * 10}
                yield {"type": "WordBoundary", "offset": i * 240 * 10000, "duration": 200 * 10000, "text": wort}
        finally:
            laufend -= 1
