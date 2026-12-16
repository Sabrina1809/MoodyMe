<script>
  // Zeigt je nach gewähltem Charakter die Blume oder das Monster.
  import Flower from './Flower.svelte';
  import Monster from './Monster.svelte';

  let { character = 'flower', mood = 50, label = '' } = $props();
</script>

{#if character === 'monster'}
  <Monster {mood} {label} />
{:else}
  <Flower {mood} {label} />
{/if}
