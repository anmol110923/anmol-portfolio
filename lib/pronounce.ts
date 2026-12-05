// How brand names should be *spoken*. Applied to everything the voice reads
// (tour, Anmol.ai answers, and the browser fallback voice) — captions and
// page text keep the original spelling.
// Add more entries here if another name comes out wrong.
const rules: [RegExp, string][] = [
  // "GO24" / "GO24 Bottles" / "Go24bottles" → "Go twenty-four Bottles"
  [/\bgo\s?24\s*bottles\b/gi, "Go twenty-four Bottles"],
  [/\bgo\s?24\b/gi, "Go twenty-four Bottles"],
];

export function forSpeech(text: string): string {
  return rules.reduce((t, [re, say]) => t.replace(re, say), text);
}

// Short stable hash so cached tour audio changes whenever the spoken text does.
export function speechVersion(text: string): string {
  const s = forSpeech(text);
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
