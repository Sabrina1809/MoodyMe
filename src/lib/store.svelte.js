// App-Zustand: verbindet die reine Spiellogik (game.js) mit dem localStorage des Geräts.
// Jedes Gerät/jeder Browser hat damit seinen eigenen Charakter (Blume oder Monster).
import { createGame, tick, addEntry } from './game.js';

const KEY = 'moodyflower:v1';

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return migrate(JSON.parse(raw));
  } catch {
    // localStorage nicht verfügbar (z. B. privater Modus) – dann ohne Speichern weiter
  }
  return null;
}

/** Ältere Spielstände (nur Blume, Feld "flowerName") auf das aktuelle Format bringen. */
function migrate(data) {
  const fixName = (o) => {
    if (o && o.name === undefined && o.flowerName !== undefined) {
      o.name = o.flowerName;
      delete o.flowerName;
    }
    return o;
  };
  if (data.game) {
    fixName(data.game);
    data.game.character ??= 'flower';
  }
  data.pastEntries = (data.pastEntries ?? []).map(fixName);
  return data;
}

export const app = $state({
  data: load() ?? {
    game: null, // aktueller Charakter (siehe createGame)
    pastEntries: [], // Tagebuch-Einträge früherer Charaktere
    timeOffset: 0, // nur für den Zeitreise-Testmodus
  },
  now: Date.now(),
});

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify($state.snapshot(app.data)));
  } catch {
    // Speichern nicht möglich – App funktioniert trotzdem bis zum Neuladen
  }
}

/** Aktuelle Zeit (inkl. Zeitreise-Versatz im Testmodus). */
export function now() {
  return Date.now() + (app.data.timeOffset || 0);
}

/** Wendet die verstrichene Zeit an. Gibt die Anzahl verlorener Punkte zurück. */
export function refresh() {
  app.now = now();
  const game = app.data.game;
  if (!game) return 0;
  const r = tick(game, app.now);
  if (r.state !== game) {
    app.data.game = r.state;
    persist();
  }
  return r.lost;
}

/** Neuen Charakter starten ('flower' oder 'monster'). */
export function plant(name, character = 'flower') {
  app.now = now();
  app.data.game = createGame(name, app.now, character);
  persist();
}

/** Positive Nachricht abschicken. Gibt zurück, ob es +1 Stimmung gab. */
export function submit(text) {
  app.now = now();
  const r = addEntry(app.data.game, text, app.now);
  app.data.game = r.state;
  persist();
  return r.rewarded;
}

/** Aktuellen Charakter beenden. Die Tagebuch-Einträge bleiben erhalten. */
export function restart() {
  const game = app.data.game;
  if (game) {
    const old = game.entries.map((e) => ({ ...e, name: game.name }));
    app.data.pastEntries = [...app.data.pastEntries, ...old];
  }
  app.data.game = null;
  persist();
}

/** Alle Tagebuch-Einträge (frühere + aktueller Charakter), neueste zuerst. */
export function allEntries() {
  const game = app.data.game;
  const current = game ? game.entries.map((e) => ({ ...e, name: game.name })) : [];
  return [...app.data.pastEntries, ...current].sort((a, b) => b.at - a.at);
}

// ---------- Nur für den Testmodus (?debug) ----------
export function timeTravel(ms) {
  app.data.timeOffset = (app.data.timeOffset || 0) + ms;
  persist();
  return refresh();
}

export function resetTime() {
  app.data.timeOffset = 0;
  persist();
  refresh();
}

export function setMood(value) {
  if (!app.data.game) return;
  app.data.game = { ...app.data.game, mood: Math.max(1, Math.min(100, value)) };
  persist();
}
