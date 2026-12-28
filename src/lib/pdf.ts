// Liest den Text aus einem PDF – komplett auf dem Gerät.

interface PdfStueck {
  str: string;
  hasEOL?: boolean;
  transform?: number[];
  height?: number;
}

/** Setzt die Textstücke einer PDF-Seite zu Zeilen zusammen; eine Leerzeile steht nur, wo wirklich ein Absatz beginnt. */
export function pdfZeilen(stuecke: PdfStueck[]): string {
  let text = '';
  let vorher: { y: number; hoehe: number } | null = null;
  const umbruch = () => {
    if (text && !text.endsWith('\n')) text += '\n';
  };
  for (const s of stuecke) {
    if (s.str.trim()) {
      const y = s.transform?.[5] ?? 0;
      const hoehe = s.height || Math.abs(s.transform?.[3] ?? 0) || 10;
      if (vorher) {
        const abstand = Math.abs(y - vorher.y);
        const zeile = Math.max(hoehe, vorher.hoehe);
        if (abstand > zeile / 2) umbruch(); // kleiner Versatz: hoch- oder tiefgestellt, noch dieselbe Zeile
        if (abstand > zeile * 1.8) text += '\n';
      }
      vorher = { y, hoehe };
    }
    text += s.str;
    if (s.hasEOL) umbruch();
  }
  return text.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

export async function extractPdf(file: File, onProgress: (p: number) => void): Promise<string> {
  const pdfjs = await import('pdfjs-dist');
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages: string[] = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const content = await (await doc.getPage(p)).getTextContent();
    pages.push(pdfZeilen(content.items.filter((it) => 'str' in it)));
    onProgress(p / doc.numPages);
  }
  return pages.join('\n\n');
}
