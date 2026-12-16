<script>
  // Glücksenergie: voll nach einer Nachricht, leert sich in 24 Stunden.
  import { formatDuration } from '../lib/format.js';
  import { mix } from '../lib/color.js';

  let { fill, msToEmpty, msToLoss } = $props();

  const empty = $derived(fill <= 0);
  const color = $derived(fill > 0.5 ? mix('#ffcc00', '#2fbf4a', (fill - 0.5) * 2) : mix('#ff4f6a', '#ffcc00', fill * 2));
</script>

<div class="status" class:empty>
  <div class="head">
    <span class="label">Glücksenergie</span>
    <span class="time">
      {#if empty}
        leer! Punktverlust in {formatDuration(msToLoss)}
      {:else}
        noch {formatDuration(msToEmpty)}
      {/if}
    </span>
  </div>
  <div
    class="bar"
    role="progressbar"
    aria-label="Glücksenergie"
    aria-valuemin="0"
    aria-valuemax="24"
    aria-valuenow={Math.round(fill * 24)}
  >
    <div class="fill" style:width={`${fill * 100}%`} style:background-color={color}></div>
  </div>
</div>

<style>
  .head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
    margin-bottom: 6px;
  }
  .label {
    font-family: var(--font-comic);
    font-size: 1.2rem;
    letter-spacing: 1px;
  }
  .time {
    font-size: 0.85rem;
    font-weight: 500;
  }
  .empty .time {
    color: #c4003f;
  }
  .bar {
    height: 24px;
    border: var(--line);
    border-radius: 999px;
    background: #fff;
    overflow: hidden;
    box-shadow: var(--shadow-sm);
    position: relative;
  }
  .fill {
    height: 100%;
    border-right: var(--line);
    background-image: repeating-linear-gradient(-45deg, rgba(255, 255, 255, 0.35) 0 6px, transparent 6px 12px);
    transition: width 0.8s ease, background-color 0.8s;
  }
  .empty .fill {
    border-right: none;
  }
  .empty .bar {
    animation: nudge 2.4s ease-in-out infinite;
  }
  @keyframes nudge {
    0%, 86%, 100% { translate: 0; }
    90% { translate: -3px; }
    94% { translate: 3px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .empty .bar { animation: none; }
  }
</style>
