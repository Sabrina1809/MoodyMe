import { describe, it, expect } from 'vitest';
import {
  createGame, tick, addEntry, barFill, msUntilNextLoss, daysAway, canEarnToday,
  isGameOver, HOUR, DAY,
} from './game.js';

// Fester Startzeitpunkt: 16.12.2026, 10:00 Ortszeit
const T0 = new Date(2026, 11, 16, 10, 0, 0).getTime();

describe('createGame', () => {
  it('startet bei 50 mit vollem Balken', () => {
    const g = createGame('  Gisela ', T0);
    expect(g.mood).toBe(50);
    expect(g.name).toBe('Gisela');
    expect(barFill(g, T0)).toBe(1);
    expect(g.character).toBe('flower');
  });

  it('merkt sich den gewählten Charakter', () => {
    expect(createGame('Kalle', T0, 'monster').character).toBe('monster');
  });
});

describe('Balken', () => {
  it('fällt pro voller Stunde um 1/24', () => {
    const g = createGame('A', T0);
    expect(barFill(g, T0 + 59 * 60 * 1000)).toBe(1);
    expect(barFill(g, T0 + HOUR)).toBeCloseTo(23 / 24);
    expect(barFill(g, T0 + 12 * HOUR)).toBeCloseTo(0.5);
    expect(barFill(g, T0 + DAY)).toBe(0);
    expect(barFill(g, T0 + 3 * DAY)).toBe(0);
  });

  it('ist nach einer Nachricht wieder voll', () => {
    let g = createGame('A', T0);
    g = addEntry(g, 'Sonne!', T0 + 20 * HOUR).state;
    expect(barFill(g, T0 + 20 * HOUR)).toBe(1);
  });
});

describe('Stimmungsverlust', () => {
  it('verliert nichts vor Ablauf von 24 h', () => {
    const g = createGame('A', T0);
    expect(tick(g, T0 + DAY - 1).lost).toBe(0);
  });

  it('verliert 1 Punkt pro vollen 24 h', () => {
    let g = createGame('A', T0);
    let r = tick(g, T0 + DAY);
    expect(r.lost).toBe(1);
    expect(r.state.mood).toBe(49);
    r = tick(r.state, T0 + DAY + 5 * HOUR);
    expect(r.lost).toBe(0);
    r = tick(r.state, T0 + 7 * DAY);
    expect(r.lost).toBe(6);
    expect(r.state.mood).toBe(43);
  });

  it('zieht nicht doppelt ab, wenn tick mehrfach läuft', () => {
    let g = createGame('A', T0);
    g = tick(g, T0 + 2 * DAY).state;
    g = tick(g, T0 + 2 * DAY).state;
    expect(g.mood).toBe(48);
  });

  it('meldet den nächsten Verlust korrekt', () => {
    let g = createGame('A', T0);
    expect(msUntilNextLoss(g, T0 + 10 * HOUR)).toBe(14 * HOUR);
    g = tick(g, T0 + DAY + HOUR).state;
    expect(msUntilNextLoss(g, T0 + DAY + HOUR)).toBe(23 * HOUR);
    expect(daysAway(g, T0 + DAY + HOUR)).toBe(1);
  });
});

describe('Nachrichten', () => {
  it('gibt +1 und setzt die Uhr zurück', () => {
    let g = createGame('A', T0);
    const r = addEntry(g, 'Kaffee mit Freundin', T0 + HOUR);
    expect(r.rewarded).toBe(true);
    expect(r.state.mood).toBe(51);
    expect(r.state.entries).toHaveLength(1);
    expect(tick(r.state, T0 + HOUR + DAY - 1).lost).toBe(0);
  });

  it('gibt höchstens +1 pro Kalendertag, speichert aber alles', () => {
    let g = createGame('A', T0);
    g = addEntry(g, 'eins', T0).state;
    const r = addEntry(g, 'zwei', T0 + HOUR);
    expect(r.rewarded).toBe(false);
    expect(r.state.mood).toBe(51);
    expect(r.state.entries).toHaveLength(2);
    expect(canEarnToday(r.state, T0 + 2 * HOUR)).toBe(false);
    // nächster Kalendertag
    const tomorrow = new Date(2026, 11, 17, 8, 0).getTime();
    expect(canEarnToday(r.state, tomorrow)).toBe(true);
    expect(addEntry(r.state, 'drei', tomorrow).state.mood).toBe(52);
  });

  it('zieht verpasste Tage vor der neuen Nachricht ab', () => {
    let g = createGame('A', T0);
    const r = addEntry(g, 'wieder da', T0 + 3 * DAY + HOUR);
    expect(r.state.mood).toBe(48); // 50 − 3 + 1
  });

  it('lehnt leere Nachrichten ab', () => {
    expect(() => addEntry(createGame('A', T0), '   ', T0)).toThrow();
  });

  it('bleibt bei maximal 100', () => {
    let g = { ...createGame('A', T0), mood: 100 };
    const r = addEntry(g, 'yay', T0);
    expect(r.state.mood).toBe(100);
    expect(r.rewarded).toBe(false);
  });
});

describe('Game Over', () => {
  it('endet bei 0 und merkt sich den Zeitpunkt', () => {
    let g = { ...createGame('A', T0), mood: 2 };
    const r = tick(g, T0 + 10 * DAY);
    expect(r.state.mood).toBe(0);
    expect(r.lost).toBe(2);
    expect(isGameOver(r.state)).toBe(true);
    expect(r.state.gameOverAt).toBe(T0 + 2 * DAY);
  });

  it('nimmt nach Game Over keine Punkte mehr an', () => {
    let g = { ...createGame('A', T0), mood: 1 };
    const r = addEntry(g, 'zu spät', T0 + 2 * DAY);
    expect(r.state.mood).toBe(0);
    expect(r.state.entries).toHaveLength(0);
  });
});
