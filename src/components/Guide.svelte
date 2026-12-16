<script>
  // Anleitung inkl. "Zum Homescreen hinzufügen" und Neustart.
  import ConfirmDialog from './ConfirmDialog.svelte';
  import { app, restart } from '../lib/store.svelte.js';
  import { isGameOver } from '../lib/game.js';
  import { characterOf } from '../lib/characters.js';

  let { onback = null, onlegal } = $props();

  const game = $derived(app.data.game);
  let confirmOpen = $state(false);
  // Ohne laufendes Spiel (Aufruf vom Startscreen) neutral formulieren
  const c = $derived(game ? characterOf(game) : null);
  const Your = $derived(c ? c.Your : "Dein Charakter");
  const your = $derived(c ? c.your : "dein Charakter");

  function askRestart() {
    if (isGameOver(game)) restart();
    else confirmOpen = true;
  }
</script>

<section class="guide">
  <header>
    {#if onback}
      <button class="btn secondary back" type="button" onclick={onback}>← Zurück</button>
    {/if}
    <h1>So geht's</h1>
  </header>

  <article class="card">
    <h2>Was ist Moody Me?</h2>
    <p>
      Dein kleiner Glücksbegleiter! Zum Start wählst du, wer bei dir einzieht: <strong>Moody Flower</strong>, die
      Comic-Blume im Garten, oder <strong>Moody Monster</strong>, das kleine fliegende Monster am Lagerfeuer im Wald. Beide leben
      von schönen Gedanken. Jeden Tag, an dem du etwas Positives erzählst, geht es ihnen ein bisschen besser. Ganz
      nebenbei sammelst du so ein Tagebuch voller schöner Momente.
    </p>
  </article>

  <article class="card">
    <h2>Die Spielregeln</h2>
    <ul>
      <li><strong>Stimmung 0–100:</strong> {Your} startet bei 50, entspannt und zufrieden.</li>
      <li><strong>+1 pro Tag:</strong> Schreib einen schönen Gedanken auf, und die Stimmung steigt um einen Punkt. Pro Kalendertag gibt es höchstens einen Punkt, aufschreiben kannst du so viel du willst.</li>
      <li><strong>Glücksenergie:</strong> Nach jeder Nachricht ist der Balken voll. Pro Stunde sinkt er um 1/24, nach 24 Stunden ist er leer.</li>
      <li><strong>Leerer Balken:</strong> Kommt dann keine neue Nachricht, verliert {your} einen Punkt, und danach alle 24 Stunden einen weiteren.</li>
      <li><strong>Bei 0</strong> {c ? c.goneRule : "ist das Spiel vorbei"}. Dann startest du neu und wählst wieder Blume oder Monster. Dein Tagebuch bleibt erhalten.</li>
    </ul>
  </article>

  <article class="card">
    <h2>Was zählt als schöner Gedanke?</h2>
    <p>Alles, was dich auch nur ein kleines bisschen froh gemacht hat, zum Beispiel:</p>
    <ul class="examples">
      <li>„Der erste Kaffee heute war perfekt.“</li>
      <li>„Eine Freundin hat mir eine lustige Sprachnachricht geschickt.“</li>
      <li>„Ich habe endlich die Steuererklärung erledigt!“</li>
      <li>„Im Park hat mich ein Hund angelächelt.“</li>
    </ul>
  </article>

  <article class="card">
    <h2>Als App auf den Homescreen</h2>
    <p>So hast du Moody Me immer griffbereit, und dein Spielstand ist auf dem iPhone auch vor dem automatischen Aufräumen des Browsers geschützt:</p>
    <h3>iPhone & iPad (Safari)</h3>
    <ol>
      <li>Unten auf das <strong>Teilen-Symbol</strong> tippen (Quadrat mit Pfeil nach oben).</li>
      <li><strong>„Zum Home-Bildschirm“</strong> wählen.</li>
      <li>Auf <strong>„Hinzufügen“</strong> tippen.</li>
    </ol>
    <h3>Android (Chrome)</h3>
    <ol>
      <li>Oben rechts auf das <strong>Menü ⋮</strong> tippen.</li>
      <li><strong>„App installieren“</strong> oder <strong>„Zum Startbildschirm hinzufügen“</strong> wählen.</li>
    </ol>
  </article>

  <article class="card">
    <h2>Wo sind meine Daten?</h2>
    <p>
      Nur auf diesem Gerät, in diesem Browser. Niemand sonst kann dein Tagebuch lesen. Öffnest du den Link
      auf einem anderen Gerät, beginnt dort ein ganz neues Spiel. Löschst du die Browserdaten, ist auch dein
      Spielstand weg.
    </p>
  </article>

  {#if game}
    <article class="card">
      <h2>Neu anfangen</h2>
      <p>Du möchtest neu anfangen und wieder zwischen Blume und Monster wählen? Deine bisherigen Einträge bleiben im Tagebuch.</p>
      <button class="btn cyan" type="button" onclick={askRestart}>Neu anfangen</button>
    </article>
  {/if}

  <div class="legal-links">
    <button type="button" onclick={() => onlegal('impressum')}>Impressum</button>
    <span aria-hidden="true">·</span>
    <button type="button" onclick={() => onlegal('datenschutz')}>Datenschutz</button>
  </div>
</section>

{#if game}
  <ConfirmDialog
    open={confirmOpen}
    title="Wirklich neu anfangen?"
    text={`${game.name} ist noch da und hat Stimmung ${game.mood}. Wenn du neu anfängst, ist ${game.name} weg (dein Tagebuch bleibt).`}
    confirmLabel="Ja, neu anfangen"
    cancelLabel={`${game.name} behalten`}
    onconfirm={() => {
      confirmOpen = false;
      restart();
    }}
    oncancel={() => (confirmOpen = false)}
  />
{/if}

<style>
  .guide {
    display: grid;
    gap: 18px;
  }
  header {
    display: grid;
    gap: 12px;
    justify-items: start;
  }
  .back {
    font-size: 1.05rem;
    padding: 6px 12px;
  }
  header h1 {
    font-size: 2.4rem;
    color: #fff;
    -webkit-text-stroke: 1.5px var(--ink);
    text-shadow: 3px 3px 0 var(--ink);
  }
  h2 {
    font-size: 1.45rem;
    color: var(--pink);
    -webkit-text-stroke: 0.6px var(--ink);
    margin-bottom: 8px;
  }
  h3 {
    font-family: inherit;
    font-size: 1rem;
    font-weight: 600;
    letter-spacing: 0;
    margin: 12px 0 4px;
  }
  p {
    margin: 0 0 8px;
  }
  ul,
  ol {
    margin: 0;
    padding-left: 1.2em;
    display: grid;
    gap: 6px;
  }
  .examples {
    font-style: italic;
  }
.legal-links {
    display: flex;
    justify-content: center;
    gap: 6px;
    font-size: 0.8rem;
    opacity: 0.75;
  }
  .legal-links button {
    background: none;
    border: none;
    padding: 4px;
    cursor: pointer;
    font: inherit;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
</style>
