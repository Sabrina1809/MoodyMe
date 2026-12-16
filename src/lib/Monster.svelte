<script>
  // Moody Monster in seinem Wohnzimmer. Wie die Blume wird alles aus "mood" (0–100) berechnet.
  // 0: Hörner hängen, Tränen, schwaches Licht, Radio aus.
  // 100: Monster lacht, Hörner oben, Tageslicht, Musik läuft, die Katze tanzt mit.
  import { clamp01, lerp, ramp, scale } from './color.js';

  let { mood = 50, label = '' } = $props();
  const uid = $props.id();

  const OUT = '#161616';
  const INK = '#161616';

  const m = $derived(Math.max(0, Math.min(100, mood)));
  const t = $derived(m / 100);

  function numScale(stops, v) {
    if (v <= stops[0][0]) return stops[0][1];
    for (let i = 1; i < stops.length; i++) {
      const [p1, a] = stops[i - 1];
      const [p2, b] = stops[i];
      if (v <= p2) return lerp(a, b, (v - p1) / (p2 - p1));
    }
    return stops[stops.length - 1][1];
  }

  // ---------- Raum ----------
  const bgFilter = $derived(
    `saturate(${lerp(0.35, 1.08, ramp(m, 0, 70)).toFixed(2)}) brightness(${lerp(0.55, 1.03, ramp(m, 0, 65)).toFixed(2)})`
  );
  const wall = $derived(scale([[0, '#7a7690'], [50, '#ffd98a'], [100, '#ffe27a']], m));
  const wallStripe = $derived(scale([[0, '#6d6984'], [50, '#ffc95c'], [100, '#ffcf4d']], m));
  const outsideTop = $derived(scale([[0, '#2f2d4a'], [35, '#6a7090'], [60, '#5fd0ff'], [100, '#2ec4f0']], m));
  const outsideBottom = $derived(scale([[0, '#4a4866'], [35, '#9aa0b8'], [60, '#c6f1ff'], [100, '#fff27a']], m));
  const windowRain = $derived(clamp01((40 - m) / 30));
  const windowSun = $derived(ramp(m, 50, 75));
  const curtain = $derived(lerp(46, 16, ramp(m, 10, 80))); // Vorhangbreite: bei Trübsal fast zu
  const frameTilt = $derived(lerp(-16, 0, ramp(m, 0, 60)));
  const lampGlow = $derived(clamp01(0.3 + 0.5 * ramp(m, 0, 45) - 0.8 * ramp(m, 60, 90)));
  const radioOn = $derived(m >= 40);
  const notes = $derived(m < 40 ? 0 : m < 60 ? 1 : m < 80 ? 2 : m < 92 ? 3 : 4);
  const plantDroop = $derived(lerp(55, 0, ramp(m, 0, 60)));
  const plantBloom = $derived(ramp(m, 55, 85));
  const beam = $derived(ramp(m, 60, 100));
  const disco = $derived(ramp(m, 88, 100));

  const rainLines = Array.from({ length: 10 }, (_, i) => ({ x: 36 + i * 11, y: 70 + ((i * 37) % 60), d: ((i * 0.17) % 0.8).toFixed(2) }));
  const discoDots = [
    [60, 260, '#ff4f9a', 0], [340, 220, '#2ec4f0', 0.4], [250, 170, '#ffcc00', 0.8],
    [120, 330, '#9b5cff', 1.2], [300, 300, '#2fbf4a', 0.6], [175, 120, '#ff7a1a', 1],
  ];

  // ---------- Monster ----------
  const fur = $derived(scale([[0, '#8d86a3'], [45, '#a37bff'], [100, '#9b5cff']], m));
  const furDark = $derived(scale([[0, '#6f6886'], [45, '#7f4fe8'], [100, '#7a3df0']], m));
  const belly = $derived(scale([[0, '#b7b1c9'], [45, '#d2bcff'], [100, '#dcc8ff']], m));
  const squashX = $derived(lerp(1.07, 0.98, t));
  const squashY = $derived(lerp(0.86, 1.04, t));
  const fluff = $derived(lerp(4, 11, t));
  const droop = $derived(clamp01((60 - m) / 60));
  const hornAngle = $derived(115 * droop);
  const armAngle = $derived(numScale([[0, 78], [50, 38], [80, -20], [100, -58]], m));
  const dancing = $derived(m >= 80);

  /** Flauschiger Körperumriss: Ellipse mit weichen Zacken. */
  const furPath = $derived.by(() => {
    const N = 30;
    const rx = 78;
    const ry = 92;
    const pt = (a, r) => [Math.cos(a) * rx * r, Math.sin(a) * ry * r];
    let d = '';
    for (let i = 0; i < N; i++) {
      const a1 = (i / N) * Math.PI * 2;
      const a2 = ((i + 1) / N) * Math.PI * 2;
      const am = (a1 + a2) / 2;
      const [x1, y1] = pt(a1, 1);
      const [x2, y2] = pt(a2, 1);
      const k = 1 + (fluff * 2) / ry;
      const [cx, cy] = pt(am, k);
      d += `${i === 0 ? `M${x1.toFixed(1)} ${y1.toFixed(1)}` : ''} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    }
    return d + 'Z';
  });

  // Augen
  const lid = $derived(numScale([[0, 0.55], [30, 0.42], [45, 0.15], [60, 0]], m));
  const lidSlant = $derived(ramp(m, 50, 10) * 8);
  const pupilY = $derived(lerp(6, -2, t));
  const browSad = $derived(9 * ramp(m, 50, 0));
  const browUp = $derived(-6 * ramp(m, 55, 100));

  // Mund
  const smile = $derived(lerp(-2, 12, ramp(m, 30, 65)));
  const laugh = $derived(lerp(14, 24, ramp(m, 65, 100)));

  const gloom = $derived(ramp(m, 32, 15));
  const joy = $derived(ramp(m, 72, 85));

  // Katze
  const catPose = $derived(m < 35 ? 'lying' : m < 80 ? 'sitting' : 'dancing');
</script>

{#snippet note(x, y, delay, color)}
  <g transform={`translate(${x} ${y})`}>
    <g class="note" style:animation-delay={`${delay}s`}>
      <path d="M0 0 V-18 L12 -22 V-4" fill="none" stroke={OUT} stroke-width="2.6" stroke-linejoin="round" />
      <ellipse cx="-3" cy="1" rx="5" ry="4" fill={color} stroke={OUT} stroke-width="2.2" />
      <ellipse cx="9" cy="-3" rx="5" ry="4" fill={color} stroke={OUT} stroke-width="2.2" />
    </g>
  </g>
{/snippet}

<div class="scene" role="img" aria-label={label || `Monster mit Stimmung ${Math.round(m)} von 100`}>
  <!-- Wohnzimmer (wird bei schlechter Laune dunkel und blass) -->
  <svg class="layer" viewBox="0 0 400 520" style:filter={bgFilter} aria-hidden="true">
    <defs>
      <linearGradient id={`out-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color={outsideTop} />
        <stop offset="1" stop-color={outsideBottom} />
      </linearGradient>
      <pattern id={`stripes-${uid}`} width="28" height="28" patternUnits="userSpaceOnUse">
        <rect width="14" height="28" fill={wallStripe} />
      </pattern>
      <pattern id={`dots-${uid}`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <circle cx="4.5" cy="4.5" r="1.5" fill="#ffffff" />
      </pattern>
      <clipPath id={`glass-${uid}`}><rect x="34" y="58" width="112" height="134" /></clipPath>
    </defs>

    <!-- Wand -->
    <rect width="400" height="400" fill={wall} />
    <rect width="400" height="400" fill={`url(#stripes-${uid})`} opacity="0.55" />
    <rect width="400" height="400" fill={`url(#dots-${uid})`} opacity="0.18" />

    <!-- Fenster -->
    <rect x="30" y="54" width="120" height="142" fill={`url(#out-${uid})`} stroke={OUT} stroke-width="5" />
    <g clip-path={`url(#glass-${uid})`}>
      {#if windowSun > 0}
        <g opacity={windowSun}>
          <circle cx="122" cy="84" r="20" fill="#ffd83d" stroke={OUT} stroke-width="3" />
          <g stroke="#ffc400" stroke-width="4" stroke-linecap="round">
            <line x1="122" y1="54" x2="122" y2="60" /><line x1="92" y1="84" x2="98" y2="84" />
            <line x1="101" y1="63" x2="105" y2="67" /><line x1="101" y1="105" x2="105" y2="101" />
          </g>
          <g fill="#fff" stroke={OUT} stroke-width="3">
            <circle cx="58" cy="140" r="11" /><circle cx="72" cy="134" r="14" /><circle cx="86" cy="141" r="10" />
          </g>
          <rect x="50" y="138" width="44" height="10" fill="#fff" />
        </g>
      {/if}
      {#if windowRain > 0}
        <g opacity={windowRain}>
          <g fill="#565470" stroke={OUT} stroke-width="3">
            <circle cx="60" cy="72" r="16" /><circle cx="84" cy="64" r="20" /><circle cx="108" cy="74" r="15" /><circle cx="130" cy="68" r="14" />
          </g>
          <rect x="44" y="72" width="100" height="14" fill="#565470" />
          {#each rainLines as r}
            <line class="drop" x1={r.x} y1={r.y} x2={r.x - 3} y2={r.y + 11} style:animation-delay={`${r.d}s`}
              stroke="#8cc0ec" stroke-width="2.5" stroke-linecap="round" />
          {/each}
        </g>
      {/if}
    </g>
    <path d="M90 56 V194 M32 125 H148" stroke={OUT} stroke-width="5" />
    <rect x="22" y="192" width="136" height="12" rx="3" fill="#fffdf5" stroke={OUT} stroke-width="4" />
    <!-- Vorhänge -->
    <rect x="18" y="40" width="144" height="10" rx="5" fill="#a0522d" stroke={OUT} stroke-width="3.5" />
    <path d={`M20 48 H${20 + curtain} Q${16 + curtain} 130 ${24 + curtain} 214 H20 Z`} fill="#ff4f9a" stroke={OUT} stroke-width="4" stroke-linejoin="round" />
    <path d={`M160 48 H${160 - curtain} Q${164 - curtain} 130 ${156 - curtain} 214 H160 Z`} fill="#ff4f9a" stroke={OUT} stroke-width="4" stroke-linejoin="round" />

    <!-- Bild an der Wand (hängt schief, wenn's schlecht läuft) -->
    <g transform={`rotate(${frameTilt} 318 60)`}>
      <path d="M318 60 L284 82 M318 60 L352 82" stroke={OUT} stroke-width="2.5" />
      <rect x="276" y="78" width="84" height="66" fill="#fffdf5" stroke={OUT} stroke-width="5" />
      <rect x="284" y="86" width="68" height="50" fill="#8fe3ff" />
      <path d="M284 136 L304 110 L318 124 L330 104 L352 136 Z" fill="#33d391" stroke={OUT} stroke-width="2.5" stroke-linejoin="round" />
      <circle cx="338" cy="96" r="6" fill="#ffd83d" stroke={OUT} stroke-width="2" />
    </g>
    <circle cx="318" cy="58" r="3" fill={OUT} />

    <!-- Boden -->
    <rect y="396" width="400" height="124" fill="#d9915a" />
    <g stroke="#a8693a" stroke-width="2.5">
      <line x1="0" y1="428" x2="400" y2="428" /><line x1="0" y1="462" x2="400" y2="462" /><line x1="0" y1="496" x2="400" y2="496" />
      <line x1="90" y1="396" x2="90" y2="428" /><line x1="260" y1="396" x2="260" y2="428" />
      <line x1="170" y1="428" x2="170" y2="462" /><line x1="340" y1="428" x2="340" y2="462" />
      <line x1="60" y1="462" x2="60" y2="496" /><line x1="230" y1="462" x2="230" y2="496" />
    </g>
    <rect y="390" width="400" height="10" fill="#fffdf5" stroke={OUT} stroke-width="3.5" />
    <!-- Teppich -->
    <ellipse cx="200" cy="458" rx="160" ry="36" fill="#2ec4f0" stroke={OUT} stroke-width="4" />
    <ellipse cx="200" cy="458" rx="128" ry="26" fill="none" stroke="#ffffff" stroke-width="4" stroke-dasharray="10 8" />

    <!-- Stehlampe -->
    {#if lampGlow > 0}
      <circle cx="55" cy="262" r={lerp(30, 60, lampGlow)} fill="#fff3a0" opacity={lampGlow * 0.45} />
    {/if}
    <line x1="55" y1="250" x2="55" y2="440" stroke={OUT} stroke-width="6" />
    <ellipse cx="55" cy="442" rx="24" ry="7" fill="#4a4a55" stroke={OUT} stroke-width="3.5" />
    <circle cx="55" cy="256" r="7" fill={lampGlow > 0.2 ? '#fff3a0' : '#cfcfd6'} stroke={OUT} stroke-width="2.5" />
    <path d="M30 252 L40 214 H70 L80 252 Z" fill="#33d391" stroke={OUT} stroke-width="4" stroke-linejoin="round" />

    <!-- Sideboard mit Radio -->
    <rect x="282" y="336" width="110" height="60" rx="4" fill="#ff7a1a" stroke={OUT} stroke-width="4" />
    <path d="M337 340 V392" stroke={OUT} stroke-width="3" />
    <circle cx="326" cy="366" r="3.5" fill={OUT} /><circle cx="348" cy="366" r="3.5" fill={OUT} />
    <path d="M290 396 V408 M384 396 V408" stroke={OUT} stroke-width="5" stroke-linecap="round" />
    <g class:jam={radioOn && notes >= 3}>
      <line x1="372" y1="292" x2="390" y2="252" stroke={OUT} stroke-width="3" stroke-linecap="round" />
      <circle cx="390" cy="252" r="3.5" fill={radioOn ? '#ff4f9a' : '#888'} stroke={OUT} stroke-width="2" />
      <rect x="296" y="290" width="84" height="48" rx="9" fill="#ffcc00" stroke={OUT} stroke-width="4" />
      <circle cx="320" cy="314" r="15" fill="#4a4a55" stroke={OUT} stroke-width="3" />
      <g fill={radioOn ? '#ffcc00' : '#2a2a30'}>
        <circle cx="314" cy="308" r="2.2" /><circle cx="322" cy="306" r="2.2" /><circle cx="328" cy="313" r="2.2" />
        <circle cx="314" cy="318" r="2.2" /><circle cx="322" cy="321" r="2.2" /><circle cx="320" cy="314" r="2.2" />
      </g>
      <rect x="342" y="298" width="30" height="14" rx="3" fill={radioOn ? '#9bff7a' : '#4a4a55'} stroke={OUT} stroke-width="2.5" />
      {#if radioOn}<path d="M346 306 L350 302 L354 308 L358 301 L362 307 L368 303" fill="none" stroke={OUT} stroke-width="1.6" />{/if}
      <circle cx="350" cy="326" r="5" fill="#ff4f9a" stroke={OUT} stroke-width="2.2" />
      <circle cx="366" cy="326" r="5" fill="#2ec4f0" stroke={OUT} stroke-width="2.2" />
    </g>

    <!-- Zimmerpflanze -->
    <g transform="translate(112 478)">
      <g stroke={OUT} stroke-width="3" stroke-linejoin="round">
        <path d={`M0 -22 Q-6 -48 -24 -56`} fill="none" stroke="#1f7a35" stroke-width="4" transform={`rotate(${-plantDroop * 0.6} 0 -22)`} />
        <ellipse cx="-12" cy="-44" rx="12" ry="6" fill="#2fbf4a" transform={`rotate(${-30 - plantDroop} 0 -22)`} />
        <ellipse cx="12" cy="-46" rx="12" ry="6" fill="#2fbf4a" transform={`rotate(${30 + plantDroop} 0 -22)`} />
        <ellipse cx="0" cy="-58" rx="6" ry="13" fill="#2fbf4a" transform={`rotate(${plantDroop * 1.2} 0 -22)`} />
      </g>
      {#if plantBloom > 0}
        <g transform="translate(0 -74)" opacity={plantBloom}>
          {#each [0, 72, 144, 216, 288] as a}
            <ellipse cx="0" cy="-7" rx="4.5" ry="7" transform={`rotate(${a})`} fill="#ff5fa8" stroke={OUT} stroke-width="2" />
          {/each}
          <circle r="4.5" fill="#ffcc00" stroke={OUT} stroke-width="2" />
        </g>
      {/if}
      <path d="M-18 -24 H18 L13 2 H-13 Z" fill="#ff7a1a" stroke={OUT} stroke-width="3.5" stroke-linejoin="round" />
      <rect x="-21" y="-28" width="42" height="8" rx="3" fill="#ff9f43" stroke={OUT} stroke-width="3" />
    </g>
  </svg>

  <!-- Licht, Monster, Katze, Musik -->
  <svg class="layer" viewBox="0 0 400 520" aria-hidden="true">
    {#if beam > 0}
      <polygon points="34,196 146,196 300,470 70,470" fill="#fff7b0" opacity={beam * 0.28} />
    {/if}

    {#if disco > 0}
      <g opacity={disco}>
        {#each discoDots as [x, y, c, d]}
          <circle class="twinkle" cx={x} cy={y} r="7" fill={c} style:animation-delay={`${d}s`} opacity="0.8" />
        {/each}
        <line x1="200" y1="0" x2="200" y2="20" stroke={OUT} stroke-width="2.5" />
        <circle cx="200" cy="36" r="17" fill="#d6dde8" stroke={OUT} stroke-width="3" />
        <g stroke="#8a93a3" stroke-width="1.5">
          <line x1="184" y1="30" x2="216" y2="30" /><line x1="184" y1="42" x2="216" y2="42" />
          <line x1="194" y1="20" x2="194" y2="52" /><line x1="206" y1="20" x2="206" y2="52" />
        </g>
        <path d="M190 28 L194 26 L196 30 Z" fill="#fff" />
      </g>
    {/if}

    <!-- Pfütze aus Tränen -->
    {#if gloom > 0}
      <ellipse cx="200" cy="458" rx={lerp(20, 70, gloom)} ry={lerp(4, 10, gloom)} fill="#8cc8f2" stroke={OUT} stroke-width="2.5" opacity={gloom * 0.9} />
    {/if}

    <!-- Monster -->
    <g class="monster" class:dance={dancing} class:breathe={!dancing && m >= 35}>
      <g transform={`translate(200 452) scale(${squashX} ${squashY}) translate(0 -112)`}>
        <!-- Füße -->
        <g stroke={OUT} stroke-width="4">
          <ellipse cx="-40" cy="100" rx="28" ry="15" fill={furDark} />
          <ellipse cx="40" cy="100" rx="28" ry="15" fill={furDark} />
        </g>
        <g fill="#fff" stroke={OUT} stroke-width="2">
          <path d="M-58 98 L-54 106 L-50 98 Z M-46 100 L-42 108 L-38 100 Z" />
          <path d="M38 100 L42 108 L46 100 Z M50 98 L54 106 L58 98 Z" />
        </g>

        <!-- Hörner (hinter dem Fell) -->
        {#each [-1, 1] as side}
          <g transform={`translate(${side * 40} -78) rotate(${side * hornAngle}) scale(${side} 1)`}>
            <path d="M-11 4 Q-16 -30 6 -56 Q0 -28 12 4 Z" fill="#fff3d6" stroke={OUT} stroke-width="4" stroke-linejoin="round" />
            <path d="M-12 -10 Q0 -6 11 -12 M-11 -24 Q-1 -20 8 -27 M-6 -38 Q1 -35 6 -41" fill="none" stroke="#c99a6a" stroke-width="3" stroke-linecap="round" />
          </g>
        {/each}

        <!-- Arme -->
        {#each [-1, 1] as side}
          <g transform={`translate(${side * 66} 8) scale(${side} 1) rotate(${armAngle})`}>
            <g class:wave={dancing} style:animation-delay={side > 0 ? '0s' : '-0.3s'}>
              <path d="M-4 -14 Q30 -20 52 -12 Q66 -10 64 2 Q66 12 52 12 Q30 16 -4 14 Z" fill={fur} stroke={OUT} stroke-width="4" stroke-linejoin="round" />
              <path d="M60 -8 L70 -12 M63 2 L74 2 M60 10 L70 14" stroke={OUT} stroke-width="3.5" stroke-linecap="round" />
            </g>
          </g>
        {/each}

        <!-- Körper -->
        <path d={furPath} fill={fur} stroke={OUT} stroke-width="4.5" stroke-linejoin="round" />
        <ellipse cx="0" cy="38" rx="50" ry="46" fill={belly} />
        <g fill={furDark} opacity="0.75">
          <circle cx="-56" cy="-20" r="7" /><circle cx="-48" cy="-4" r="4" /><circle cx="58" cy="10" r="6" /><circle cx="50" cy="-30" r="4" />
        </g>
        <path d="M-60 -52 A70 80 0 0 1 -20 -86" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.5" />

        <!-- Augenbrauen -->
        <path d={`M-48 ${-60 + browSad + browUp} Q-30 ${-70 + browUp} -12 ${-60 - browSad + browUp}`} fill="none" stroke={OUT} stroke-width="6" stroke-linecap="round" />
        <path d={`M48 ${-60 + browSad + browUp} Q30 ${-70 + browUp} 12 ${-60 - browSad + browUp}`} fill="none" stroke={OUT} stroke-width="6" stroke-linecap="round" />

        <!-- Augen -->
        {#if m >= 90}
          <path d="M-46 -26 Q-29 -50 -12 -26 M12 -26 Q29 -50 46 -26" fill="none" stroke={INK} stroke-width="6" stroke-linecap="round" />
        {:else}
          {#each [-1, 1] as side}
            {@const cx = side * 29}
            <clipPath id={`meye${side}-${uid}`}><circle {cx} cy="-30" r="22" /></clipPath>
            <circle {cx} cy="-30" r="22" fill="#fff" />
            <circle cx={cx - side * 2} cy={-30 + pupilY} r="10" fill={INK} />
            <circle cx={cx - side * 2 + 3.5} cy={-34 + pupilY} r="3.6" fill="#fff" />
            {#if lid > 0}
              <g clip-path={`url(#meye${side}-${uid})`}>
                <path d={`M${cx + side * 26} -56 L${cx - side * 26} -56 L${cx - side * 26} ${-52 + lid * 44 - lidSlant} L${cx + side * 26} ${-52 + lid * 44 + lidSlant} Z`}
                  fill={fur} stroke={OUT} stroke-width="4" />
              </g>
            {/if}
            <circle {cx} cy="-30" r="22" fill="none" stroke={OUT} stroke-width="4.5" />
          {/each}
        {/if}

        <!-- Tränen -->
        {#if m < 30}
          <path class="stream" d="M-30 -8 Q-34 12 -30 34" fill="none" stroke="#2ec4f0" stroke-width="6" stroke-linecap="round" />
          <path class="stream" d="M30 -8 Q34 12 30 34" fill="none" stroke="#2ec4f0" stroke-width="6" stroke-linecap="round" />
        {/if}

        <!-- Mund -->
        {#if m < 30}
          <path d="M-26 34 Q0 14 26 34" fill="none" stroke={INK} stroke-width="5" stroke-linecap="round" />
          <path d="M-14 29 L-10 20 L-6 28 Z" fill="#fff" stroke={OUT} stroke-width="2.5" stroke-linejoin="round" />
        {:else if m < 65}
          {@const fy = 18 + smile * 0.787}
          <path d={`M-28 18 Q0 ${18 + smile * 2} 28 18`} fill="none" stroke={INK} stroke-width="5" stroke-linecap="round" />
          <path d={`M-16 ${fy - 1} L-12 ${fy + 9} L-8 ${fy} Z M8 ${fy} L12 ${fy + 9} L16 ${fy - 1} Z`} fill="#fff" stroke={OUT} stroke-width="2.5" stroke-linejoin="round" />
        {:else}
          {@const mouth = `M-32 12 Q0 ${12 + laugh * 2} 32 12 Z`}
          <clipPath id={`mmouth-${uid}`}><path d={mouth} /></clipPath>
          <path d={mouth} fill="#7a1f24" />
          <g clip-path={`url(#mmouth-${uid})`}>
            <ellipse cx="0" cy={12 + laugh * 1.15} rx="17" ry="9" fill="#ff5f8a" />
            <g fill="#fff" stroke={OUT} stroke-width="2">
              <path d="M-26 11 L-21 22 L-16 11 Z M-10 11 L-5 20 L0 11 Z M0 11 L5 20 L10 11 Z M16 11 L21 22 L26 11 Z" />
            </g>
          </g>
          <path d={mouth} fill="none" stroke={OUT} stroke-width="4.5" stroke-linejoin="round" />
        {/if}
      </g>
    </g>

    {#if gloom > 0}
      <g stroke={OUT} stroke-width="3" stroke-linecap="round" opacity={gloom} stroke-dasharray="6 6">
        <line x1="170" y1="150" x2="170" y2="178" /><line x1="200" y1="140" x2="200" y2="172" /><line x1="230" y1="150" x2="230" y2="178" />
      </g>
    {/if}
    {#if joy > 0}
      <g fill="none" stroke={OUT} stroke-width="3" stroke-linecap="round" opacity={joy}>
        <path d="M84 300 q-10 16 0 32 M72 308 q-7 9 0 18" />
        <path d="M316 300 q10 16 0 32 M328 308 q7 9 0 18" />
      </g>
    {/if}

    <!-- Musiknoten aus dem Radio -->
    {#each [[318, 282, 0, '#ff4f9a'], [350, 276, 0.9, '#2ec4f0'], [296, 270, 1.7, '#ffcc00'], [372, 268, 2.4, '#2fbf4a']].slice(0, notes) as [x, y, d, c]}
      {@render note(x, y, d, c)}
    {/each}

    <!-- Katze -->
    <g transform="translate(338 484)">
      {#if catPose === 'lying'}
        <g stroke={OUT} stroke-width="3.5" stroke-linejoin="round">
          <path d="M28 -6 Q48 -4 40 8 Q30 12 10 6" fill="none" stroke-width="7" stroke-linecap="round" />
          <path d="M28 -6 Q48 -4 40 8 Q30 12 10 6" fill="none" stroke="#ff9f43" stroke-width="3.5" stroke-linecap="round" />
          <ellipse cx="8" cy="-8" rx="30" ry="14" fill="#ff9f43" />
          <circle cx="-22" cy="-12" r="14" fill="#ff9f43" />
          <path d="M-34 -18 L-40 -14 L-31 -10 Z M-14 -22 L-8 -20 L-13 -14 Z" fill="#ff9f43" />
        </g>
        <path d="M-30 -12 Q-27 -10 -24 -12 M-19 -12 Q-16 -10 -13 -12" fill="none" stroke={INK} stroke-width="2" stroke-linecap="round" />
        <path d="M-25 -4 Q-22 -6 -19 -4" fill="none" stroke={INK} stroke-width="2" stroke-linecap="round" />
        <path class="tear" d="M-29 -9 q-2 4 0 6 q2 -2 0 -6" fill="#8cc8f2" stroke={OUT} stroke-width="1" />
      {:else if catPose === 'sitting'}
        <g stroke={OUT} stroke-width="3.5" stroke-linejoin="round">
          <path d="M14 -6 Q36 -10 30 -34" fill="none" stroke-width="7" stroke-linecap="round" />
          <path d="M14 -6 Q36 -10 30 -34" fill="none" stroke="#ff9f43" stroke-width="3.5" stroke-linecap="round" />
          <path d="M-18 0 Q-22 -34 0 -38 Q22 -34 18 0 Z" fill="#ff9f43" />
          <circle cx="0" cy="-52" r="16" fill="#ff9f43" />
          <path d="M-14 -60 L-14 -76 L-3 -66 Z M14 -60 L14 -76 L3 -66 Z" fill="#ff9f43" />
        </g>
        <path d="M-8 -14 L-8 -2 M8 -14 L8 -2" stroke={OUT} stroke-width="2.5" stroke-linecap="round" />
        {#if m >= 60}
          <path d="M-10 -52 Q-6 -57 -2 -52 M2 -52 Q6 -57 10 -52" fill="none" stroke={INK} stroke-width="2.4" stroke-linecap="round" />
        {:else}
          <circle cx="-6" cy="-53" r="2.6" fill={INK} /><circle cx="6" cy="-53" r="2.6" fill={INK} />
        {/if}
        <path d="M-1 -47 L1 -47 L0 -45 Z M-4 -43 Q0 -40 4 -43" fill={INK} stroke={INK} stroke-width="1.8" stroke-linecap="round" />
        <path d="M-10 -46 L-20 -48 M10 -46 L20 -48" stroke={OUT} stroke-width="1.5" />
      {:else}
        <g class="catdance">
          <g stroke={OUT} stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
            <path d="M8 -20 Q34 -24 26 -54 Q22 -64 32 -70" fill="none" stroke-width="7" />
            <path d="M8 -20 Q34 -24 26 -54 Q22 -64 32 -70" fill="none" stroke="#ff9f43" stroke-width="3.5" />
            <path d="M-8 -14 L-14 0 M8 -14 L14 0" stroke-width="5" />
            <ellipse cx="0" cy="-30" rx="15" ry="22" fill="#ff9f43" />
            <path d="M-12 -40 L-26 -62 M12 -40 L26 -62" stroke-width="5" />
            <circle cx="-26" cy="-63" r="4.5" fill="#ff9f43" /><circle cx="26" cy="-63" r="4.5" fill="#ff9f43" />
            <circle cx="0" cy="-64" r="16" fill="#ff9f43" />
            <path d="M-14 -72 L-14 -88 L-3 -78 Z M14 -72 L14 -88 L3 -78 Z" fill="#ff9f43" />
          </g>
          <path d="M-10 -66 Q-6 -71 -2 -66 M2 -66 Q6 -71 10 -66" fill="none" stroke={INK} stroke-width="2.4" stroke-linecap="round" />
          <path d="M-5 -58 Q0 -50 5 -58 Z" fill="#7a1f24" stroke={INK} stroke-width="1.8" stroke-linejoin="round" />
          <path d="M-10 -58 L-20 -60 M10 -58 L20 -60" stroke={OUT} stroke-width="1.5" />
        </g>
      {/if}
    </g>

    {#if m >= 98}
      {#each [[160, 0], [236, 1.3], [200, 2.6]] as [x, delay]}
        <path class="heart" style:animation-delay={`${delay}s`} transform={`translate(${x} 150)`}
          d="M0 4 C-8 -4 -10 -10 -5 -12 C-2 -13 0 -10 0 -8 C0 -10 2 -13 5 -12 C10 -10 8 -4 0 4Z"
          fill="#ff3d6e" stroke={OUT} stroke-width="3" />
      {/each}
    {/if}
  </svg>
</div>

<style>
  .scene {
    position: relative;
    width: 100%;
    aspect-ratio: 400 / 520;
    border-radius: 6px;
    border: 4px solid #161616;
    box-shadow: 7px 7px 0 #161616;
    overflow: hidden;
  }
  .layer {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
  }

  .drop { animation: fall 0.8s linear infinite; }
  .monster {
    transform-box: view-box;
    transform-origin: 200px 452px;
  }
  .monster.breathe { animation: breathe 3.4s ease-in-out infinite; }
  .monster.dance { animation: dance 0.9s ease-in-out infinite alternate; }
  .wave { animation: wave 0.45s ease-in-out infinite alternate; }
  .catdance {
    transform-box: view-box;
    transform-origin: 0 0;
    animation: catdance 0.45s ease-in-out infinite alternate;
  }
  .jam {
    transform-box: fill-box;
    transform-origin: center bottom;
    animation: jam 0.45s ease-in-out infinite alternate;
  }
  .note { animation: float 3.2s ease-out infinite; opacity: 0; }
  .twinkle {
    transform-box: fill-box;
    transform-origin: center;
    animation: twinkle 1.4s ease-in-out infinite;
  }
  .stream { animation: stream 1s ease-in-out infinite alternate; }
  .tear { animation: tear 1.8s ease-in infinite; }
  .heart { animation: rise 3.9s ease-out infinite; opacity: 0; }

  @keyframes fall { from { translate: 0 -20px; } to { translate: -8px 150px; } }
  @keyframes breathe { 0%, 100% { scale: 1 1; } 50% { scale: 1.015 0.985; } }
  @keyframes dance {
    from { translate: 0 0; rotate: -4deg; }
    to { translate: 0 -12px; rotate: 4deg; }
  }
  @keyframes wave { from { rotate: -12deg; } to { rotate: 14deg; } }
  @keyframes catdance {
    from { translate: 0 0; rotate: 6deg; }
    to { translate: 0 -10px; rotate: -6deg; }
  }
  @keyframes jam { from { scale: 1 1; } to { scale: 1.04 0.96; } }
  @keyframes float {
    0% { translate: 0 0; opacity: 0; }
    15% { opacity: 1; }
    100% { translate: -24px -90px; opacity: 0; }
  }
  @keyframes twinkle { 0%, 100% { scale: 0.5; opacity: 0.3; } 50% { scale: 1.2; opacity: 0.9; } }
  @keyframes stream { from { opacity: 0.6; } to { opacity: 1; } }
  @keyframes tear {
    0% { translate: 0 0; opacity: 0; }
    20% { opacity: 1; }
    100% { translate: 0 12px; opacity: 0; }
  }
  @keyframes rise {
    0% { translate: 0 0; opacity: 0; }
    15% { opacity: 1; }
    100% { translate: 0 -70px; opacity: 0; }
  }

  @media (prefers-reduced-motion: reduce) {
    .drop, .monster, .wave, .catdance, .jam, .note, .twinkle, .stream, .tear, .heart {
      animation: none !important;
    }
    .note, .heart { opacity: 1; }
  }
</style>
