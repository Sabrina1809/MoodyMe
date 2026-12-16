<script>
  // Galerie aller Stimmungsstufen. Erreichbar über ?galerie in der Adresse.
  import Character from '../lib/Character.svelte';

  let mood = $state(50);
  let character = $state('monster');
  const stages = [0, 25, 50, 75, 100];
</script>

<section class="gallery">
  <h1>Galerie</h1>
  <div class="chips">
    <button class:active={character === 'flower'} onclick={() => (character = 'flower')}>Blume</button>
    <button class:active={character === 'monster'} onclick={() => (character = 'monster')}>Monster</button>
  </div>
  <div class="big"><Character {character} {mood} /></div>
  <label>Stimmung: <strong>{mood}</strong><input type="range" min="0" max="100" bind:value={mood} /></label>
  <div class="grid">
    {#each stages as s}
      <figure><Character {character} mood={s} /><figcaption>{s}</figcaption></figure>
    {/each}
  </div>
</section>

<style>
  .gallery { display: grid; gap: 16px; }
  h1 { font-size: 2.4rem; color: #fff; -webkit-text-stroke: 1.5px var(--ink); text-shadow: 3px 3px 0 var(--ink); }
  .chips { display: flex; gap: 8px; }
  .chips button { border: var(--line); border-radius: 999px; background: #fff; padding: 4px 14px; cursor: pointer; }
  .chips .active { background: var(--pink); color: #fff; }
  .big { width: min(100%, 380px); }
  label { display: grid; gap: 4px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 18px; }
  figure { margin: 0; }
  figcaption { text-align: center; font-weight: 600; margin-top: 6px; }
</style>
