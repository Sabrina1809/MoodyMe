import { describe, it, expect } from 'vitest';
import { pickMessage, feedbackText } from './messages.js';
import { CHARACTER_KEYS, characterOf } from './characters.js';

const base = { name: 'Kalle', mood: 50, fill: 1, daysAway: 0, doneToday: false, hasEntries: true, now: Date.UTC(2026, 0, 5) };
const situations = [
  { daysAway: 3 }, { daysAway: 1 }, { doneToday: true }, { hasEntries: false }, { fill: 0.1 },
  ...[5, 25, 45, 65, 95].map((mood) => ({ mood })),
];

describe('Sprüche', () => {
  for (const character of CHARACTER_KEYS) {
    it(`gibt es für jede Situation (${character})`, () => {
      for (const s of situations) {
        const text = pickMessage({ ...base, ...s, character });
        expect(text).toBeTruthy();
        expect(text).not.toMatch(/\{\w+\}/);
      }
      for (const rewarded of [true, false]) {
        expect(feedbackText({ character, name: 'Kalle', rewarded, mood: 50 })).not.toMatch(/\{\w+\}/);
      }
    });
  }

  it('alte Spielstände ohne Charakter gelten als Blume', () => {
    expect(characterOf({ name: 'Gisela' }).key).toBe('flower');
    expect(characterOf({ character: 'monster' }).key).toBe('monster');
  });
});
