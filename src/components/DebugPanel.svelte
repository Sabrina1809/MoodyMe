<script>
  // Zeitreise-Testmodus. Nur sichtbar mit ?debug in der Adresse.
  import { app, timeTravel, resetTime, setMood } from '../lib/store.svelte.js';
  import { HOUR, DAY } from '../lib/game.js';
  import { formatDate, formatTime } from '../lib/format.js';

  let { onlost } = $props();
  let openPanel = $state(false);

  const jump = (ms) => onlost(timeTravel(ms));
</script>

<div class="debug" class:open={openPanel}>
  <button class="toggle" type="button" onclick={() => (openPanel = !openPanel)}>⏱ Test</button>
  {#if openPanel}
    <div class="panel">
      <p><strong>Zeitreise</strong><br />{formatDate(app.now)}, {formatTime(app.now)}</p>
      <div class="row">
        <button type="button" onclick={() => jump(HOUR)}>+1 Std</button>
        <button type="button" onclick={() => jump(6 * HOUR)}>+6 Std</button>
        <button type="button" onclick={() => jump(DAY)}>+1 Tag</button>
        <button type="button" onclick={() => jump(3 * DAY)}>+3 Tage</button>
        <button type="button" onclick={resetTime}>Echtzeit</button>
      </div>
      {#if app.data.game}
        <p><strong>Stimmung</strong> {app.data.game.mood}</p>
        <div class="row">
          {#each [1, 10, 25, 50, 75, 99] as v}
            <button type="button" onclick={() => setMood(v)}>{v}</button>
          {/each}
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .debug {
    position: fixed;
    top: 45%;
    right: 4px;
    z-index: 50;
    font-size: 0.8rem;
  }
  .toggle,
  .row button {
    border: 2px solid #161616;
    border-radius: 6px;
    background: #fff;
    padding: 2px 8px;
    cursor: pointer;
  }
  .panel {
    margin-top: 6px;
    width: 230px;
    background: #fff;
    border: 2px solid #161616;
    border-radius: 8px;
    padding: 8px;
    box-shadow: 3px 3px 0 #161616;
  }
  p {
    margin: 0 0 6px;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-bottom: 8px;
  }
</style>
