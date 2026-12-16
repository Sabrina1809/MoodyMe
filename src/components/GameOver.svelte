<script>
  // Game Over: die Blume ist verwelkt.
  import Flower from '../lib/Flower.svelte';
  import { app, restart } from '../lib/store.svelte.js';
  import { daysBetween, plural } from '../lib/format.js';

  let { ondiary } = $props();

  const game = $derived(app.data.game);
  const days = $derived(daysBetween(game.startedAt, game.gameOverAt ?? app.now));
  const count = $derived(game.entries.length);
</script>

<section class="gameover">
  <h1>Oh nein!</h1>

  <div class="stage">
    <Flower mood={0} label={`${game.flowerName} ist verwelkt`} />
  </div>

  <div class="card">
    <h2>{game.flowerName} ist verwelkt</h2>
    <p>
      {game.flowerName} hat {plural(days, 'Tag', 'Tage')} bei dir gelebt
      {#if count > 0}
        und {plural(count, 'Glücksmoment', 'Glücksmomente')} mit dir gesammelt. Danke für jeden einzelnen davon!
      {:else}
        und leider nie einen schönen Gedanken zu hören bekommen.
      {/if}
    </p>
    <p>Aber keine Sorge: Im Garten ist Platz für eine neue Blume, und dein Tagebuch bleibt erhalten.</p>
    <div class="actions">
      <button class="btn" type="button" onclick={restart}>Neue Blume pflanzen</button>
      {#if count > 0}
        <button class="btn secondary" type="button" onclick={ondiary}>Tagebuch lesen</button>
      {/if}
    </div>
  </div>
</section>

<style>
  .gameover {
    display: grid;
    gap: 18px;
  }
  h1 {
    text-align: center;
    font-size: 3.2rem;
    rotate: -3deg;
    color: var(--cyan);
    -webkit-text-stroke: 2px var(--ink);
    text-shadow: 4px 4px 0 var(--ink);
  }
  .stage {
    width: min(86%, calc(46dvh * 400 / 520));
    margin: 0 auto;
    filter: grayscale(0.35);
  }
  h2 {
    font-size: 1.6rem;
    margin-bottom: 8px;
  }
  p {
    margin: 0 0 10px;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 14px;
  }
</style>
