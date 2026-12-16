# Moody Me

Ein kleiner Stimmungstracker fürs Smartphone: Jeden Tag ein schöner Gedanke, und der eigene Comic-Charakter wird glücklich.
Zum Start wählt man per Wischen zwischen **Moody Flower** (Blume im Garten) und **Moody Monster** (fliegendes Monster am Lagerfeuer im Wald).

## Spielregeln (Kurzfassung)

- Stimmung 0–100, Start bei 50.
- Positive Nachricht → +1 Stimmung (höchstens einmal pro Kalendertag), Glücksenergie wieder voll.
- Die Glücksenergie sinkt pro Stunde um 1/24. Ist sie leer, verliert der Charakter 1 Punkt, danach alle 24 Stunden einen weiteren.
- Bei 0 ist Game Over (Blume verwelkt bzw. Monster fliegt ins Monsterland). Beim Neustart wählt man wieder einen Charakter, das Tagebuch bleibt erhalten.
- Alle Daten liegen nur im `localStorage` des Geräts; jedes Gerät hat seinen eigenen Spielstand.

## Entwicklung

```bash
npm install
npm run dev      # Entwicklungsserver
npm test         # Tests der Spiellogik
npm run build    # Produktions-Build nach dist/ (inkl. PWA & Icons)
npm run preview  # Build lokal ansehen
```

**Zeitreise-Testmodus:** `?debug` an die Adresse hängen (z. B. `http://localhost:5173/?debug`). Rechts erscheint ein „⏱ Test“-Knopf, mit dem man Zeit vorspulen und die Stimmung setzen kann.

**Galerie:** `?galerie` zeigt beide Charaktere in allen Stimmungsstufen, mit Regler.

## Projektstruktur

| Datei | Inhalt |
| --- | --- |
| `src/lib/game.js` | Reine Spiellogik (Stimmung, Balken, Strafpunkte), getestet in `game.test.js` |
| `src/lib/store.svelte.js` | App-Zustand + Speichern im `localStorage` |
| `src/lib/Flower.svelte` | Die komplette Blumenszene als SVG, berechnet aus der Stimmung |
| `src/lib/Monster.svelte` | Die Monsterszene im Wald (Lagerfeuer, Glühwürmchen, Wetter), ebenfalls aus der Stimmung |
| `src/lib/Character.svelte` | Zeigt je nach Charakter Blume oder Monster |
| `src/lib/characters.js` | Texte, die sich zwischen Blume und Monster unterscheiden |
| `src/lib/looks.js` | Zeichenstile (aktiv: `pop`; `kawaii` und `strip` sind noch vorhanden) |
| `src/lib/messages.js` | Alle Sprüche über dem Eingabefeld (je Charakter) |
| `src/components/` | Screens: Start mit Charakterwahl, Hauptscreen, Tagebuch, Anleitung, Game Over |
| `src/lib/legal.js` | Persönliche Angaben für Impressum und Datenschutz (Platzhalter ersetzen!) |
| `src/components/Legal.svelte` | Impressum und Datenschutzerklärung |
| `public/icon.svg` | Quelle für alle App-Icons (werden beim Build erzeugt) |

## Veröffentlichen (GitHub Pages)

Live unter **https://sabrina1809.github.io/MoodyMe/**

Jeder Push auf `main` startet den Workflow `.github/workflows/deploy.yml`: Tests → Build → Veröffentlichung.
Den Fortschritt siehst du im Repo unter **Actions**. Der Unterpfad `/MoodyMe/` ist in `vite.config.js` (`base`) eingestellt.
