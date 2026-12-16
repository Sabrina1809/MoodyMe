<script>
  // Die Blume samt Landschaft. Alles wird aus "mood" (0–100) berechnet,
  // damit sich die Szene mit jedem einzelnen Punkt ein kleines bisschen verändert.
  // "look" wählt den Zeichenstil (siehe looks.js).
  import { clamp01, lerp, ramp, mix, scale } from './color.js';
  import { LOOKS } from './looks.js';

  let { mood = 50, look = 'kawaii', label = '' } = $props();
  const uid = $props.id(); // eindeutige IDs, falls mehrere Blumen auf einer Seite sind

  const L = $derived(LOOKS[look] ?? LOOKS.kawaii);
  const OUT = $derived(L.out); // Kontur
  const INK = $derived(L.ink); // Augen & Mund
  const W = $derived(L.w); // Linienstärke-Faktor

  const m = $derived(Math.max(0, Math.min(100, mood)));
  const t = $derived(m / 100);

  /** Zahlen über Stützpunkte interpolieren: [[wert, zahl], ...] */
  function numScale(stops, v) {
    if (v <= stops[0][0]) return stops[0][1];
    for (let i = 1; i < stops.length; i++) {
      const [p1, a] = stops[i - 1];
      const [p2, b] = stops[i];
      if (v <= p2) return lerp(a, b, (v - p1) / (p2 - p1));
    }
    return stops[stops.length - 1][1];
  }

  // ---------- Himmel & Hintergrund ----------
  const skyTop = $derived(scale(L.skyTop, m));
  const skyBottom = $derived(scale(L.skyBottom, m));
  const bgFilter = $derived(
    `saturate(${lerp(0.3, 1.1, ramp(m, 0, 70)).toFixed(2)}) brightness(${lerp(0.72, 1.03, ramp(m, 0, 60)).toFixed(2)})`
  );

  const sunVisible = $derived(ramp(m, 35, 52));
  const sunY = $derived(lerp(200, 88, ramp(m, 35, 90)));
  const rays = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI * 2) / 10;
    return { x1: Math.cos(a) * 44, y1: Math.sin(a) * 44, x2: Math.cos(a) * 58, y2: Math.sin(a) * 58 };
  });
  const rainbow = $derived(ramp(m, 88, 100));
  const rainbowColors = $derived(
    L.comic
      ? ['#ff4d4d', '#ff9f1c', '#ffe14d', '#3ddc84', '#2fa8ff', '#9b5cff']
      : ['#ff9aa2', '#ffc58f', '#fff1a1', '#b5ead7', '#a7c7ff', '#cdb4ff']
  );

  const gardenFlowers = [
    [60, 405], [340, 410], [95, 425], [305, 428], [30, 432],
    [370, 434], [140, 396], [262, 398], [120, 442], [282, 442],
  ];
  const gardenCount = $derived(Math.round(m / 10));
  const tufts = [[30, 470], [80, 488], [330, 474], [372, 492], [60, 505], [345, 506], [120, 500], [285, 500]];

  // ---------- Wetter ----------
  const storm = $derived(clamp01((45 - m) / 38));
  const fair = $derived(clamp01(1 - storm * 1.8)); // weiße Wolken verschwinden schneller
  const rain = $derived(clamp01((32 - m) / 28));
  const drops = Array.from({ length: 26 }, (_, i) => ({
    x: 30 + ((i * 67) % 340),
    y: 90 + ((i * 53) % 90),
    delay: ((i * 0.137) % 0.9).toFixed(2),
    dur: (0.75 + ((i * 0.31) % 0.4)).toFixed(2),
  }));
  const dropCount = $derived(Math.round(rain * drops.length));
  const lightning = $derived(m < 12);

  // ---------- Blume ----------
  const droop = $derived(clamp01((55 - m) / 55));
  const hx = $derived(200 + 80 * droop);
  const hy = $derived(255 + 110 * droop);
  const stemPath = $derived(`M200 470 C200 390 ${200 + 30 * droop} ${250 + 20 * droop} ${hx} ${hy}`);
  const stemColor = $derived(scale(L.stem, m));
  const leafColor = $derived(scale(L.leaf, m));
  const headScale = $derived(lerp(0.85, 1.1, t));
  const headRot = $derived(80 * droop);

  const petalBase = $derived(scale(L.petal, m));
  const petalTip = $derived(mix(petalBase, L.petalTip, ramp(m, 55, 100)));
  const petalRy = $derived(lerp(20, 26, t));
  const dropOrder = [11, 1, 6, 8, 3, 10, 4, 0, 9, 2, 7, 5];
  const visiblePetals = $derived(m >= 45 ? 12 : Math.round(3 + (9 * m) / 45));
  const petals = $derived(
    Array.from({ length: 12 }, (_, i) => ({
      angle: i * 30,
      visible: dropOrder.indexOf(i) >= 12 - visiblePetals,
      fill: i % 2 ? petalTip : petalBase,
    }))
  );
  const fallenSpots = [
    [150, 470, 30], [245, 476, -40], [178, 484, 70], [272, 466, 10], [128, 480, -20], [222, 488, 50],
    [302, 482, -60], [160, 462, 20], [234, 464, -15], [108, 468, 40], [286, 490, 25], [196, 492, -35],
  ];
  const fallenCount = $derived(12 - visiblePetals);
  const centerColor = $derived(scale(L.center, m));

  const sideStems = [
    { stem: 'M200 440 Q165 420 150 386', x: 150, y: 384, tilt: -15 },
    { stem: 'M200 430 Q238 410 255 373', x: 255, y: 371, tilt: 15 },
    { stem: 'M200 456 Q140 452 118 421', x: 118, y: 419, tilt: -25 },
    { stem: 'M200 452 Q262 447 290 409', x: 290, y: 407, tilt: 25 },
  ];
  const sideCount = $derived(m < 20 ? 0 : m < 75 ? 2 : m < 90 ? 3 : 4);
  const sideOpen = $derived(m >= 50);

  // ---------- Gesicht ----------
  const mouthCurve = $derived(lerp(-7, 9, t));
  const blush = $derived(lerp(0.15, 0.9, t));
  const brows = $derived(ramp(m, 45, 25));

  // Zeitungs-Comic: Lider und Blick
  const lid = $derived(numScale([[0, 0.62], [30, 0.52], [50, 0.32], [70, 0.16], [100, 0.04]], m));
  const lidY = $derived(-19 + lid * 22);
  const lidSlant = $derived(ramp(m, 45, 10) * 5);
  const cheek = $derived(ramp(m, 80, 100));
  const pupilY = $derived(lerp(-1, -7, t));
  const grin = $derived(ramp(m, 68, 100));
  const grinW = $derived(12 + 4 * grin);
  const grinD = $derived(8 + 8 * grin);

  // Pop-Comic: Augenbrauen
  const browSad = $derived(5 * ramp(m, 50, 0));
  const browUp = $derived(-3 * ramp(m, 50, 100));

  // ---------- Comic-Extras ----------
  const bubbleText = $derived(
    L.comic !== 'strip'
      ? ''
      : m < 12 ? 'Seufz …' : m < 30 ? 'Grmpf.' : m < 45 ? 'Na ja.' : m < 65 ? '' : m < 85 ? 'Läuft!' : 'Herrlich!'
  );
  const boomText = $derived(
    L.comic !== 'pop' ? '' : lightning ? 'KRAWUMM!' : m < 30 ? 'PLITSCH!' : m >= 88 ? 'WOW!' : ''
  );
  const burstPoints = Array.from({ length: 18 }, (_, i) => {
    const a = (i * Math.PI) / 9;
    const r = i % 2 ? 34 : 48;
    return `${(Math.cos(a) * r * 1.25).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(' ');
  const glory = $derived(L.comic === 'pop' ? ramp(m, 78, 95) : 0);
  const gloryRays = Array.from({ length: 16 }, (_, i) => {
    const a1 = (i * Math.PI) / 8;
    const a2 = a1 + Math.PI / 16;
    const R = 230;
    return `M0 0 L${(Math.cos(a1) * R).toFixed(1)} ${(Math.sin(a1) * R).toFixed(1)} L${(Math.cos(a2) * R).toFixed(1)} ${(Math.sin(a2) * R).toFixed(1)} Z`;
  });
  const gloom = $derived(L.comic ? ramp(m, 32, 15) : 0);
  const joy = $derived(L.comic ? ramp(m, 72, 85) : 0);

  // ---------- Tierchen & Glitzer ----------
  const butterflies = $derived([
    { x: 105, y: 300, wing: L.comic ? '#9b5cff' : '#d7b8ff', wing2: L.comic ? '#ffcc00' : '#ffd1e8', dur: 7 },
    { x: 315, y: 250, wing: L.comic ? '#ff4f9a' : '#ffb3c7', wing2: L.comic ? '#ffffff' : '#fff1a1', dur: 8.5 },
    { x: 165, y: 150, wing: L.comic ? '#00b8ff' : '#9fd8ff', wing2: L.comic ? '#ffe14d' : '#d7f5c9', dur: 6.3 },
  ]);
  const butterflyCount = $derived(m >= 94 ? 3 : m >= 82 ? 2 : m >= 70 ? 1 : 0);
  const sparkles = [[70, 330, 0], [335, 330, 0.6], [125, 185, 1.2], [290, 160, 1.8], [240, 225, 0.9]];
  const sparkleCount = $derived(m >= 90 ? Math.round(ramp(m, 90, 100) * sparkles.length) : 0);
</script>

{#snippet cloud(x, y, s, fill, opacity, face)}
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
    <g stroke={OUT} stroke-width={6 * W}>
      <circle cx="-30" cy="0" r="22" /><circle cx="0" cy="-14" r="28" /><circle cx="30" cy="0" r="22" />
      <rect x="-52" y="-6" width="104" height="26" rx="13" />
    </g>
    <g fill={fill}>
      <circle cx="-30" cy="0" r="22" /><circle cx="0" cy="-14" r="28" /><circle cx="30" cy="0" r="22" />
      <rect x="-52" y="-6" width="104" height="26" rx="13" />
    </g>
    {#if face === 'sad'}
      <path d="M-12 0 Q-9 3 -6 0 M6 0 Q9 3 12 0" fill="none" stroke={INK} stroke-width={2.2 * W} stroke-linecap="round" />
      <path d="M-5 11 Q0 7 5 11" fill="none" stroke={INK} stroke-width={2.2 * W} stroke-linecap="round" />
    {:else if face === 'happy'}
      <circle cx="-9" cy="0" r="2.4" fill={INK} /><circle cx="9" cy="0" r="2.4" fill={INK} />
      <path d="M-4 6 Q0 10 4 6" fill="none" stroke={INK} stroke-width={2 * W} stroke-linecap="round" />
      {#if L.blush}
        <ellipse cx="-16" cy="5" rx="4" ry="2.4" fill="#ff9ab3" opacity="0.7" />
        <ellipse cx="16" cy="5" rx="4" ry="2.4" fill="#ff9ab3" opacity="0.7" />
      {/if}
    {/if}
  </g>
{/snippet}

{#snippet miniFace()}
  <circle cx="-6" cy="-2" r="2.6" fill={INK} /><circle cx="6" cy="-2" r="2.6" fill={INK} />
  {#if L.face !== 'strip'}
    <circle cx="-5.2" cy="-3" r="0.9" fill="#fff" /><circle cx="6.8" cy="-3" r="0.9" fill="#fff" />
  {/if}
  <path d="M-3 4 Q0 7 3 4" fill="none" stroke={INK} stroke-width="1.8" stroke-linecap="round" />
  {#if L.blush}
    <ellipse cx="-10" cy="3" rx="3" ry="1.8" fill="#ff8fab" opacity="0.8" />
    <ellipse cx="10" cy="3" rx="3" ry="1.8" fill="#ff8fab" opacity="0.8" />
  {/if}
{/snippet}

<!-- ===== Gesichter ===== -->
{#snippet faceKawaii()}
  {#if brows > 0}
    <path d="M-15 -12 L-5 -15 M15 -12 L5 -15" fill="none" stroke={INK} stroke-width="2.2" stroke-linecap="round" opacity={brows} />
  {/if}
  {#if m < 15}
    <path d="M-14 -5 Q-9 -1 -4 -5 M4 -5 Q9 -1 14 -5" fill="none" stroke={INK} stroke-width="2.4" stroke-linecap="round" />
    <path class="stream" d="M-10 -2 Q-12 6 -10 14" fill="none" stroke="#8fd3ff" stroke-width="3.5" stroke-linecap="round" />
    <path class="stream" d="M10 -2 Q12 6 10 14" fill="none" stroke="#8fd3ff" stroke-width="3.5" stroke-linecap="round" />
    <ellipse cx="0" cy="11" rx="4.5" ry="3.5" fill={INK} />
  {:else}
    {#if m < 35}
      <circle cx="-9" cy="-4" r="4.6" fill={INK} /><circle cx="9" cy="-4" r="4.6" fill={INK} />
      <circle cx="-7.5" cy="-6" r="1.8" fill="#fff" /><circle cx="10.5" cy="-6" r="1.8" fill="#fff" />
      <path d="M-13 -2 Q-9 1 -5 -2 M5 -2 Q9 1 13 -2" fill="none" stroke="#8fd3ff" stroke-width="1.8" stroke-linecap="round" />
      <path class="tear" d="M-12 0 q-3 5 0 7 q3 -2 0 -7" fill="#8fd3ff" stroke={INK} stroke-width="1" />
    {:else if m < 55}
      <circle cx="-9" cy="-4" r="3.6" fill={INK} /><circle cx="9" cy="-4" r="3.6" fill={INK} />
      <circle cx="-7.8" cy="-5.4" r="1.3" fill="#fff" /><circle cx="10.2" cy="-5.4" r="1.3" fill="#fff" />
    {:else if m < 80}
      <circle cx="-9" cy="-4" r="4.4" fill={INK} /><circle cx="9" cy="-4" r="4.4" fill={INK} />
      <circle cx="-7.4" cy="-6" r="1.7" fill="#fff" /><circle cx="10.6" cy="-6" r="1.7" fill="#fff" />
      <circle cx="-10.4" cy="-2.4" r="0.9" fill="#fff" /><circle cx="7.6" cy="-2.4" r="0.9" fill="#fff" />
    {:else}
      <path d="M-14 -3 L-9 -9 L-4 -3 M4 -3 L9 -9 L14 -3" fill="none" stroke={INK} stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
    {/if}
    {#if m >= 65}
      <path d={`M-8 6 Q0 ${6 + mouthCurve * 1.7} 8 6 Z`} fill="#e35d72" stroke={INK} stroke-width="2" stroke-linejoin="round" />
      <path d={`M-3.5 ${6 + mouthCurve * 1.1} Q0 ${6 + mouthCurve * 0.6} 3.5 ${6 + mouthCurve * 1.1}`} fill="none" stroke="#ff9eae" stroke-width="2.4" stroke-linecap="round" />
    {:else}
      <path d={`M-6 8 Q0 ${8 + mouthCurve * 1.3} 6 8`} fill="none" stroke={INK} stroke-width="2.3" stroke-linecap="round" />
    {/if}
  {/if}
  <ellipse cx="-16" cy="5" rx="5" ry="3" fill="#ff8fab" opacity={blush} />
  <ellipse cx="16" cy="5" rx="5" ry="3" fill="#ff8fab" opacity={blush} />
{/snippet}

{#snippet stripEye(side)}
  {@const cx = side * 9}
  {@const inner = side * 1}
  {@const outer = side * 20}
  <clipPath id={`eye${side}-${uid}`}><ellipse {cx} cy="-8" rx="9" ry="11" /></clipPath>
  <ellipse {cx} cy="-8" rx="9" ry="11" fill="#fff" />
  <circle cx={cx - side * 2} cy={pupilY} r="3.4" fill={INK} />
  <g clip-path={`url(#eye${side}-${uid})`}>
    <path d={`M${outer} -24 L${inner} -24 L${inner} ${lidY - lidSlant} L${outer} ${lidY + lidSlant} Z`} fill={centerColor} />
    <path d={`M${outer} ${lidY + lidSlant} L${inner} ${lidY - lidSlant}`} stroke={INK} stroke-width="2.6" />
    {#if cheek > 0}
      <path d={`M${outer} 6 L${outer} ${3 - cheek * 2} Q${cx} ${3 - cheek * 12} ${inner} ${3 - cheek * 2} L${inner} 6 Z`}
        fill={centerColor} stroke={INK} stroke-width="2.2" />
    {/if}
  </g>
  <ellipse {cx} cy="-8" rx="9" ry="11" fill="none" stroke={INK} stroke-width="2.6" />
{/snippet}

{#snippet faceStrip()}
  {@render stripEye(-1)}
  {@render stripEye(1)}
  {#if m < 30}
    <path class="stream" d="M-12 2 Q-14 10 -12 18" fill="none" stroke="#5fb8f5" stroke-width="3.2" stroke-linecap="round" />
    <path class="stream" d="M12 2 Q14 10 12 18" fill="none" stroke="#5fb8f5" stroke-width="3.2" stroke-linecap="round" />
  {/if}
  {#if m < 45}
    <path d={`M-11 14 Q0 ${14 - ramp(m, 45, 0) * 9} 11 14`} fill="none" stroke={INK} stroke-width="2.6" stroke-linecap="round" />
  {:else if m < 68}
    {@const k = ramp(m, 45, 68)}
    <path d={`M-10 13 Q2 ${15 + k * 2} 12 ${10 - k * 2}`} fill="none" stroke={INK} stroke-width="2.6" stroke-linecap="round" />
  {:else}
    {@const mouth = `M${-grinW} 8 Q0 ${8 + grinD * 2} ${grinW} 8 Z`}
    <clipPath id={`mouth-${uid}`}><path d={mouth} /></clipPath>
    <path d={mouth} fill="#7a1f24" />
    <g clip-path={`url(#mouth-${uid})`}>
      <rect x={-grinW} y="7" width={grinW * 2} height="5" fill="#fff" />
      <ellipse cx="0" cy={8 + grinD * 1.05} rx={grinW * 0.5} ry="4.5" fill="#ff7a8a" />
    </g>
    <path d={mouth} fill="none" stroke={INK} stroke-width="2.6" stroke-linejoin="round" />
  {/if}
{/snippet}

{#snippet facePop()}
  <path d={`M-17 ${-21 + browSad + browUp} Q-10 ${-27 + browUp} -3 ${-21 - browSad + browUp}`} fill="none" stroke={INK} stroke-width="4" stroke-linecap="round" />
  <path d={`M17 ${-21 + browSad + browUp} Q10 ${-27 + browUp} 3 ${-21 - browSad + browUp}`} fill="none" stroke={INK} stroke-width="4" stroke-linecap="round" />
  {#if m < 90}
    {@const py = -6 + lerp(3, -1, t)}
    <circle cx="-8.5" cy="-7" r="8" fill="#fff" stroke={INK} stroke-width="3" />
    <circle cx="8.5" cy="-7" r="8" fill="#fff" stroke={INK} stroke-width="3" />
    <circle cx="-8" cy={py} r="3.8" fill={INK} /><circle cx="8" cy={py} r="3.8" fill={INK} />
    <circle cx="-6.8" cy={py - 1.4} r="1.4" fill="#fff" /><circle cx="9.2" cy={py - 1.4} r="1.4" fill="#fff" />
  {:else}
    <path d="M-15 -4 Q-8.5 -15 -2 -4 M2 -4 Q8.5 -15 15 -4" fill="none" stroke={INK} stroke-width="3.6" stroke-linecap="round" />
  {/if}
  {#if m < 30}
    <path class="stream" d="M-13 1 Q-16 10 -13 20" fill="none" stroke="#00b8ff" stroke-width="4" stroke-linecap="round" />
    <path class="stream" d="M13 1 Q16 10 13 20" fill="none" stroke="#00b8ff" stroke-width="4" stroke-linecap="round" />
    <path d="M-9 18 Q0 6 9 18 Z" fill="#7a1f24" stroke={INK} stroke-width="2.6" stroke-linejoin="round" />
  {:else if m < 55}
    {@const c = lerp(-3, 2, ramp(m, 30, 55))}
    <path d={`M-9 13 Q0 ${13 + c * 2} 9 13`} fill="none" stroke={INK} stroke-width="3" stroke-linecap="round" />
  {:else if m < 80}
    {@const k = ramp(m, 55, 80)}
    <path d={`M-12 10 Q0 ${16 + k * 6} 12 ${9 - k * 2}`} fill="none" stroke={INK} stroke-width="3" stroke-linecap="round" />
  {:else}
    {@const mouth = `M${-grinW} 8 Q0 ${8 + grinD * 2} ${grinW} 8 Z`}
    <clipPath id={`mouthp-${uid}`}><path d={mouth} /></clipPath>
    <path d={mouth} fill="#7a1f24" />
    <g clip-path={`url(#mouthp-${uid})`}>
      <rect x={-grinW} y="7" width={grinW * 2} height="5" fill="#fff" />
      <ellipse cx="0" cy={8 + grinD * 1.05} rx={grinW * 0.5} ry="4.5" fill="#ff5f8a" />
    </g>
    <path d={mouth} fill="none" stroke={INK} stroke-width="3" stroke-linejoin="round" />
  {/if}
{/snippet}

<div
  class="scene"
  class:framed={L.comic}
  class:pop={L.comic === 'pop'}
  style:--radius={`${L.radius}px`}
  style:--out={OUT}
  role="img"
  aria-label={label || `Blume mit Stimmung ${Math.round(m)} von 100`}
>
  <!-- Hintergrund (wird bei schlechter Laune entsättigt) -->
  <svg class="layer" viewBox="0 0 400 520" style:filter={bgFilter} aria-hidden="true">
    <defs>
      <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color={skyTop} />
        <stop offset="1" stop-color={skyBottom} />
      </linearGradient>
      <pattern id={`dots-${uid}`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <circle cx="4.5" cy="4.5" r="1.7" fill="#ffffff" />
      </pattern>
    </defs>
    <rect width="400" height="520" fill={`url(#sky-${uid})`} />
    {#if L.comic === 'pop'}
      <rect width="400" height="340" fill={`url(#dots-${uid})`} opacity="0.28" />
    {/if}

    {#if rainbow > 0}
      <g opacity={rainbow * 0.85} fill="none" stroke-width="13">
        {#each rainbowColors as c, i}
          <circle cx="200" cy="360" r={232 - i * 13} stroke={c} />
        {/each}
      </g>
    {/if}

    {#if sunVisible > 0}
      <g transform={`translate(320 ${sunY})`} opacity={sunVisible}>
        <g class="rays">
          {#each rays as r}
            <line {...r} stroke={L.comic ? '#ffc400' : '#ffd34d'} stroke-width={7 * W} stroke-linecap="round" />
          {/each}
        </g>
        <circle r="36" fill={L.comic ? '#ffd83d' : '#ffe066'} stroke={OUT} stroke-width={3 * W} />
        {#if L.comic && m >= 80}
          <!-- Sonnenbrille -->
          <g fill={INK}>
            <path d="M-25 -10 H-3 V-4 A8 8 0 0 1 -11 4 H-17 A8 8 0 0 1 -25 -4 Z" />
            <path d="M25 -10 H3 V-4 A8 8 0 0 0 11 4 H17 A8 8 0 0 0 25 -4 Z" />
          </g>
          <path d="M-3 -8 H3" stroke={INK} stroke-width="3" />
          <path d="M-18 -7 L-12 -7" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.7" />
          <path d="M-9 12 Q0 20 10 10" fill="none" stroke={INK} stroke-width={2.4 * W} stroke-linecap="round" />
        {:else}
          <path d="M-15 -3 Q-11 -8 -7 -3 M7 -3 Q11 -8 15 -3" fill="none" stroke={INK} stroke-width={2.4 * W} stroke-linecap="round" />
          <path d="M-8 7 Q0 15 8 7" fill="none" stroke={INK} stroke-width={2.4 * W} stroke-linecap="round" />
          {#if L.blush}
            <ellipse cx="-20" cy="6" rx="5" ry="3" fill="#ff9a76" opacity="0.7" />
            <ellipse cx="20" cy="6" rx="5" ry="3" fill="#ff9a76" opacity="0.7" />
          {/if}
        {/if}
      </g>
    {/if}

    <!-- Berge -->
    <path d="M-10 300 L60 200 L110 250 L170 160 L240 260 L300 190 L410 290 L410 380 L-10 380Z"
      fill={L.mountain} stroke={OUT} stroke-width={3 * W} stroke-linejoin="round" />
    <g fill="#ffffff" stroke={OUT} stroke-width={2.5 * W} stroke-linejoin="round">
      <path d="M170 160 L150 190 Q158 184 164 192 Q171 183 179 192 Q186 185 191 190 Z" />
      <path d="M300 190 L279 215 Q287 210 293 217 Q300 209 307 217 Q314 210 327 215 Z" />
      <path d="M60 200 L43 225 Q50 220 56 227 Q63 219 70 227 Q77 221 85 225 Z" />
    </g>
    <path d="M-10 330 Q60 270 130 315 Q200 262 270 310 Q340 274 410 320 L410 390 L-10 390Z"
      fill={L.hill} stroke={OUT} stroke-width={3 * W} stroke-linejoin="round" />

    <!-- Gartenwiese -->
    <path d="M-10 362 Q100 332 200 352 Q300 336 410 356 L410 520 L-10 520Z"
      fill={L.meadow} stroke={OUT} stroke-width={3 * W} stroke-linejoin="round" />

    <!-- Zaun -->
    <g fill={L.fence} stroke={OUT} stroke-width={2.5 * W} stroke-linejoin="round">
      <rect x="4" y="352" width="132" height="7" rx="3" />
      <rect x="264" y="354" width="132" height="7" rx="3" />
      {#each [10, 32, 54, 76, 98, 120] as x}
        <path d={`M${x} 378 L${x} 348 L${x + 6} 340 L${x + 12} 348 L${x + 12} 378 Z`} />
      {/each}
      {#each [270, 292, 314, 336, 358, 380] as x}
        <path d={`M${x} 380 L${x} 350 L${x + 6} 342 L${x + 12} 350 L${x + 12} 380 Z`} />
      {/each}
    </g>

    <!-- Büsche -->
    {#each [[[18, 392, 22], [46, 380, 25], [72, 394, 18]], [[328, 396, 18], [354, 382, 25], [382, 394, 22]]] as bush}
      <g stroke={OUT} stroke-width={6 * W}>
        {#each bush as [cx, cy, r]}<circle {cx} {cy} {r} />{/each}
      </g>
      <g fill={L.bush}>
        {#each bush as [cx, cy, r]}<circle {cx} {cy} {r} />{/each}
      </g>
    {/each}
    {#if m >= 50}
      <g fill={L.comic ? '#ff3d6e' : '#ff8fb8'} stroke={OUT} stroke-width={1.5 * W}>
        {#each [[30, 384], [52, 372], [66, 392], [340, 390], [360, 374], [376, 392]].slice(0, Math.round(ramp(m, 50, 80) * 6)) as [cx, cy]}
          <circle {cx} {cy} r="4" />
        {/each}
      </g>
    {/if}

    <!-- kleine Gartenblumen -->
    {#each gardenFlowers.slice(0, gardenCount) as [x, y], i}
      <g transform={`translate(${x} ${y})`}>
        <path d="M0 0 L0 14" stroke={L.grass} stroke-width="2.5" stroke-linecap="round" />
        <circle r="6.5" fill={L.garden[i % L.garden.length]} stroke={OUT} stroke-width={2 * W} />
        <circle r="2.5" fill="#ffd34d" />
      </g>
    {/each}

    <!-- Vordergrund -->
    <path d="M-10 452 Q200 426 410 452 L410 530 L-10 530Z" fill={L.front} stroke={OUT} stroke-width={3 * W} stroke-linejoin="round" />
    {#each tufts as [x, y]}
      <path d={`M${x} ${y} l3 -10 l3 10 l3 -8 l2 8`} fill="none" stroke={L.grass} stroke-width={2.2 * W} stroke-linecap="round" stroke-linejoin="round" />
    {/each}
    {#if L.comic}
      <!-- Schraffur-Schatten unter der Blume -->
      <g stroke={OUT} stroke-width="1.6" stroke-linecap="round" opacity="0.45">
        {#each [-36, -26, -16, -6, 4, 14, 24, 34] as dx}
          <line x1={200 + dx} y1="478" x2={208 + dx} y2="470" />
        {/each}
      </g>
    {/if}

    {#if m >= 40}
      <!-- Glückspilz -->
      <g transform="translate(345 482)">
        <rect x="-7" y="-4" width="14" height="16" rx="5" fill="#fff4e0" stroke={OUT} stroke-width={2.5 * W} />
        <path d="M-17 -2 Q0 -26 17 -2 Z" fill={L.comic ? '#ff3b3b' : '#ff6f6f'} stroke={OUT} stroke-width={2.5 * W} stroke-linejoin="round" />
        <circle cx="-6" cy="-10" r="2.6" fill="#fff" /><circle cx="6" cy="-12" r="2" fill="#fff" />
        <circle cx="-3" cy="4" r="1.3" fill={INK} /><circle cx="3" cy="4" r="1.3" fill={INK} />
      </g>
    {/if}
  </svg>

  <!-- Wetter, Blume, Tierchen -->
  <svg class="layer" viewBox="0 0 400 520" aria-hidden="true">
    {#if fair > 0}
      <g class="drift">
        {@render cloud(80, 130, 0.8, '#ffffff', fair * 0.95, m >= 70 ? 'happy' : '')}
        {@render cloud(215, 165, 0.55, '#ffffff', fair * 0.9, '')}
      </g>
    {/if}
    {#if storm > 0}
      <g class="drift slow">
        {@render cloud(105, 95, 1, '#7a7f96', storm, storm > 0.6 ? 'sad' : '')}
        {@render cloud(255, 70, 1.15, '#6b7088', storm, '')}
        {@render cloud(345, 125, 0.8, '#80859b', storm * 0.9, storm > 0.8 ? 'sad' : '')}
      </g>
    {/if}

    {#if lightning}
      <path class="bolt" d="M262 100 L244 140 L258 140 L242 178 L278 128 L262 128 L274 100 Z"
        fill="#ffe14d" stroke={OUT} stroke-width={2.5 * W} stroke-linejoin="round" />
    {/if}

    {#each drops.slice(0, dropCount) as d}
      <line class="drop" x1={d.x} y1={d.y} x2={d.x - 3} y2={d.y + 13}
        style:animation-delay={`${d.delay}s`} style:animation-duration={`${d.dur}s`}
        stroke={L.comic ? '#5fb8f5' : '#8cc0ec'} stroke-width={3 * W} stroke-linecap="round" />
    {/each}
    {#if rain > 0}
      <ellipse cx="200" cy="486" rx={lerp(30, 95, rain)} ry={lerp(5, 11, rain)} fill={L.comic ? '#7cc4f2' : '#9cc8ee'}
        stroke={OUT} stroke-width={2 * W} opacity={0.85 * rain} />
    {/if}

    {#each fallenSpots.slice(0, fallenCount) as [x, y, r]}
      <ellipse cx={x} cy={y} rx="6" ry="12" transform={`rotate(${r + 70} ${x} ${y})`} fill={petalBase} stroke={OUT} stroke-width={2 * W} />
    {/each}

    {#if glory > 0}
      <!-- Strahlenkranz (Pop-Comic) -->
      <g transform={`translate(${hx} ${hy})`} opacity={glory * 0.55}>
        <g class="rays">
          {#each gloryRays as d}<path {d} fill="#fff7a8" />{/each}
        </g>
      </g>
    {/if}

    <g class="sway" style:--amp={`${lerp(0.6, 3, t)}deg`} style:--dur={`${lerp(6, 3.2, t)}s`}>
      {#each sideStems.slice(0, sideCount) as b, i}
        <path d={b.stem} fill="none" stroke={OUT} stroke-width={4 + 3.5 * W} stroke-linecap="round" />
        <path d={b.stem} fill="none" stroke={stemColor} stroke-width="4" stroke-linecap="round" />
        <g transform={`translate(${b.x} ${b.y}) rotate(${b.tilt + droop * 40})`}>
          {#if sideOpen}
            <g transform="scale(0.42)">
              {#each Array(10) as _, j}
                <ellipse cx="0" cy="-40" rx="13" ry="24" transform={`rotate(${j * 36})`} fill={L.side[i]} stroke={OUT} stroke-width={4.5 * W} />
              {/each}
              <circle r="24" fill={centerColor} stroke={OUT} stroke-width={4.5 * W} />
              <g transform="scale(2)">{@render miniFace()}</g>
            </g>
          {:else}
            <ellipse cx="0" cy="-6" rx="7" ry="11" fill={L.side[i]} stroke={OUT} stroke-width={2.5 * W} />
            <path d="M-8 0 Q0 -10 8 0 Q0 6 -8 0 Z" fill={leafColor} stroke={OUT} stroke-width={2.5 * W} stroke-linejoin="round" />
          {/if}
        </g>
      {/each}

      <path d={stemPath} fill="none" stroke={OUT} stroke-width={6 + 4 * W} stroke-linecap="round" />
      <path d={stemPath} fill="none" stroke={stemColor} stroke-width="6" stroke-linecap="round" />

      <g transform={`translate(197 426) rotate(${lerp(10, -35, droop)})`}>
        <path d="M0 0 Q-25 -26 -56 -12 Q-30 9 0 0Z" fill={leafColor} stroke={OUT} stroke-width={3 * W} stroke-linejoin="round" />
        <path d="M-6 -2 Q-26 -10 -44 -11" fill="none" stroke={OUT} stroke-width="1.8" stroke-linecap="round" opacity="0.6" />
      </g>
      <g transform={`translate(203 404) rotate(${lerp(-10, 35, droop)})`}>
        <path d="M0 0 Q25 -26 56 -12 Q30 9 0 0Z" fill={leafColor} stroke={OUT} stroke-width={3 * W} stroke-linejoin="round" />
        <path d="M6 -2 Q26 -10 44 -11" fill="none" stroke={OUT} stroke-width="1.8" stroke-linecap="round" opacity="0.6" />
        {#if m >= 60}
          <g transform="translate(34 -13)">
            <circle r="6.5" fill="#ff4a4a" stroke={OUT} stroke-width={2 * W} />
            <path d="M0 -6.5 L0 6.5" stroke={OUT} stroke-width="1.5" />
            <circle cx="-3" cy="-1" r="1.4" fill={INK} /><circle cx="3" cy="2" r="1.4" fill={INK} />
            <circle cx="-6" cy="-5" r="3" fill={INK} />
          </g>
        {/if}
      </g>

      <!-- Blütenkopf -->
      <g transform={`translate(${hx} ${hy}) rotate(${headRot}) scale(${headScale})`}>
        {#each petals as p}
          {#if p.visible}
            <ellipse cx="0" cy={-18 - petalRy} rx="12" ry={petalRy} transform={`rotate(${p.angle})`}
              fill={p.fill} stroke={OUT} stroke-width={2.8 * W} />
          {/if}
        {/each}
        <circle r="25" fill={centerColor} stroke={OUT} stroke-width={3 * W} />
        {#if L.comic === 'pop'}
          <path d="M19 -16 A25 25 0 0 1 -16 19 A27 27 0 0 0 19 -16Z" fill="#000" opacity="0.13" />
          <path d="M-18 -9 A20 20 0 0 1 -8 -19" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.8" />
        {:else if m >= 50 && !L.comic}
          <g fill="#ffe9a3" opacity={ramp(m, 50, 80)}>
            <circle cx="-13" cy="-14" r="1.6" /><circle cx="12" cy="-16" r="1.4" /><circle cx="17" cy="-6" r="1.2" />
            <circle cx="-18" cy="-4" r="1.2" /><circle cx="0" cy="-19" r="1.5" />
          </g>
        {/if}

        {#if L.face === 'strip'}
          {@render faceStrip()}
        {:else if L.face === 'pop'}
          {@render facePop()}
        {:else}
          {@render faceKawaii()}
        {/if}
      </g>
    </g>

    {#if gloom > 0}
      <!-- Trübsal-Striche über dem Kopf -->
      <g stroke={OUT} stroke-width={2 * W} stroke-linecap="round" opacity={gloom} stroke-dasharray="5 5">
        <line x1={hx - 22} y1={hy - 95} x2={hx - 22} y2={hy - 72} />
        <line x1={hx} y1={hy - 102} x2={hx} y2={hy - 76} />
        <line x1={hx + 22} y1={hy - 95} x2={hx + 22} y2={hy - 72} />
      </g>
    {/if}
    {#if joy > 0}
      <!-- Freuden-Wackelstriche -->
      <g fill="none" stroke={OUT} stroke-width={2.2 * W} stroke-linecap="round" opacity={joy}>
        <path d={`M${hx - 84} ${hy - 22} q-9 14 0 28 M${hx - 95} ${hy - 14} q-6 8 0 16`} />
        <path d={`M${hx + 84} ${hy - 22} q9 14 0 28 M${hx + 95} ${hy - 14} q6 8 0 16`} />
      </g>
    {/if}

    {#if m >= 98}
      {#each [[-30, 0], [26, 1.3], [0, 2.6]] as [dx, delay]}
        <path class="heart" style:animation-delay={`${delay}s`}
          transform={`translate(${hx + dx} ${hy - 70})`}
          d="M0 4 C-8 -4 -10 -10 -5 -12 C-2 -13 0 -10 0 -8 C0 -10 2 -13 5 -12 C10 -10 8 -4 0 4Z"
          fill={L.comic ? '#ff3d6e' : '#ff7aa2'} stroke={OUT} stroke-width={1.8 * W} />
      {/each}
    {/if}

    {#each butterflies.slice(0, butterflyCount) as b, i}
      <g transform={`translate(${b.x} ${b.y})`}>
        <g class="flutter" style:animation-duration={`${b.dur}s`} style:animation-delay={`${-i * 2}s`}>
          <g class="wing left">
            <path d="M0 0 C-10 -18 -24 -14 -20 -2 C-24 6 -12 14 0 4 Z" fill={b.wing} stroke={OUT} stroke-width={2 * W} />
            <circle cx="-12" cy="-6" r="2.5" fill={b.wing2} />
          </g>
          <g class="wing right">
            <path d="M0 0 C10 -18 24 -14 20 -2 C24 6 12 14 0 4 Z" fill={b.wing} stroke={OUT} stroke-width={2 * W} />
            <circle cx="12" cy="-6" r="2.5" fill={b.wing2} />
          </g>
          <ellipse rx="2.5" ry="9" cy="1" fill={OUT} />
          <path d="M-1 -7 Q-4 -14 -7 -15 M1 -7 Q4 -14 7 -15" fill="none" stroke={OUT} stroke-width="1.5" stroke-linecap="round" />
        </g>
      </g>
    {/each}

    {#each sparkles.slice(0, sparkleCount) as [x, y, delay]}
      <g transform={`translate(${x} ${y})`}>
        <path class="sparkle" style:animation-delay={`${delay}s`}
          d="M0 -10 Q2 -2 10 0 Q2 2 0 10 Q-2 2 -10 0 Q-2 -2 0 -10Z" fill="#fff6b0" stroke={OUT} stroke-width={1.5 * W} />
      </g>
    {/each}

    {#if bubbleText}
      <!-- Sprechblase (Zeitungs-Comic) -->
      {@const bx = 78}
      {@const by = Math.min(hy - 70, 300)}
      <g class="pop-in">
        <path d={`M${bx + 22} ${by + 16} L${hx - 55} ${hy - 30} L${bx + 38} ${by + 10} Z`} fill="#fff" stroke={OUT} stroke-width={2.5 * W} stroke-linejoin="round" />
        <ellipse cx={bx} cy={by} rx="56" ry="24" fill="#fff" stroke={OUT} stroke-width={2.5 * W} />
        <path d={`M${bx + 18} ${by + 15} L${bx + 40} ${by + 9}`} stroke="#fff" stroke-width="5" />
        <text x={bx} y={by + 6} class="bubble" fill={INK}>{bubbleText}</text>
      </g>
    {/if}
    {#if boomText}
      <!-- Lautmalerei (Pop-Comic) -->
      <g transform={`translate(82 ${lightning || m < 30 ? 235 : 210}) rotate(-10)`}>
        <g class="pop-in" transform={`scale(${boomText.length > 6 ? 1.45 : 1})`}>
          <polygon points={burstPoints} fill={m >= 88 ? '#ffe14d' : '#ffffff'} stroke={OUT} stroke-width="3.5" stroke-linejoin="round" />
          <text y="8" class="boom" fill={m >= 88 ? '#ff2d6f' : '#1f6fff'} stroke={OUT} stroke-width="0.8"
            style:font-size={boomText.length > 6 ? '15px' : '24px'}>{boomText}</text>
        </g>
      </g>
    {/if}
  </svg>
</div>

<style>
  .scene {
    position: relative;
    width: 100%;
    aspect-ratio: 400 / 520;
    border-radius: var(--radius);
    overflow: hidden;
  }
  .scene.framed {
    border: 4px solid var(--out);
  }
  .scene.pop {
    box-shadow: 7px 7px 0 var(--out);
  }
  .layer {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
  }

  .bubble {
    font-family: 'Comic Neue', 'Comic Sans MS', cursive;
    font-weight: 700;
    font-size: 17px;
    text-anchor: middle;
  }
  .boom {
    font-family: 'Bangers', 'Impact', sans-serif;
    letter-spacing: 1px;
    text-anchor: middle;
    paint-order: stroke;
  }
  .pop-in {
    transform-box: fill-box;
    transform-origin: center;
    animation: pop 2.4s ease-in-out infinite;
  }

  .rays {
    transform-box: fill-box;
    transform-origin: center;
    animation: spin 24s linear infinite;
  }
  .drift { animation: drift 9s ease-in-out infinite alternate; }
  .drift.slow { animation-duration: 14s; }
  .bolt { animation: flash 3.2s steps(1) infinite; }
  .drop { animation: fall 0.9s linear infinite; }
  .sway {
    transform-box: view-box;
    transform-origin: 200px 470px;
    animation: sway var(--dur) ease-in-out infinite alternate;
  }
  .tear { animation: tear 1.8s ease-in infinite; }
  .stream { animation: stream 1.1s ease-in-out infinite alternate; }
  .flutter { animation: fly 7s ease-in-out infinite; }
  .wing {
    transform-box: fill-box;
    animation: flap 0.28s ease-in-out infinite alternate;
  }
  .wing.left { transform-origin: right center; }
  .wing.right { transform-origin: left center; }
  .sparkle {
    transform-box: fill-box;
    transform-origin: center;
    animation: twinkle 1.8s ease-in-out infinite;
  }
  .heart { animation: rise 3.9s ease-out infinite; opacity: 0; }

  @keyframes spin { to { rotate: 360deg; } }
  @keyframes drift { from { translate: -8px 0; } to { translate: 10px 0; } }
  @keyframes flash { 0%, 100% { opacity: 0; } 8% { opacity: 1; } 12% { opacity: 0; } 16% { opacity: 1; } 22% { opacity: 0; } }
  @keyframes fall {
    0% { translate: 0 -30px; opacity: 0; }
    15% { opacity: 1; }
    100% { translate: -12px 360px; opacity: 0.8; }
  }
  @keyframes sway { from { rotate: calc(var(--amp) * -1); } to { rotate: var(--amp); } }
  @keyframes tear {
    0% { translate: 0 0; opacity: 0; }
    20% { opacity: 1; }
    100% { translate: 0 16px; opacity: 0; }
  }
  @keyframes stream { from { opacity: 0.6; } to { opacity: 1; } }
  @keyframes fly {
    0%, 100% { translate: 0 0; }
    25% { translate: 30px -22px; }
    50% { translate: 8px -40px; }
    75% { translate: -26px -14px; }
  }
  @keyframes flap { from { scale: 1 1; } to { scale: 0.35 1; } }
  @keyframes twinkle { 0%, 100% { scale: 0.3; opacity: 0.2; } 50% { scale: 1; opacity: 1; } }
  @keyframes rise {
    0% { translate: 0 0; opacity: 0; }
    15% { opacity: 1; }
    100% { translate: 0 -70px; opacity: 0; }
  }
  @keyframes pop { 0%, 100% { scale: 1; } 50% { scale: 1.06; } }

  @media (prefers-reduced-motion: reduce) {
    .rays, .drift, .drop, .sway, .tear, .stream, .flutter, .wing, .sparkle, .heart, .bolt, .pop-in {
      animation: none;
    }
    .heart, .bolt { opacity: 1; }
  }
</style>
