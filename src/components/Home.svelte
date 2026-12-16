<script>
  // Hauptscreen: Charakter, Glücksenergie, Botschaft und Eingabefeld.
  import { Tween } from 'svelte/motion';
  import { cubicOut } from 'svelte/easing';
  import Character from '../lib/Character.svelte';
  import StatusBar from './StatusBar.svelte';
  import { app, submit } from '../lib/store.svelte.js';
  import { barFill, msUntilNextLoss, daysAway, canEarnToday, DAY } from '../lib/game.js';
  import { pickMessage, feedbackText } from '../lib/messages.js';

  let { toast } = $props();

  const game = $derived(app.data.game);
  const shown = new Tween(app.data.game.mood, { duration: 1600, easing: cubicOut });
  $effect(() => {
    shown.target = game.mood;
  });

  const fill = $derived(barFill(game, app.now));
  const message = $derived(
    pickMessage({
      character: game.character,
      name: game.name,
      mood: game.mood,
      fill,
      daysAway: daysAway(game, app.now),
      doneToday: !canEarnToday(game, app.now) && game.mood < 100,
      hasEntries: game.entries.length > 0,
      now: app.now,
    })
  );

  const placeholders = [
    'Heute hat mich gefreut, dass …',
    'Ein schöner Moment heute war …',
    'Ich bin dankbar für …',
    'Gelächelt habe ich, als …',
  ];
  const placeholder = placeholders[Math.floor(Math.random() * placeholders.length)];

  let text = $state('');
  let burst = $state(0);
  let lastRewarded = $state(false);

  const confetti = Array.from({ length: 18 }, (_, i) => ({
    x: Math.round(Math.cos((i / 18) * Math.PI * 2) * (90 + (i % 3) * 30)),
    y: Math.round(Math.sin((i / 18) * Math.PI * 2) * (90 + (i % 3) * 30)) - 40,
    r: (i * 47) % 360,
    c: ['#ff4f9a', '#ffcc00', '#2ec4f0', '#9b5cff', '#2fbf4a', '#ffffff'][i % 6],
  }));

  function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    const rewarded = submit(text);
    text = '';
    lastRewarded = rewarded;
    burst += 1;
    toast(feedbackText({ character: game.character, name: game.name, rewarded, mood: game.mood }));
    // Tastatur schließen und nach oben scrollen, damit man die Freude sieht
    document.activeElement?.blur();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }

  function onKey(e) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) send(e);
  }
</script>

<section class="home">
  <header class="top">
    <h1>{game.name}</h1>
    <div class="mood" aria-label={`Stimmung ${game.mood} von 100`}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path d="M12 21 C4 15 2 11 2 8 A5 5 0 0 1 12 6 A5 5 0 0 1 22 8 C22 11 20 15 12 21Z" fill="#ff4f9a" stroke="#161616" stroke-width="2.2" stroke-linejoin="round" />
      </svg>
      <strong>{Math.round(shown.current)}</strong><span>/100</span>
    </div>
  </header>

  <div class="stage">
    <Character character={game.character} mood={shown.current} label={`${game.name}, Stimmung ${game.mood} von 100`} />
    {#key burst}
      {#if burst > 0}
        <div class="confetti" aria-hidden="true">
          {#each confetti as c}
            <span style:--x={`${c.x}px`} style:--y={`${c.y}px`} style:--r={`${c.r}deg`} style:background={c.c}></span>
          {/each}
          {#if lastRewarded}<b class="plus">+1</b>{/if}
        </div>
      {/if}
    {/key}
  </div>

  <StatusBar
    {fill}
    msToEmpty={game.anchorAt + DAY - app.now}
    msToLoss={msUntilNextLoss(game, app.now)}
  />

  <p class="caption">{message}</p>

  <form class="entry" onsubmit={send}>
    <label for="entry" class="sr-only">Dein Glücksmoment</label>
    <textarea id="entry" class="field" rows="3" maxlength="500" {placeholder} bind:value={text} onkeydown={onKey}></textarea>
    <button class="btn" type="submit" disabled={!text.trim()}>Abschicken!</button>
  </form>
</section>

<style>
  .home {
    display: grid;
    gap: 18px;
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  h1 {
    font-size: 2.1rem;
    color: #fff;
    -webkit-text-stroke: 1.5px var(--ink);
    text-shadow: 3px 3px 0 var(--ink);
    overflow-wrap: anywhere;
  }
  .mood {
    display: flex;
    align-items: center;
    gap: 4px;
    background: #fff;
    border: var(--line);
    border-radius: 999px;
    box-shadow: var(--shadow-sm);
    padding: 3px 12px 3px 8px;
    font-weight: 600;
    white-space: nowrap;
  }
  .mood strong {
    font-family: var(--font-comic);
    font-size: 1.4rem;
    font-weight: 400;
    letter-spacing: 1px;
  }
  .mood span {
    font-size: 0.85rem;
    color: var(--ink-soft);
  }
  .stage {
    position: relative;
    width: min(100%, calc(42dvh * 400 / 520));
    margin: 0 auto;
    padding-right: 7px;
  }
  .caption {
    margin: 0;
    background: var(--yellow-soft);
    border: var(--line);
    box-shadow: var(--shadow-sm);
    padding: 10px 14px;
    font-weight: 500;
  }
  .entry {
    display: grid;
    gap: 12px;
  }
  textarea {
    resize: vertical;
    min-height: 84px;
  }

  .confetti {
    position: absolute;
    left: 50%;
    top: 42%;
    pointer-events: none;
  }
  .confetti span {
    position: absolute;
    width: 12px;
    height: 18px;
    border: 2px solid var(--ink);
    border-radius: 50% 50% 50% 50% / 70% 70% 30% 30%;
    animation: burst 1.4s cubic-bezier(0.2, 0.7, 0.3, 1) forwards;
  }
  .plus {
    position: absolute;
    translate: -50% -50%;
    font-family: var(--font-comic);
    font-weight: 400;
    font-size: 4rem;
    color: var(--yellow);
    -webkit-text-stroke: 2px var(--ink);
    text-shadow: 4px 4px 0 var(--ink);
    animation: plus 1.6s ease-out forwards;
  }
  @keyframes burst {
    0% { transform: translate(0, 0) rotate(0) scale(0.3); opacity: 1; }
    100% { transform: translate(var(--x), calc(var(--y) + 60px)) rotate(var(--r)) scale(1); opacity: 0; }
  }
  @keyframes plus {
    0% { scale: 0.2; opacity: 0; }
    20% { scale: 1.2; opacity: 1; }
    35% { scale: 1; }
    80% { opacity: 1; }
    100% { translate: -50% -140%; opacity: 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    .confetti { display: none; }
  }
</style>
