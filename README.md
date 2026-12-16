# Moody Flower

Ein kleiner Stimmungstracker fürs Smartphone: Jeden Tag ein schöner Gedanke, und die eigene Comic-Blume blüht auf.

## Spielregeln (Kurzfassung)

- Stimmung 0–100, Start bei 50.
- Positive Nachricht → +1 Stimmung (höchstens einmal pro Kalendertag), Glücksenergie wieder voll.
- Die Glücksenergie sinkt pro Stunde um 1/24. Ist sie leer, verliert die Blume 1 Punkt, danach alle 24 Stunden einen weiteren.
- Bei 0 ist die Blume verwelkt (Game Over). Das Tagebuch bleibt beim Neustart erhalten.
- Alle Daten liegen nur im `localStorage` des Geräts; jedes Gerät hat seine eigene Blume.

## Entwicklung

```bash
npm install
npm run dev      # Entwicklungsserver
npm test         # Tests der Spiellogik
npm run build    # Produktions-Build nach dist/ (inkl. PWA & Icons)
npm run preview  # Build lokal ansehen
```

**Zeitreise-Testmodus:** `?debug` an die Adresse hängen (z. B. `http://localhost:5173/?debug`). Rechts erscheint ein „⏱ Test“-Knopf, mit dem man Zeit vorspulen und die Stimmung setzen kann.

## Projektstruktur

| Datei | Inhalt |
| --- | --- |
| `src/lib/game.js` | Reine Spiellogik (Stimmung, Balken, Strafpunkte), getestet in `game.test.js` |
| `src/lib/store.svelte.js` | App-Zustand + Speichern im `localStorage` |
| `src/lib/Flower.svelte` | Die komplette Blumenszene als SVG, berechnet aus der Stimmung |
| `src/lib/looks.js` | Zeichenstile (aktiv: `pop`; `kawaii` und `strip` sind noch vorhanden) |
| `src/lib/messages.js` | Alle Sprüche über dem Eingabefeld |
| `src/components/` | Screens: Start, Blume, Tagebuch, Anleitung, Game Over |
| `public/icon.svg` | Quelle für alle App-Icons (werden beim Build erzeugt) |

## Veröffentlichen auf Netlify

Die Datei `netlify.toml` enthält bereits alles (Build-Befehl `npm run build`, Ordner `dist`).

- **Per Git:** Repo zu GitHub pushen → in Netlify „Add new site → Import an existing project“ → Repo wählen → Deploy.
- **Per Drag & Drop:** `npm run build` ausführen und den Ordner `dist` auf <https://app.netlify.com/drop> ziehen.
