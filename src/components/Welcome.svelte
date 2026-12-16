<script>
  // Startscreen: Blume benennen und einpflanzen.
  import Flower from '../lib/Flower.svelte';
  import { plant } from '../lib/store.svelte.js';
  import { NAME_IDEAS } from '../lib/messages.js';

  let { onguide } = $props();

  let name = $state('');
  const ideas = [...NAME_IDEAS].sort(() => Math.random() - 0.5).slice(0, 4);

  function start(e) {
    e.preventDefault();
    if (name.trim()) plant(name);
  }
</script>

<section class="welcome">
  <h1 class="logo"><span>Moody</span><span>Flower</span></h1>

  <div class="preview">
    <Flower mood={76} label="Eine fröhliche Comic-Blume im Garten" />
  </div>

  <div class="card">
    <p>
      Schreib jeden Tag einen <strong>schönen Gedanken</strong> auf, und deine Blume blüht auf.
      Vergisst du sie, lässt sie den Kopf hängen.
    </p>
    <form onsubmit={start}>
      <label for="name">Wie soll deine Blume heißen?</label>
      <input id="name" class="field" maxlength="20" autocomplete="off" placeholder="Name deiner Blume" bind:value={name} />
      <div class="ideas">
        {#each ideas as idea}
          <button type="button" class="chip" onclick={() => (name = idea)}>{idea}</button>
        {/each}
      </div>
      <button class="btn" type="submit" disabled={!name.trim()}>Einpflanzen!</button>
    </form>
  </div>

  <button class="link" type="button" onclick={onguide}>Wie funktioniert Moody Flower?</button>
</section>

<style>
  .welcome {
    display: grid;
    gap: 20px;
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
  .preview {
    width: min(78%, calc(40dvh * 400 / 520));
    margin: 0 auto;
    rotate: 2deg;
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
</style>
