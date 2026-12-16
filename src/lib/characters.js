// Alle Texte, die sich zwischen Blume und Monster unterscheiden.
// Die Sprüche über dem Eingabefeld stehen in messages.js.

export const CHARACTERS = {
  flower: {
    key: 'flower',
    title: 'Moody Flower',
    noun: 'Blume',
    your: 'deine Blume',
    Your: 'Deine Blume',
    previewLabel: 'Eine fröhliche Comic-Blume im Garten',
    intro: 'Schreib jeden Tag einen schönen Gedanken auf, und deine Blume blüht auf. Vergisst du sie, lässt sie den Kopf hängen.',
    namePrompt: 'Wie soll deine Blume heißen?',
    placeholder: 'Name deiner Blume',
    startButton: 'Einpflanzen!',
    gone: 'ist verwelkt',
    goneRule: 'ist deine Blume verwelkt',
    consolation: 'Aber keine Sorge: Im Garten ist Platz für eine neue Blume, und dein Tagebuch bleibt erhalten.',
    nameIdeas: ['Gisela', 'Herr Blümchen', 'Sonnenschein', 'Fridolin', 'Lotti', 'Blümhilde', 'Kalle', 'Mona'],
  },
  monster: {
    key: 'monster',
    title: 'Moody Monster',
    noun: 'Monster',
    your: 'dein Monster',
    Your: 'Dein Monster',
    previewLabel: 'Ein fröhliches, fliegendes Comic-Monster am Lagerfeuer im Wald',
    intro: 'Schreib jeden Tag einen schönen Gedanken auf, und dein Monster fliegt vor Freude. Vergisst du es, lässt es die Hörner hängen.',
    namePrompt: 'Wie soll dein Monster heißen?',
    placeholder: 'Name deines Monsters',
    startButton: 'Losfliegen!',
    gone: 'ist zurück ins Monsterland geflogen',
    goneRule: 'fliegt dein Monster traurig zurück ins Monsterland',
    consolation: 'Aber keine Sorge: Im Monsterland warten noch viele kleine Flatterfreunde, und dein Tagebuch bleibt erhalten.',
    nameIdeas: ['Grummel', 'Flatti', 'Brummbert', 'Krümel', 'Pinky', 'Gustav', 'Mampf', 'Frau Fluff'],
  },
};

export const CHARACTER_KEYS = ['flower', 'monster'];

/** Texte zum Charakter eines Spiels (ältere Spielstände sind immer Blumen). */
export function characterOf(game) {
  return CHARACTERS[game?.character] ?? CHARACTERS.flower;
}
