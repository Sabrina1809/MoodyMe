// Die kleinen Botschaften über dem Eingabefeld.
// Pro Situation gibt es mehrere Sprüche; welcher erscheint, hängt vom Tag ab,
// damit der Text nicht bei jedem Neuladen wechselt.
import { dayKey } from './game.js';

const POOLS = {
  first: [
    'Hallo! Ich bin {name} und ganz frisch eingepflanzt. Erzählst du mir, was heute schön war?',
    '{name} reckt neugierig die Blätter nach dir. Ein schöner Gedanke wäre jetzt das perfekte Frühstück!',
    'Willkommen im Beet! {name} wartet gespannt auf deinen allerersten Glücksmoment.',
  ],
  doneToday: [
    'Mmmh, lecker Glück! {name} hat für heute alles, was sie braucht. Morgen gern wieder!',
    'Danke! {name} speichert das ganz tief in ihren Wurzeln.',
    '{name} summt vergnügt vor sich hin. Fällt dir noch mehr ein? Ins Tagebuch passt immer was!',
    'Heute schon gegossen, mit purem Sonnenschein. {name} sagt danke und bis morgen!',
  ],
  awayLong: [
    'Da bist du ja wieder! {days} Tage ohne Glücksmoment, {name} hat dich richtig vermisst. Was ist inzwischen Schönes passiert?',
    '{days} Tage Funkstille … {name} hat schon die Blätter hängen lassen. Ein schöner Gedanke wirkt jetzt Wunder!',
    'Willkommen zurück! {name} hat {days} Tage lang sehnsüchtig zum Gartentor geschaut. Erzähl, was war gut?',
  ],
  awayOne: [
    'Die Glücksenergie ist leer! {name} braucht dringend einen schönen Gedanken.',
    'Huch, ein ganzer Tag ohne Sonnenstrahl. Hast du zwischendurch etwas Schönes erlebt?',
    '{name} hat einen Punkt verloren und schaut dich mit großen Augen an. Holst du ihn zurück?',
  ],
  barLow: [
    'Die Energie wird knapp! Noch ein paar Stunden, dann wird {name} ganz schön mopsig.',
    'Psst … {name} hätte gern bald wieder etwas Schönes zu hören.',
    'Tick, tack! Ein kleiner Glücksmoment, bevor der Balken leer ist?',
  ],
  mood0: [
    '{name} sitzt im Dauerregen. Jeder noch so kleine Lichtblick hilft, auch ein leckerer Kaffee zählt!',
    'Oh je, {name} ist ziemlich verwelkt. Kannst du sie mit etwas Schönem aufpäppeln?',
    'Grau, grauer, {name}. Zeit für eine Portion Sonnenschein aus deinem Tag!',
  ],
  mood1: [
    '{name} lässt den Kopf hängen. Ein schöner Gedanke von dir, und sie richtet sich wieder auf!',
    'Ein paar Wolken zu viel bei {name}. Was war heute gut, und sei es nur ein kleines bisschen?',
    'Kleiner Tipp: Auch „Die Sonne schien beim Aufwachen“ zählt als Glücksmoment!',
  ],
  mood2: [
    '{name} ist ganz zufrieden. Mit einem schönen Gedanken wird es noch besser!',
    'Alles im grünen Bereich! Was hat dich heute gefreut?',
    '{name} wartet schon gespannt auf deinen Glücksmoment des Tages.',
  ],
  mood3: [
    '{name} strahlt schon ordentlich. Legst du noch einen drauf?',
    'Die Sonne lacht, {name} auch. Und was war bei dir heute schön?',
    'Läuft bei euch! Erzähl {name}, was dich heute glücklich gemacht hat.',
  ],
  mood4: [
    '{name} strahlt mit der Sonne um die Wette, und das hat sie ganz allein dir zu verdanken!',
    'Schmetterlinge im Bauch, Schmetterlinge um die Blüte! Was war heute dein Highlight?',
    'Glücksblume in Höchstform! Halt sie mit einem schönen Gedanken da oben.',
  ],
};

const REWARD = [
  '+1! {name} wächst vor Freude ein Stückchen.',
  '+1! {name} macht einen kleinen Freudentanz.',
  '+1! Das ging direkt in die Blüte.',
];
const NO_REWARD = [
  'Ab ins Tagebuch! Den Punkt für heute hat {name} schon, aber Glück kann man nie genug sammeln.',
  'Notiert! Heute gab es schon einen Punkt, trotzdem freut sich {name} riesig.',
];
const MAXED = ['Notiert! {name} ist schon auf 100, glücklicher geht es kaum.'];

function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function fill(text, vars) {
  return text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}

/** Wählt den passenden Spruch für die aktuelle Situation. */
export function pickMessage({ name, mood, fill: bar, daysAway, doneToday, hasEntries, now }) {
  let key;
  if (daysAway >= 2) key = 'awayLong';
  else if (daysAway === 1) key = 'awayOne';
  else if (doneToday) key = 'doneToday';
  else if (!hasEntries) key = 'first';
  else if (bar <= 0.25) key = 'barLow';
  else key = `mood${Math.min(4, Math.floor(mood / 20))}`;

  const pool = POOLS[key];
  const text = pool[hash(`${dayKey(now)}-${key}`) % pool.length];
  return fill(text, { name, days: daysAway });
}

/** Rückmeldung direkt nach dem Abschicken. */
export function feedbackText({ name, rewarded, mood }) {
  const pool = rewarded ? REWARD : mood >= 100 ? MAXED : NO_REWARD;
  return fill(pool[Math.floor(Math.random() * pool.length)], { name });
}

export const NAME_IDEAS = ['Gisela', 'Herr Blümchen', 'Sonnenschein', 'Fridolin', 'Lotti', 'Blümhilde', 'Kalle', 'Mona'];
