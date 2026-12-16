// Kleine Helfer zum stufenlosen Überblenden von Zahlen und Farben.

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const lerp = (a, b, t) => a + (b - a) * t;

/** Bildet v im Bereich [a, b] auf 0…1 ab (auch rückwärts, wenn a > b). */
export const ramp = (v, a, b) => clamp01((v - a) / (b - a));

function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Mischt zwei Hex-Farben. */
export function mix(c1, c2, t) {
  const a = rgb(c1);
  const b = rgb(c2);
  const c = a.map((x, i) => Math.round(lerp(x, b[i], clamp01(t))));
  return `#${c.map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}

/** Farbverlauf über mehrere Stützpunkte: stops = [[wert, '#farbe'], ...] aufsteigend. */
export function scale(stops, v) {
  if (v <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    const [p1, c1] = stops[i - 1];
    const [p2, c2] = stops[i];
    if (v <= p2) return mix(c1, c2, (v - p1) / (p2 - p1));
  }
  return stops[stops.length - 1][1];
}
