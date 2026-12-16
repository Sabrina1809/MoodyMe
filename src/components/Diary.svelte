<script>
  // Tagebuch: alle positiven Nachrichten, nach Tagen gruppiert.
  import { app, allEntries } from '../lib/store.svelte.js';
  import { dayKey } from '../lib/game.js';
  import { formatDate, formatTime, plural } from '../lib/format.js';

  const entries = $derived(allEntries());
  const currentName = $derived(app.data.game?.flowerName);

  const days = $derived.by(() => {
    const groups = [];
    for (const e of entries) {
      const key = dayKey(e.at);
      let g = groups.at(-1);
      if (!g || g.key !== key) {
        g = { key, at: e.at, items: [] };
        groups.push(g);
      }
      g.items.push(e);
    }
    return groups;
  });
</script>

<section class="diary">
  <header>
    <h1>Tagebuch</h1>
    <p>{plural(entries.length, 'Glücksmoment', 'Glücksmomente')} gesammelt</p>
  </header>

  {#if entries.length === 0}
    <div class="card empty">
      <p>Hier ist noch alles leer. Dein erster schöner Gedanke landet genau hier!</p>
    </div>
  {:else}
    {#each days as day (day.key)}
      <article class="card">
        <h2>{formatDate(day.at)}</h2>
        <ul>
          {#each day.items as e (e.id)}
            <li>
              <div class="meta">
                <time datetime={new Date(e.at).toISOString()}>{formatTime(e.at)} Uhr</time>
                {#if e.flowerName !== currentName}<span class="tag">{e.flowerName}</span>{/if}
                {#if e.rewarded}<span class="plus" title="Hat einen Stimmungspunkt gebracht">+1</span>{/if}
              </div>
              <p>{e.text}</p>
            </li>
          {/each}
        </ul>
      </article>
    {/each}
  {/if}
</section>

<style>
  .diary {
    display: grid;
    gap: 18px;
  }
  header h1 {
    font-size: 2.4rem;
    color: #fff;
    -webkit-text-stroke: 1.5px var(--ink);
    text-shadow: 3px 3px 0 var(--ink);
  }
  header p {
    margin: 2px 0 0;
    font-weight: 500;
  }
  h2 {
    font-size: 1.3rem;
    margin-bottom: 8px;
    color: var(--pink);
    -webkit-text-stroke: 0.6px var(--ink);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 12px;
  }
  li + li {
    border-top: 2px dashed rgba(0, 0, 0, 0.15);
    padding-top: 12px;
  }
  .meta {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.85rem;
    color: var(--ink-soft);
  }
  .tag {
    background: var(--yellow-soft);
    border: 2px solid var(--ink);
    border-radius: 999px;
    padding: 0 8px;
    color: var(--ink);
  }
  .plus {
    margin-left: auto;
    font-family: var(--font-comic);
    font-size: 1.1rem;
    color: var(--green);
    -webkit-text-stroke: 0.6px var(--ink);
  }
  li p {
    margin: 4px 0 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .empty p {
    margin: 0;
  }
</style>
