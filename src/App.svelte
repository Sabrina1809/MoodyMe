<script>
  import { onMount } from 'svelte';
  import Welcome from './components/Welcome.svelte';
  import Home from './components/Home.svelte';
  import Diary from './components/Diary.svelte';
  import Guide from './components/Guide.svelte';
  import GameOver from './components/GameOver.svelte';
  import DebugPanel from './components/DebugPanel.svelte';
  import Gallery from './components/Gallery.svelte';
  import Legal from './components/Legal.svelte';
  import { app, refresh } from './lib/store.svelte.js';
  import { isGameOver } from './lib/game.js';
  import { plural } from './lib/format.js';
  import { characterOf } from './lib/characters.js';

  const params = new URLSearchParams(location.search);
  const debug = params.has('debug');
  const gallery = params.has('galerie');

  let view = $state('flower'); // 'flower' | 'diary' | 'guide'
  let legal = $state(null); // 'impressum' | 'datenschutz' | null
  let toastMsg = $state('');
  let toastTimer;

  const game = $derived(app.data.game);
  const dead = $derived(game ? isGameOver(game) : false);

  function toast(msg) {
    toastMsg = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toastMsg = ''), 4200);
  }

  function announceLoss(lost) {
    const g = app.data.game;
    if (lost > 0 && g && !isGameOver(g)) {
      toast(`Während du weg warst, hat ${g.name} ${plural(lost, 'Stimmungspunkt', 'Stimmungspunkte')} verloren.`);
    }
  }

  onMount(() => {
    announceLoss(refresh());
    const timer = setInterval(() => announceLoss(refresh()), 30_000);
    const onVisible = () => document.visibilityState === 'visible' && announceLoss(refresh());
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  });

  // Nach Neustart oder neuem Charakter immer zum Charakter zurück
  let lastStart = app.data.game?.startedAt;
  $effect(() => {
    const start = app.data.game?.startedAt;
    if (start !== lastStart) {
      lastStart = start;
      view = 'flower';
      window.scrollTo(0, 0);
    }
  });

  function go(v) {
    view = v;
    legal = null;
    window.scrollTo(0, 0);
  }

  function openLegal(page) {
    legal = page;
    window.scrollTo(0, 0);
  }

  const tabs = $derived([
    { id: 'flower', label: characterOf(game).noun },
    { id: 'diary', label: 'Tagebuch' },
    { id: 'guide', label: 'Anleitung' },
  ]);
</script>

<main class:with-nav={game && !dead && !gallery && !legal}>
  {#if gallery}
    <Gallery />
  {:else if legal}
    <Legal page={legal} onback={() => (legal = null)} onswitch={openLegal} />
  {:else if !game}
    {#if view === 'guide'}
      <Guide onback={() => go('flower')} onlegal={openLegal} />
    {:else}
      <Welcome onguide={() => go('guide')} onlegal={openLegal} />
    {/if}
  {:else if dead}
    {#if view === 'diary'}
      <button class="btn secondary back" type="button" onclick={() => go('flower')}>← Zurück</button>
      <Diary />
    {:else}
      <GameOver ondiary={() => go('diary')} />
    {/if}
  {:else if view === 'diary'}
    <Diary />
  {:else if view === 'guide'}
    <Guide onlegal={openLegal} />
  {:else}
    <Home {toast} />
  {/if}
</main>

{#if game && !dead && !gallery && !legal}
  <nav aria-label="Hauptnavigation">
    {#each tabs as tab}
      <button type="button" class:active={view === tab.id} aria-current={view === tab.id ? 'page' : undefined} onclick={() => go(tab.id)}>
        <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
          {#if tab.id === 'flower' && game?.character === 'monster'}
            <g stroke="#161616" stroke-width="1.6" stroke-linejoin="round">
              <path d="M7 14 Q1 9 0.8 15 Q3 15 4 18 Z M17 14 Q23 9 23.2 15 Q21 15 20 18 Z" fill="#7d1f66" />
              <path d="M7 6 Q5.5 2 7.5 0.8 Q8 3.5 9.5 4.5 Z M17 6 Q18.5 2 16.5 0.8 Q16 3.5 14.5 4.5 Z" fill="#7d1f66" />
              <circle cx="12" cy="11" r="8" fill="#ff5fa8" stroke-width="2" />
              <circle cx="9" cy="10" r="2.8" fill="#fff" />
              <circle cx="15" cy="10" r="2.8" fill="#fff" />
              <path d="M9 14.5 Q12 17.5 15 14.5" fill="none" stroke-width="1.8" stroke-linecap="round" />
              <ellipse cx="12" cy="21" rx="4" ry="2.4" fill="#ff5fa8" />
            </g>
            <circle cx="9.3" cy="10.3" r="1.4" fill="#7b3fd6" /><circle cx="14.7" cy="10.3" r="1.4" fill="#7b3fd6" />
          {:else if tab.id === 'flower'}
            <g stroke="#161616" stroke-width="2" stroke-linejoin="round">
              <path d="M12 13 V22" fill="none" stroke-linecap="round" />
              {#each [0, 72, 144, 216, 288] as a}
                <ellipse cx="12" cy="4.6" rx="3" ry="3.8" transform={`rotate(${a} 12 9)`} fill="#ffffff" />
              {/each}
              <circle cx="12" cy="9" r="3.2" fill="#ffcc00" />
            </g>
          {:else if tab.id === 'diary'}
            <g stroke="#161616" stroke-width="2" stroke-linejoin="round">
              <path d="M4 3 H18 A2 2 0 0 1 20 5 V21 H6 A2 2 0 0 1 4 19 Z" fill="#2ec4f0" />
              <path d="M8 8 H16 M8 12 H14" stroke-linecap="round" />
              <path d="M12 17.5 C9.5 15.8 9 14.8 9 14 A1.6 1.6 0 0 1 12 13.4 A1.6 1.6 0 0 1 15 14 C15 14.8 14.5 15.8 12 17.5Z" fill="#ff4f9a" stroke-width="1.4" />
            </g>
          {:else}
            <g stroke="#161616" stroke-width="2">
              <circle cx="12" cy="12" r="9.5" fill="#9b5cff" />
              <path d="M9.3 9.4 A2.8 2.8 0 1 1 12.8 12.1 C12.2 12.4 12 12.9 12 13.6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" />
              <circle cx="12" cy="17" r="1.1" fill="#fff" stroke="none" />
            </g>
          {/if}
        </svg>
        <span>{tab.label}</span>
      </button>
    {/each}
  </nav>
{/if}

{#if toastMsg}
  <div class="toast" role="status">{toastMsg}</div>
{/if}

{#if debug}
  <DebugPanel onlost={announceLoss} />
{/if}

<style>
  main {
    max-width: 480px;
    margin: 0 auto;
    padding: max(16px, env(safe-area-inset-top)) 16px 32px;
  }
  main.with-nav {
    padding-bottom: calc(96px + env(safe-area-inset-bottom));
  }
  .back {
    font-size: 1.05rem;
    padding: 6px 12px;
    margin-bottom: 16px;
  }

  nav {
    position: fixed;
    left: 50%;
    bottom: max(12px, env(safe-area-inset-bottom));
    translate: -50% 0;
    width: min(448px, calc(100% - 24px));
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    background: var(--paper);
    border: var(--line);
    border-radius: 16px;
    box-shadow: var(--shadow);
    overflow: hidden;
    z-index: 10;
  }
  nav button {
    display: grid;
    justify-items: center;
    gap: 2px;
    padding: 8px 4px 6px;
    background: none;
    border: none;
    font-size: 0.8rem;
    font-weight: 600;
    cursor: pointer;
  }
  nav button + button {
    border-left: var(--line);
  }
  nav button.active {
    background: var(--yellow-soft);
  }
  nav button.active svg {
    scale: 1.15;
  }

  .toast {
    position: fixed;
    left: 50%;
    bottom: calc(100px + env(safe-area-inset-bottom));
    translate: -50% 0;
    width: min(440px, calc(100% - 32px));
    background: #fff;
    border: var(--line);
    border-radius: var(--radius);
    box-shadow: var(--shadow);
    padding: 12px 16px;
    font-weight: 600;
    z-index: 40;
    animation: drop 0.35s cubic-bezier(0.3, 1.4, 0.5, 1);
  }
  @keyframes drop {
    from { translate: -50% 30px; opacity: 0; }
  }
</style>
