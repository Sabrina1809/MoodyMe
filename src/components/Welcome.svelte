<script>
  // Startscreen: Charakter wählen (wischen), benennen und starten.
  import Character from '../lib/Character.svelte';
  import { plant } from '../lib/store.svelte.js';
  import { CHARACTERS, CHARACTER_KEYS } from '../lib/characters.js';

  let { onguide, onlegal } = $props();

  let name = $state('');
  let index = $state(0);
  let track;

  const c = $derived(CHARACTERS[CHARACTER_KEYS[index]]);
  const shuffled = Object.fromEntries(
    CHARACTER_KEYS.map((k) => [k, [...CHARACTERS[k].nameIdeas].sort(() => Math.random() - 0.5).slice(0, 4)])
  );
  const ideas = $derived(shuffled[c.key]);

  // Beim Wischen: Karte, die am meisten zu sehen ist, ist ausgewählt
  const slideWidth = () => track.firstElementChild.offsetWidth;

  function onScroll() {
    const i = Math.round(track.scrollLeft / slideWidth());
    if (i !== index && i >= 0 && i < CHARACTER_KEYS.length) {
      if (CHARACTERS[CHARACTER_KEYS[index]].nameIdeas.includes(name)) name = '';
      index = i;
    }
  }

  function select(i) {
    track.scrollTo({ left: i * slideWidth(), behavior: 'smooth' });
  }

  function onKey(e) {
    if (e.key === 'ArrowRight') select(Math.min(index + 1, CHARACTER_KEYS.length - 1));
    if (e.key === 'ArrowLeft') select(Math.max(index - 1, 0));
  }

  function start(e) {
    e.preventDefault();
    if (name.trim()) plant(name, c.key);
  }
</script>

<section class="welcome">
  <h1 class="logo" aria-live="polite"><span>Moody</span><span>{c.title.split(" ")[1]}</span></h1>

  <div class="picker">
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class="track" bind:this={track} onscroll={onScroll} onkeydown={onKey} tabindex="0"
      role="listbox" aria-label="Charakter wählen" aria-activedescendant={`pick-${c.key}`}>
      {#each CHARACTER_KEYS as key, i}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <div class="slide" class:current={i === index} id={`pick-${key}`} role="option" aria-selected={i === index}
          onclick={() => i !== index && select(i)}>
          <div class="preview" class:left={i === 0}>
            <Character character={key} mood={key === 'monster' ? 88 : 76} label={CHARACTERS[key].previewLabel} />
          </div>
        </div>
      {/each}
    </div>
    <button class="arrow prev" type="button" aria-label="Vorheriger Charakter" disabled={index === 0} onclick={() => select(index - 1)}>‹</button>
    <button class="arrow next" type="button" aria-label="Nächster Charakter" disabled={index === CHARACTER_KEYS.length - 1} onclick={() => select(index + 1)}>›</button>
  </div>

  <div class="choice">
    <div class="dots">
      {#each CHARACTER_KEYS as key, i}
        <button type="button" class:active={i === index} aria-label={CHARACTERS[key].title} onclick={() => select(i)}></button>
      {/each}
    </div>
    <p class="hint">Wische, um deinen Charakter zu wählen</p>
  </div>

  <div class="card">
    <p>{c.intro}</p>
    <form onsubmit={start}>
      <label for="name">{c.namePrompt}</label>
      <input id="name" class="field" maxlength="20" autocomplete="off" placeholder={c.placeholder} bind:value={name} />
      <div class="ideas">
        {#each ideas as idea}
          <button type="button" class="chip" onclick={() => (name = idea)}>{idea}</button>
        {/each}
      </div>
      <button class="btn" type="submit" disabled={!name.trim()}>{c.startButton}</button>
    </form>
  </div>

  <button class="link" type="button" onclick={onguide}>Wie funktioniert Moody Me?</button>
  <div class="legal-links">
    <button type="button" onclick={() => onlegal('impressum')}>Impressum</button>
    <span aria-hidden="true">·</span>
    <button type="button" onclick={() => onlegal('datenschutz')}>Datenschutz</button>
  </div>
</section>

<style>
  .welcome {
    display: grid;
    gap: 16px;
    padding-top: 8px;
  }
  .logo {
    display: grid;
    justify-items: center;
    font-size: 3.6rem;
    line-height: 0.9;
    rotate: -4deg;
    color: var(--pink);
    -webkit-text-stroke: 2px var(--ink);
    text-shadow: 5px 5px 0 var(--ink);
  }
  .logo span:last-child {
    color: var(--cyan);
    margin-left: 1.4em;
  }

  .picker {
    position: relative;
  }
  .track {
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    overscroll-behavior-x: contain;
    border-radius: 8px;
  }
  .track::-webkit-scrollbar {
    display: none;
  }
  .track:focus-visible {
    outline: 3px dashed var(--ink);
    outline-offset: 4px;
  }
  .track {
    padding-inline: 16%;
  }
  .slide {
    flex: 0 0 68%;
    scroll-snap-align: center;
    padding: 6px 0 14px;
    scale: 0.82;
    opacity: 0.7;
    transition: scale 0.25s, opacity 0.25s;
  }
  .slide.current {
    scale: 1;
    opacity: 1;
  }
  .preview {
    width: min(92%, calc(38dvh * 400 / 520));
    margin: 0 auto;
    rotate: -2deg;
  }
  .preview.left {
    rotate: 2deg;
  }
  .arrow {
    position: absolute;
    top: 50%;
    translate: 0 -50%;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: var(--line);
    background: #fff;
    box-shadow: 3px 3px 0 var(--ink);
    font-size: 1.8rem;
    line-height: 1;
    padding-bottom: 4px;
    cursor: pointer;
    font-family: inherit;
  }
  .arrow:disabled {
    opacity: 0;
    pointer-events: none;
  }
  .prev {
    left: 0;
  }
  .next {
    right: 0;
  }

  .choice {
    display: grid;
    justify-items: center;
    gap: 6px;
    margin-top: -6px;
  }
  .dots {
    display: flex;
    gap: 10px;
  }
  .dots button {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    border: 2.5px solid var(--ink);
    background: #fff;
    padding: 0;
    cursor: pointer;
  }
  .dots button.active {
    background: var(--pink);
  }
  .hint {
    margin: 0;
    font-size: 0.85rem;
    opacity: 0.75;
  }

  p {
    margin: 0 0 14px;
  }
  form {
    display: grid;
    gap: 10px;
  }
  label {
    font-weight: 600;
  }
  .ideas {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .chip {
    border: 2.5px solid var(--ink);
    border-radius: 999px;
    background: var(--yellow-soft);
    padding: 3px 12px;
    cursor: pointer;
    font-size: 0.9rem;
  }
  .link {
    justify-self: center;
    background: none;
    border: none;
    font-weight: 600;
    text-decoration: underline;
    text-decoration-thickness: 2px;
    text-underline-offset: 4px;
    cursor: pointer;
    padding: 6px;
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
