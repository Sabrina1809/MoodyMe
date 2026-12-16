<script>
  // Moody Monster: ein kleines fliegendes Monster am Lagerfeuer im Wald.
  // Wie die Blume wird alles aus "mood" (0–100) berechnet.
  // 0: Feuer aus, Monster liegt weinend am Boden, Hörner hängen, alles grau.
  // 100: Monster fliegt hoch und grinst, Hörner stehen, Feuer brennt, Glühwürmchen.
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

  /** Tanne aus drei Etagen. */
  function pine(x, base, h, w) {
    let d = '';
    for (let i = 2; i >= 0; i--) {
      const apex = base - h + i * h * 0.24;
      const bottom = apex + h * 0.4;
      const hw = (w / 2) * (0.5 + 0.25 * i);
      d += `M${x} ${apex} L${x + hw} ${bottom} Q${x} ${bottom + 7} ${x - hw} ${bottom} Z `;
    }
    return d;
  }

  // ---------- Wald ----------
  const bgFilter = $derived(
    `saturate(${lerp(0.3, 1.05, ramp(m, 0, 70)).toFixed(2)}) brightness(${lerp(0.62, 1.02, ramp(m, 0, 60)).toFixed(2)})`
  );
  const skyTop = $derived(scale([[0, '#2c2f38'], [40, '#5f6f86'], [65, '#58c4f5'], [82, '#6a7fe0'], [100, '#4b3aa0']], m));
  const skyBottom = $derived(scale([[0, '#474b56'], [40, '#93a3b4'], [65, '#c9efff'], [82, '#ffd2a0'], [100, '#ffae5c']], m));
  const sunA = $derived(ramp(m, 40, 50) * (1 - ramp(m, 72, 86)));
  const moonA = $derived(ramp(m, 74, 90));
  const stars = $derived(ramp(m, 80, 96));
  const treeBack = $derived(scale([[0, '#3e4a48'], [50, '#34a861'], [100, '#2f8a63']], m));
  const treeFront = $derived(scale([[0, '#2e3836'], [50, '#1f7a3f'], [100, '#1d6648']], m));
  const grass = $derived(scale([[0, '#5d6660'], [50, '#62cf5c'], [100, '#4fb86a']], m));
  const grassDark = $derived(scale([[0, '#4b544f'], [50, '#41ae46'], [100, '#3a9a58']], m));
  const dirt = $derived(scale([[0, '#6b6660'], [50, '#d9b27a'], [100, '#d6a46c']], m));
  const fog = $derived(ramp(m, 38, 5));
  const rain = $derived(clamp01((25 - m) / 20));
  const shrooms = $derived(ramp(m, 40, 55));
  const flowerCount = $derived(Math.round(ramp(m, 45, 90) * 5));

  // ---------- Lagerfeuer ----------
  const fire = $derived(ramp(m, 30, 90));
  const smoke = $derived(1 - ramp(m, 22, 38));
  const logColor = $derived(scale([[0, '#4a3c33'], [35, '#8b5a2b']], m));
  const fireflyCount = $derived(Math.round(ramp(m, 62, 100) * 9));

  const FX = 272;
  const FY = 462;
  const stones = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2;
    return { x: FX + Math.cos(a) * 40, y: FY + 6 + Math.sin(a) * 12, back: Math.sin(a) < 0 };
  });

  const backTrees = [
    [-20, 150, 80], [35, 175, 92], [95, 140, 76], [150, 168, 86],
    [212, 150, 80], [268, 182, 94], [330, 146, 78], [388, 172, 90],
  ];
  const starList = [[40, 40], [92, 74], [150, 30], [215, 60], [268, 26], [118, 120], [372, 46], [26, 120]];
  const rainLines = Array.from({ length: 18 }, (_, i) => ({ x: 10 + i * 23, y: ((i * 53) % 260) + 10, d: ((i * 0.13) % 0.8).toFixed(2) }));
  const fireflies = [
    [62, 260, 0], [332, 236, 0.7], [208, 150, 1.4], [118, 340, 2.1], [362, 338, 0.4],
    [244, 296, 1.1], [44, 400, 1.8], [150, 200, 2.5], [376, 412, 0.9],
  ];
  const tufts = [[30, 492], [96, 506], [180, 500], [356, 498], [214, 512], [140, 478]];
  const flowerSpots = [[56, 470, '#ff5fa8'], [345, 476, '#ffd83d'], [118, 498, '#ffffff'], [380, 504, '#ff8a3d'], [22, 512, '#b07cff']];

  // ---------- Monster ----------
  const body = $derived(scale([[0, '#b49aa8'], [40, '#ff86bd'], [100, '#ff5fa8']], m));
  const bodyDark = $derived(scale([[0, '#8f7686'], [40, '#e0479a'], [100, '#e03a8c']], m));
  const belly = $derived(scale([[0, '#d9c9d1'], [40, '#ffc4de'], [100, '#ffd0e6']], m));
  const purple = $derived(scale([[0, '#5a4a55'], [40, '#7a2a63'], [100, '#7d1f66']], m));
  const iris = $derived(scale([[0, '#7d7a8a'], [40, '#8a4fd0'], [100, '#7b3fd6']], m));

  const lie = $derived(ramp(m, 28, 10)); // 1 = liegt am Boden
  const lift = $derived(ramp(m, 30, 100)); // 0 = knapp über dem Boden, 1 = hoch oben
  const cx = $derived(lerp(lerp(132, 158, ramp(m, 10, 100)), 156, lie));
  const hoverY = $derived(lerp(388, 205, lift));
  const cy = $derived(lerp(hoverY, 418, lie));
  const rot = $derived(-80 * lie);
  const flying = $derived(m >= 30);
  const flapSpeed = $derived(`${lerp(0.55, 0.2, t).toFixed(2)}s`);
  const wingDroop = $derived(numScale([[0, 75], [30, 35], [60, 0], [100, -12]], m));
  const hornAngle = $derived(110 * clamp01((55 - m) / 55));
  const armAngle = $derived(numScale([[0, 35], [50, 5], [85, -55], [100, -95]], m));

  // Gesicht
  const squeezed = $derived(m < 15);
  const lid = $derived(numScale([[15, 0.5], [30, 0.36], [45, 0.12], [58, 0]], m));
  const lidSlant = $derived(ramp(m, 50, 15) * 7);
  const pupilY = $derived(lerp(5, -3, t));
  const brows = $derived(ramp(m, 45, 22));
  const blush = $derived(ramp(m, 30, 70));
  const smile = $derived(lerp(-2, 12, ramp(m, 30, 60)));
  const laugh = $derived(lerp(12, 22, ramp(m, 60, 100)));

  const shadowRx = $derived(lie > 0.5 ? 78 : lerp(54, 26, lift));
</script>

<div class="scene" role="img" aria-label={label || `Monster mit Stimmung ${Math.round(m)} von 100`}>
  <!-- Wald (wird bei schlechter Laune grau und dunkel) -->
  <svg class="layer" viewBox="0 0 400 520" style:filter={bgFilter} aria-hidden="true">
    <defs>
      <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color={skyTop} />
        <stop offset="1" stop-color={skyBottom} />
      </linearGradient>
      <pattern id={`dots-${uid}`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <circle cx="4.5" cy="4.5" r="1.4" fill="#ffffff" />
      </pattern>
    </defs>

    <rect width="400" height="340" fill={`url(#sky-${uid})`} />
    <rect width="400" height="340" fill={`url(#dots-${uid})`} opacity="0.13" />

    {#if stars > 0}
      <g opacity={stars} fill="#fff7c2" stroke={OUT} stroke-width="1.5" stroke-linejoin="round">
        {#each starList as [x, y], i}
          <path class="twinkle" style:animation-delay={`${(i * 0.37) % 2}s`}
            d={`M${x} ${y - 6} L${x + 1.8} ${y - 1.8} L${x + 6} ${y} L${x + 1.8} ${y + 1.8} L${x} ${y + 6} L${x - 1.8} ${y + 1.8} L${x - 6} ${y} L${x - 1.8} ${y - 1.8} Z`} />
        {/each}
      </g>
    {/if}
    {#if moonA > 0}
      <path opacity={moonA} d="M330 56 A24 24 0 1 0 346 92 A19 19 0 1 1 330 56 Z" fill="#fff3b0" stroke={OUT} stroke-width="3.5" stroke-linejoin="round" />
    {/if}
    {#if sunA > 0}
      <g opacity={sunA}>
        <circle cx="318" cy="84" r="26" fill="#ffd83d" stroke={OUT} stroke-width="3.5" />
        <path d="M309 82 q3 -4 6 0 M321 82 q3 -4 6 0 M310 92 q8 7 16 0" fill="none" stroke={OUT} stroke-width="2.5" stroke-linecap="round" />
      </g>
    {/if}

    <!-- hintere Baumreihe -->
    <g fill={treeBack} stroke={OUT} stroke-width="3" stroke-linejoin="round">
      {#each backTrees as [x, h, w]}
        <rect x={x - 5} y={330 - h * 0.2} width="10" height={h * 0.2} fill="#7a4a2a" />
        <path d={pine(x, 330 - h * 0.12, h, w)} />
      {/each}
    </g>

    <!-- Wiese und Lichtung -->
    <path d="M0 322 C120 304 280 304 400 322 V520 H0 Z" fill={grass} stroke={OUT} stroke-width="3.5" />
    <ellipse cx="236" cy="470" rx="160" ry="36" fill={dirt} />
    <path d="M0 492 Q200 480 400 492 V520 H0 Z" fill={grassDark} />
    <g stroke={grassDark} stroke-width="3" stroke-linecap="round" fill="none">
      {#each tufts as [x, y]}
        <path d={`M${x - 6} ${y} l-3 -9 M${x} ${y} l0 -12 M${x + 6} ${y} l3 -9`} />
      {/each}
    </g>

    <!-- vordere Tannen am Rand -->
    <g fill={treeFront} stroke={OUT} stroke-width="3.5" stroke-linejoin="round">
      <rect x="2" y="430" width="16" height="60" fill="#6b3f22" />
      <path d={pine(10, 452, 300, 140)} />
      <rect x="384" y="440" width="16" height="56" fill="#6b3f22" />
      <path d={pine(392, 462, 320, 150)} />
    </g>

    <!-- Pilze und Blumen bei guter Laune -->
    {#if shrooms > 0}
      <g opacity={shrooms} stroke={OUT} stroke-width="2.5">
        <rect x="76" y="436" width="9" height="14" rx="3" fill="#fff8e7" />
        <path d="M68 438 Q80 418 93 438 Z" fill="#ff4f4f" />
        <circle cx="76" cy="431" r="2" fill="#fff" stroke="none" /><circle cx="85" cy="433" r="1.6" fill="#fff" stroke="none" />
        <rect x="350" y="448" width="7" height="11" rx="3" fill="#fff8e7" />
        <path d="M344 450 Q353 434 363 450 Z" fill="#ff4f4f" />
      </g>
    {/if}
    {#each flowerSpots.slice(0, flowerCount) as [x, y, c]}
      <g transform={`translate(${x} ${y})`} stroke={OUT} stroke-width="1.8">
        <line x1="0" y1="0" x2="0" y2="12" stroke="#1f7a35" stroke-width="2.5" />
        {#each [0, 72, 144, 216, 288] as a}
          <ellipse cx="0" cy="-5" rx="3.2" ry="4.6" transform={`rotate(${a})`} fill={c} />
        {/each}
        <circle r="3" fill="#ffcc00" />
      </g>
    {/each}
  </svg>

  <!-- Feuer, Monster, Glühwürmchen, Wetter -->
  <svg class="layer" viewBox="0 0 400 520" aria-hidden="true">
    <defs>
      <radialGradient id={`glow-${uid}`}>
        <stop offset="0" stop-color="#ffd25a" stop-opacity="0.85" />
        <stop offset="0.5" stop-color="#ff9a3c" stop-opacity="0.35" />
        <stop offset="1" stop-color="#ff7a1a" stop-opacity="0" />
      </radialGradient>
      <clipPath id={`bodyclip-${uid}`}><ellipse cx="0" cy="46" rx="34" ry="30" /></clipPath>
    </defs>

    <!-- Nebel bei Trübsal -->
    {#if fog > 0}
      <g fill="#c9ccd2" opacity={fog * 0.55}>
        <ellipse cx="90" cy="338" rx="170" ry="22" />
        <ellipse cx="330" cy="352" rx="150" ry="18" />
      </g>
    {/if}

    <!-- Feuerschein -->
    {#if fire > 0}
      <circle cx={FX} cy={FY - 30} r={lerp(50, 150, fire)} fill={`url(#glow-${uid})`} opacity={fire} />
    {/if}

    <!-- Feuerstelle -->
    <g stroke={OUT} stroke-width="2.5">
      {#each stones.filter((s) => s.back) as s}
        <ellipse cx={s.x} cy={s.y} rx="10" ry="7" fill="#9a9aa4" />
      {/each}
    </g>
    <g stroke={OUT} stroke-width="3">
      <g transform={`translate(${FX} ${FY}) rotate(-16)`}>
        <rect x="-32" y="-7" width="64" height="14" rx="7" fill={logColor} />
        <ellipse cx="30" cy="0" rx="4" ry="6" fill="#e8c08a" stroke-width="2" />
      </g>
      <g transform={`translate(${FX} ${FY}) rotate(16)`}>
        <rect x="-32" y="-7" width="64" height="14" rx="7" fill={logColor} />
        <ellipse cx="-30" cy="0" rx="4" ry="6" fill="#e8c08a" stroke-width="2" />
      </g>
    </g>
    {#if fire > 0}
      <g transform={`translate(${FX} ${FY - 4}) scale(${lerp(0.35, 1, fire)})`}>
        <g class="flicker">
          <path d="M0 -84 C20 -56 38 -36 28 -12 C22 4 -22 4 -28 -12 C-38 -36 -14 -52 0 -84 Z" fill="#ff4d2e" stroke={OUT} stroke-width="3.5" stroke-linejoin="round" />
          <path d="M-24 -10 C-40 -24 -34 -40 -26 -52 C-24 -36 -14 -30 -14 -16 Z" fill="#ff4d2e" stroke={OUT} stroke-width="3" stroke-linejoin="round" />
          <path d="M24 -10 C40 -22 36 -36 30 -46 C26 -32 16 -28 14 -16 Z" fill="#ff4d2e" stroke={OUT} stroke-width="3" stroke-linejoin="round" />
          <path d="M0 -60 C14 -40 24 -28 18 -12 C12 0 -12 0 -18 -12 C-24 -28 -10 -40 0 -60 Z" fill="#ff9f1c" />
          <path d="M0 -36 C8 -24 12 -18 9 -10 C5 -3 -5 -3 -9 -10 C-12 -18 -6 -26 0 -36 Z" fill="#ffe14d" />
        </g>
      </g>
      {#if fire > 0.6}
        {#each [[-10, 0], [8, 0.6], [0, 1.2], [14, 1.8]] as [dx, d]}
          <circle class="spark" cx={FX + dx} cy={FY - 60} r="2.4" fill="#ffe14d" stroke={OUT} stroke-width="1" style:animation-delay={`${d}s`} />
        {/each}
      {/if}
    {/if}
    {#if smoke > 0}
      <g opacity={smoke * 0.8} fill="none" stroke="#a9adb5" stroke-width="7" stroke-linecap="round">
        <path class="smoke" d={`M${FX} ${FY - 12} q-14 -20 0 -40 q14 -20 0 -40`} />
        <path class="smoke" style:animation-delay="1.2s" d={`M${FX + 8} ${FY - 12} q12 -18 0 -36 q-12 -18 0 -36`} />
      </g>
    {/if}
    <g stroke={OUT} stroke-width="2.5">
      {#each stones.filter((s) => !s.back) as s}
        <ellipse cx={s.x} cy={s.y} rx="10" ry="7" fill="#b4b4be" />
      {/each}
    </g>

    <!-- Tränenpfütze -->
    {#if lie > 0}
      <ellipse cx={cx - 10} cy="486" rx={lerp(10, 46, lie)} ry={lerp(3, 7, lie)} fill="#8cc8f2" stroke={OUT} stroke-width="2.2" opacity={lie} />
    {/if}

    <!-- Schatten -->
    <ellipse cx={cx} cy="484" rx={shadowRx} ry={lerp(9, 5, lift)} fill="#000" opacity={lerp(0.25, 0.12, lift)} />

    <!-- Monster -->
    <g transform={`translate(${cx} ${cy}) rotate(${rot}) scale(0.9)`}>
      <g class:bob={flying}>
        <!-- Schwanz -->
        <path d="M18 66 Q52 86 60 62 Q66 44 54 38" fill="none" stroke={purple} stroke-width="5" stroke-linecap="round" />
        <path d="M54 26 L64 40 L46 42 Z" fill={purple} stroke={OUT} stroke-width="2.5" stroke-linejoin="round" />

        <!-- Flügel -->
        {#each [-1, 1] as side}
          <g transform={`translate(${side * 26} 38) scale(${side} 1)`}>
            <g transform={`rotate(${wingDroop})`}>
              <g class:flap={flying} style:animation-duration={flapSpeed}>
                <path d="M0 -6 Q28 -44 72 -36 Q64 -24 66 -10 Q54 -16 48 0 Q38 -8 30 8 Q18 0 0 10 Z"
                  fill={purple} stroke={OUT} stroke-width="3.5" stroke-linejoin="round" />
                <path d="M4 0 L68 -34 M28 -20 L48 0 M18 -12 L30 8" fill="none" stroke={OUT} stroke-width="2" stroke-linecap="round" opacity="0.6" />
              </g>
            </g>
          </g>
        {/each}

        <!-- Körper -->
        <ellipse cx="0" cy="46" rx="34" ry="30" fill={body} stroke={OUT} stroke-width="4" />
        <g clip-path={`url(#bodyclip-${uid})`}>
          <rect x="-40" y="56" width="80" height="30" fill={bodyDark} />
          <ellipse cx="0" cy="40" rx="20" ry="12" fill={belly} />
        </g>
        <ellipse cx="0" cy="46" rx="34" ry="30" fill="none" stroke={OUT} stroke-width="4" />
        <path d="M-34 56 Q0 62 34 56" fill="none" stroke={OUT} stroke-width="3" />

        <!-- Ärmchen -->
        {#each [-1, 1] as side}
          <g transform={`translate(${side * 28} 36) scale(${side} 1) rotate(${armAngle})`}>
            <ellipse cx="11" cy="0" rx="13" ry="7.5" fill={body} stroke={OUT} stroke-width="3" />
          </g>
        {/each}

        <!-- Hörner -->
        {#each [-1, 1] as side}
          <g transform={`translate(${side * 34} -68) rotate(${side * hornAngle}) scale(${side} 1)`}>
            <path d="M-11 8 Q-8 -24 18 -42 Q8 -16 13 8 Z" fill={purple} stroke={OUT} stroke-width="3.5" stroke-linejoin="round" />
          </g>
        {/each}

        <!-- Haarbüschel -->
        <path d="M-16 -74 Q-10 -100 0 -80 Q8 -106 18 -76 Z" fill={bodyDark} stroke={OUT} stroke-width="3.5" stroke-linejoin="round" />

        <!-- Kopf -->
        <circle cx="0" cy="-24" r="58" fill={body} stroke={OUT} stroke-width="4.5" />
        <path d="M-44 -50 A52 52 0 0 1 -10 -76" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.55" />

        <!-- Bäckchen -->
        {#if blush > 0}
          <g fill="#ff9ccc" opacity={blush * 0.9}>
            <ellipse cx="-42" cy="-2" rx="10" ry="6" />
            <ellipse cx="42" cy="-2" rx="10" ry="6" />
          </g>
        {/if}

        <!-- traurige Augenbrauen -->
        {#if brows > 0}
          <g opacity={brows} fill="none" stroke={OUT} stroke-width="4.5" stroke-linecap="round">
            <path d="M-44 -62 Q-30 -66 -14 -74" />
            <path d="M44 -62 Q30 -66 14 -74" />
          </g>
        {/if}

        <!-- Augen -->
        {#if squeezed}
          <g fill="none" stroke={INK} stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M-40 -42 L-20 -32 L-40 -24" />
            <path d="M40 -42 L20 -32 L40 -24" />
          </g>
          <path class="stream" d="M-30 -20 Q-42 0 -38 26" fill="none" stroke="#2ec4f0" stroke-width="6" stroke-linecap="round" />
          <path class="stream" d="M30 -20 Q42 0 38 26" fill="none" stroke="#2ec4f0" stroke-width="6" stroke-linecap="round" />
        {:else}
          {#each [-1, 1] as side}
            {@const ex = side * 26}
            <clipPath id={`eye${side}-${uid}`}><circle cx={ex} cy="-32" r="23" /></clipPath>
            <circle cx={ex} cy="-32" r="23" fill="#fff" />
            <circle cx={ex - side * 1.5} cy={-32 + pupilY} r="14" fill={iris} />
            <circle cx={ex - side * 1.5} cy={-32 + pupilY} r="8" fill={INK} />
            <circle cx={ex - side * 1.5 - 4} cy={-37 + pupilY} r="4.5" fill="#fff" />
            <circle cx={ex - side * 1.5 + 4.5} cy={-27 + pupilY} r="2" fill="#fff" />
            {#if lid > 0}
              <g clip-path={`url(#eye${side}-${uid})`}>
                <path d={`M${ex + side * 26} -58 L${ex - side * 26} -58 L${ex - side * 26} ${-55 + lid * 46 - lidSlant} L${ex + side * 26} ${-55 + lid * 46 + lidSlant} Z`}
                  fill={body} stroke={OUT} stroke-width="3.5" />
              </g>
            {/if}
            <circle cx={ex} cy="-32" r="23" fill="none" stroke={OUT} stroke-width="4" />
          {/each}
          {#if m < 35}
            <path class="tear" d="M-34 -8 q-4 7 0 10 q4 -3 0 -10" fill="#8cc8f2" stroke={OUT} stroke-width="1.5" />
          {/if}
        {/if}

        <!-- Mund -->
        {#if m < 15}
          <path d="M-18 22 Q0 0 18 22 Z" fill="#7a1f24" stroke={OUT} stroke-width="3.5" stroke-linejoin="round" />
          <ellipse cx="0" cy="18" rx="8" ry="3.5" fill="#ff5f8a" />
        {:else if m < 30}
          <path d="M-18 18 Q0 6 18 18" fill="none" stroke={INK} stroke-width="4.5" stroke-linecap="round" />
          <path d="M6 13.5 L9 21 L12 14.5 Z" fill="#fff" stroke={OUT} stroke-width="2" stroke-linejoin="round" />
        {:else if m < 60}
          {@const fy = 8 + smile * 0.8}
          <path d={`M-20 8 Q0 ${8 + smile * 2} 20 8`} fill="none" stroke={INK} stroke-width="4.5" stroke-linecap="round" />
          <path d={`M-12 ${fy - 1.5} L-9 ${fy + 6} L-6 ${fy - 0.5} Z M6 ${fy - 0.5} L9 ${fy + 6} L12 ${fy - 1.5} Z`} fill="#fff" stroke={OUT} stroke-width="2" stroke-linejoin="round" />
        {:else}
          {@const mouth = `M-28 0 Q0 ${laugh * 2} 28 0 Z`}
          <clipPath id={`mouth-${uid}`}><path d={mouth} /></clipPath>
          <path d={mouth} fill="#7a1f24" />
          <g clip-path={`url(#mouth-${uid})`}>
            <ellipse cx="0" cy={laugh * 1.25} rx="16" ry="9" fill="#ff3b5c" />
            <path d="M-18 -1 L-13 10 L-8 -1 Z M8 -1 L13 10 L18 -1 Z" fill="#fff" stroke={OUT} stroke-width="2" stroke-linejoin="round" />
          </g>
          <path d={mouth} fill="none" stroke={OUT} stroke-width="4" stroke-linejoin="round" />
        {/if}
      </g>
    </g>

    <!-- Glühwürmchen -->
    {#each fireflies.slice(0, fireflyCount) as [x, y, d]}
      <g transform={`translate(${x} ${y})`}>
        <g class="firefly" style:animation-delay={`${d}s`}>
          <circle r="10" fill="#fff59a" opacity="0.45" />
          <circle r="3.6" fill="#f2ff5c" stroke={OUT} stroke-width="1.2" />
        </g>
      </g>
    {/each}

    <!-- Nieselregen -->
    {#if rain > 0}
      <g opacity={rain}>
        {#each rainLines as r}
          <line class="drop" x1={r.x} y1={r.y} x2={r.x - 4} y2={r.y + 14} style:animation-delay={`${r.d}s`}
            stroke="#9cc3e6" stroke-width="2.5" stroke-linecap="round" />
        {/each}
      </g>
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

  .bob { animation: bob 2.4s ease-in-out infinite; }
  .flap {
    transform-box: view-box;
    transform-origin: 0 0;
    animation: flap 0.4s ease-in-out infinite alternate;
  }
  .flicker {
    transform-box: view-box;
    transform-origin: 0 0;
    animation: flicker 0.35s ease-in-out infinite alternate;
  }
  .spark { animation: spark 1.6s ease-out infinite; opacity: 0; }
  .smoke { animation: smoke 3s ease-in-out infinite alternate; }
  .firefly { animation: firefly 3.2s ease-in-out infinite alternate; }
  .twinkle {
    transform-box: fill-box;
    transform-origin: center;
    animation: twinkle 1.8s ease-in-out infinite;
  }
  .drop { animation: fall 0.8s linear infinite; }
  .stream { animation: stream 0.8s ease-in-out infinite alternate; }
  .tear { animation: tear 1.8s ease-in infinite; }

  @keyframes bob { 0%, 100% { translate: 0 0; } 50% { translate: 0 -8px; } }
  @keyframes flap { from { rotate: -22deg; } to { rotate: 16deg; } }
  @keyframes flicker { from { scale: 1 1; } to { scale: 0.94 1.08; } }
  @keyframes spark {
    0% { translate: 0 0; opacity: 0; }
    15% { opacity: 1; }
    100% { translate: 6px -70px; opacity: 0; }
  }
  @keyframes smoke { from { translate: 0 0; opacity: 0.7; } to { translate: 6px -10px; opacity: 1; } }
  @keyframes firefly {
    0% { translate: 0 0; opacity: 0.4; }
    50% { opacity: 1; }
    100% { translate: 14px -12px; opacity: 0.6; }
  }
  @keyframes twinkle { 0%, 100% { scale: 0.7; } 50% { scale: 1.15; } }
  @keyframes fall { from { translate: 0 -20px; } to { translate: -10px 200px; } }
  @keyframes stream { from { opacity: 0.6; } to { opacity: 1; } }
  @keyframes tear {
    0% { translate: 0 0; opacity: 0; }
    20% { opacity: 1; }
    100% { translate: 0 14px; opacity: 0; }
  }

  @media (prefers-reduced-motion: reduce) {
    .bob, .flap, .flicker, .spark, .smoke, .firefly, .twinkle, .drop, .stream, .tear {
      animation: none !important;
    }
  }
</style>
