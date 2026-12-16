// Spiellogik von Moody Me – reine Funktionen ohne Browser-Abhängigkeiten.
// Alle Funktionen bekommen "now" (Millisekunden) übergeben, damit sie testbar sind
// und der Zeitreise-Modus funktioniert.

export const HOUR = 60 * 60 * 1000;
export const DAY = 24 * HOUR;

export const START_MOOD = 50;
export const MIN_MOOD = 0;
export const MAX_MOOD = 100;
export const STATE_VERSION = 1;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** Lokales Kalenderdatum als "YYYY-MM-DD". */
export function dayKey(ms) {
  const d = new Date(ms);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Neues Spiel. Der Balken startet voll, damit man 24 h Zeit für die erste Nachricht hat. */
export function createGame(name, now, character = 'flower') {
  return {
    version: STATE_VERSION,
    character, // 'flower' oder 'monster'
    name: name.trim(),
    mood: START_MOOD,
    startedAt: now,
    anchorAt: now, // Zeitpunkt, ab dem der Balken leerläuft (letzte Nachricht oder Spielstart)
    penaltiesApplied: 0, // seit anchorAt bereits abgezogene Punkte
    lastRewardDay: null, // Kalendertag, an dem zuletzt +1 vergeben wurde
    gameOverAt: null,
    entries: [], // { id, text, at, rewarded }
  };
}

export function isGameOver(state) {
  return state.gameOverAt !== null;
}

/**
 * Wendet die verstrichene Zeit an: pro vollen 24 h ohne Nachricht −1 Stimmung.
 * Gibt einen neuen State und die Anzahl neu abgezogener Punkte zurück.
 */
export function tick(state, now) {
  if (isGameOver(state)) return { state, lost: 0 };
  const elapsed = Math.max(0, now - state.anchorAt);
  const due = Math.floor(elapsed / DAY);
  const lost = due - state.penaltiesApplied;
  if (lost <= 0) return { state, lost: 0 };

  // Zeitpunkt, an dem die Blume auf 0 fiel (für den Game-Over-Screen)
  const room = state.mood - MIN_MOOD;
  const mood = clamp(state.mood - lost, MIN_MOOD, MAX_MOOD);
  const gameOverAt =
    mood === MIN_MOOD ? state.anchorAt + (state.penaltiesApplied + room) * DAY : null;

  return {
    state: { ...state, mood, penaltiesApplied: due, gameOverAt },
    lost: Math.min(lost, room),
  };
}

/**
 * Neue positive Nachricht. Füllt den Balken immer wieder auf;
 * +1 Stimmung gibt es höchstens einmal pro Kalendertag.
 */
export function addEntry(state, text, now) {
  const clean = text.trim();
  if (!clean) throw new Error('Leere Nachricht');
  const { state: s } = tick(state, now);
  if (isGameOver(s)) return { state: s, rewarded: false };

  const today = dayKey(now);
  const rewarded = s.lastRewardDay !== today && s.mood < MAX_MOOD;
  const entry = {
    id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
    text: clean,
    at: now,
    rewarded,
  };

  return {
    state: {
      ...s,
      mood: rewarded ? s.mood + 1 : s.mood,
      lastRewardDay: rewarded ? today : s.lastRewardDay,
      anchorAt: now,
      penaltiesApplied: 0,
      entries: [...s.entries, entry],
    },
    rewarded,
  };
}

/** Kann heute noch ein Stimmungspunkt verdient werden? */
export function canEarnToday(state, now) {
  return state.lastRewardDay !== dayKey(now) && state.mood < MAX_MOOD;
}

/** Füllstand des Balkens 0…1, fällt pro voller Stunde um 1/24. */
export function barFill(state, now) {
  const hours = Math.floor(Math.max(0, now - state.anchorAt) / HOUR);
  return clamp((24 - hours) / 24, 0, 1);
}

/** Millisekunden bis zum nächsten Stimmungsverlust. */
export function msUntilNextLoss(state, now) {
  const next = state.anchorAt + (state.penaltiesApplied + 1) * DAY;
  return Math.max(0, next - now);
}

/** Ganze Tage seit der letzten Nachricht (bzw. Spielstart). */
export function daysAway(state, now) {
  return Math.floor(Math.max(0, now - state.anchorAt) / DAY);
}
