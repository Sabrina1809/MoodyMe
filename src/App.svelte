<script>
  // Vorübergehende Prototyp-Seite zum Vergleichen der Stile.
  // Wird im nächsten Schritt durch die echte App ersetzt.
  import Flower from './lib/Flower.svelte';
  import { LOOKS, LOOK_KEYS } from './lib/looks.js';

  let mood = $state(50);
  let look = $state('strip');
  const stages = [0, 25, 50, 75, 100];
</script>

<main>
  <h1>Moody Flower – Stilvergleich</h1>

  <section class="big">
    <div class="chips">
      {#each LOOK_KEYS as k}
        <button class:active={look === k} onclick={() => (look = k)}>{LOOKS[k].name}</button>
      {/each}
    </div>
    <Flower {mood} {look} />
    <label>
      <span>Stimmung: <strong>{mood}</strong></span>
      <input type="range" min="0" max="100" bind:value={mood} />
    </label>
    <div class="chips">
      {#each stages as s}
        <button class:active={mood === s} onclick={() => (mood = s)}>{s}</button>
      {/each}
    </div>
  </section>

  {#each LOOK_KEYS as k}
    <h2>{LOOKS[k].name}</h2>
    <section class="grid">
      {#each stages as s}
        <figure>
          <Flower mood={s} look={k} />
          <figcaption>Stimmung {s}</figcaption>
        </figure>
      {/each}
    </section>
  {/each}
</main>

<style>
  main {
    max-width: 1100px;
    margin: 0 auto;
    padding: 20px 16px 60px;
  }
  h1 {
    font-size: 1.4rem;
    font-weight: 600;
    text-align: center;
  }
  h2 {
    font-size: 1.15rem;
    font-weight: 600;
    margin: 36px 0 12px;
  }
  .big {
    max-width: 420px;
    margin: 0 auto 20px;
  }
  label {
    display: grid;
    gap: 6px;
    margin-top: 16px;
  }
  input[type='range'] {
    width: 100%;
    accent-color: var(--pink-dark);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: center;
    margin: 12px 0;
  }
  .chips button {
    border: 2.5px solid var(--ink);
    background: #fff;
    border-radius: 999px;
    padding: 4px 14px;
    cursor: pointer;
  }
  .chips button.active {
    background: var(--pink);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 18px;
  }
  figure {
    margin: 0;
  }
  figcaption {
    text-align: center;
    margin-top: 8px;
    color: var(--ink-soft);
  }
</style>
