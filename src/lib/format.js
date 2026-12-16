// Datums- und Zeitformatierung auf Deutsch.
import { HOUR, DAY } from './game.js';

const dateFmt = new Intl.DateTimeFormat('de-DE', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const timeFmt = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' });

export const formatDate = (ms) => dateFmt.format(new Date(ms));
export const formatTime = (ms) => timeFmt.format(new Date(ms));

/** z. B. "17 Std. 5 Min." oder "42 Min." */
export function formatDuration(ms) {
  const totalMin = Math.max(0, Math.ceil(ms / 60000));
  const h = Math.floor(totalMin / 60);
  const min = totalMin % 60;
  if (h === 0) return `${min} Min.`;
  if (min === 0) return `${h} Std.`;
  return `${h} Std. ${min} Min.`;
}

/** Ganze Tage zwischen zwei Zeitpunkten, mindestens 1. */
export function daysBetween(a, b) {
  return Math.max(1, Math.round((b - a) / DAY));
}

export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export { HOUR, DAY };
