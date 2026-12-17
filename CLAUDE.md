# CLAUDE.md – Moody Me

Projektwissen für Claude Code. Die README beschreibt Nutzung und Struktur; hier steht, was man zusätzlich wissen muss, um sicher weiterzuarbeiten.

## Worum es geht

Moody Me ist ein Stimmungstracker fürs Smartphone (deutsch, Du-Form). Man wählt per Wischen einen Charakter, **Moody Flower** (Blume im Garten) oder **Moody Monster** (pinkes, fliegendes Monster am Lagerfeuer im Wald), gibt ihm einen Namen und schreibt täglich einen schönen Gedanken auf. Kein Backend: Alles liegt im `localStorage` des Geräts.

- Live: https://sabrina1809.github.io/MoodyMe/ (GitHub Pages, Repo `Sabrina1809/MoodyMe`)
- Stack: Svelte 5 (Runes) + Vite 8, vite-plugin-pwa, Vitest. Schriften selbst gehostet (Fredoka, Bangers).
- Die Besitzerin kennt HTML/CSS/JS/Astro; Antworten und UI-Texte auf Deutsch.

## Spielregeln (bewusst so entschieden)

- Stimmung 0–100, Start bei 50.
- Positive Nachricht: höchstens **+1 pro Kalendertag**. Weitere Nachrichten landen trotzdem im Tagebuch und füllen den Balken.
- Glücksenergie: nach jeder Nachricht voll, sinkt pro **voller Stunde** um 1/24, nach 24 h leer.
- Danach je volle 24 h ohne Nachricht −1. Bei 0 Game Over (eigener Screen), Neustart führt zurück zur Charakterwahl.
- Neustart bei lebendem Charakter nur mit Bestätigungsdialog. Das Tagebuch bleibt immer erhalten (`pastEntries`).

## Spielstände nicht kaputt machen (wichtigste Regel)

- Speicherschlüssel ist **`moodyflower:v1`** und darf sich **nie** ändern, auch wenn die App jetzt Moody Me heißt. Sonst starten alle User neu.
- Ändert sich die Struktur des Spielstands, muss `migrate()` in `src/lib/store.svelte.js` alte Stände umstellen. Beispiel: `flowerName` → `name`, fehlendes `character` → `'flower'`.
- Auch die Adresse nicht wechseln (eigene Domain/anderer Hoster = neuer, leerer Speicher). Repo-Umbenennung ändert den Pfad `/MoodyMe/` und bricht Homescreen-Verknüpfungen.
- Nutzer verlieren Stände nur durch Löschen der Website-Daten, Deinstallieren mit Datenlöschung oder auf dem iPhone durch Entfernen des Homescreen-Icons. Jeder Browser und jeder Inkognito-Tab hat einen eigenen Stand.

## Aufbau

- `src/lib/game.js`: reine Spiellogik. Alle Funktionen bekommen `now` übergeben (testbar, ermöglicht Zeitreise im Debug-Modus). Tests in `game.test.js`.
- `src/lib/store.svelte.js`: App-Zustand (`$state`), Laden/Migration/Speichern, Aktionen (`plant(name, character)`, `submit`, `restart`, Debug-Helfer).
- `src/lib/characters.js`: alle Texte, die sich zwischen Blume und Monster unterscheiden; `characterOf(game)` fällt auf die Blume zurück.
- `src/lib/messages.js`: Sprüche über dem Eingabefeld und Rückmeldungen, je Charakter. Auswahl stabil pro Tag (Hash aus Datum). Tests in `messages.test.js`.
- `src/lib/Flower.svelte`, `src/lib/Monster.svelte`: komplette Szenen als prozedurales SVG, stufenlos aus `mood` berechnet (Farben über `scale()`, Werte über `ramp()`/`lerp()` aus `color.js`). `Character.svelte` wählt die passende.
- `src/lib/looks.js`: Zeichenstile der Blume; aktiv ist `pop` (Pop-Comic). `kawaii` und `strip` sind Altbestand.
- `src/lib/legal.js` + `src/components/Legal.svelte`: Impressum und Datenschutz (echte Angaben der Besitzerin). Datenschutz sagt ausdrücklich „kein Tracking, keine Cookies“. Wer Analytics o. Ä. einbaut, muss den Text anpassen. Statistik war bewusst nicht gewünscht.
- `src/components/`: Welcome (Karussell zur Charakterwahl, Titel „Moody Flower“/„Moody Monster“ je Auswahl), Home, Diary, Guide, GameOver, StatusBar, ConfirmDialog, DebugPanel, Gallery.

## Gestaltung

- Pop-Comic-Stil: dicke schwarze Konturen (`#161616`), knallige Farben, Halbton-Punkte, Bangers für Überschriften. Keine Sprechblasen oder Lautmalerei-Bursts (wurden bewusst entfernt).
- Stimmungsbilder: 0 = traurig, grau, Regen. 100 = strahlend, Sonne bzw. Dämmerung mit Glühwürmchen. Neue Charaktere sollten dieselbe Dramaturgie und denselben Stil haben.
- Mobile first. Bühne für die Szene ist ca. `42dvh` hoch, damit das Eingabefeld ohne Scrollen sichtbar bleibt. Untere Navigation fest; Toasts erscheinen über der Navigation.
- Animationen respektieren `prefers-reduced-motion`.
- SVG-Falle: CSS-`scale`/`rotate` nicht auf ein Element mit `transform`-Attribut setzen, sondern in ein eigenes `<g>` verpacken (`transform-box: view-box`, `transform-origin: 0 0`). Gradient-/Clip-IDs immer mit `$props.id()` eindeutig machen.

## Arbeiten am Projekt

```bash
npm run dev      # http://localhost:5173
npm test         # Vitest
npm run build    # nach dist/, inkl. PWA und Icons aus public/icon.svg
npm run preview  # Build unter /MoodyMe/ ansehen
```

- `?debug` an der URL: Zeitreise (+1 Std … +3 Tage) und Stimmung setzen.
- `?galerie`: beide Charaktere in allen Stufen mit Regler. Ideal, um Grafikänderungen zu prüfen.
- Sichtbare Änderungen immer im Handy-Format (375×812) im Browser prüfen, für beide Charaktere und für die Stufen 0, 50 und 100.
- `vite.config.js`: `base` ist `/MoodyMe/` für Build und Preview, `/` für Dev. Wer `start_url` im Manifest setzt, muss den Pfad berücksichtigen.
- Veröffentlichen: Jeder Push auf `main` startet `.github/workflows/deploy.yml` (Tests → Build → GitHub Pages). Vor dem Push fragen, denn er geht direkt live.
- Testdaten im Browser danach aus `localStorage` entfernen.

## Ideen für später (noch nicht umgesetzt)

- Sicherung als Datei exportieren/importieren (Tagebuch schützen, Gerätewechsel).
- `navigator.storage.persist()` anfordern, damit der Browser den Stand nicht von selbst aufräumt.
- Hinweis in der Anleitung, dass jeder Browser einen eigenen Spielstand hat.
- Gemeinsames App-Icon für Moody Me (aktuell noch die Blume in `public/icon.svg`).
