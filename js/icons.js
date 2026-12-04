/* Hand-made SVG icon set (64×64), injected once as an inline sprite so it
   also works when the page is opened straight from disk (file://).
   Use: icon('bcell') -> '<svg …><use href="#i-bcell"/></svg>' */
(function () {
  'use strict';

  const f = n => (Math.round(n * 10) / 10).toString();
  // Call fn(x, y, angleDeg) for n points evenly spread on a circle (starting at the top).
  const around = (cx, cy, r, n, fn, offset = -90) => Array.from({ length: n }, (_, i) => {
    const deg = offset + (i * 360) / n;
    const a = (deg * Math.PI) / 180;
    return fn(cx + r * Math.cos(a), cy + r * Math.sin(a), deg);
  }).join('');
  // Small Y-shaped antibody pointing outward at angle deg.
  const smallY = (x, y, deg, color, s = 1) =>
    `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(deg + 90)}) scale(${s})"><path d="M0 0V-6M0-6L-3.6-10.5M0-6L3.6-10.5" stroke="${color}" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
  const star = (cx, cy, r, color, stroke) => {
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = ((-90 + i * 36) * Math.PI) / 180;
      const rr = i % 2 ? r * 0.45 : r;
      return `${f(cx + rr * Math.cos(a))},${f(cy + rr * Math.sin(a))}`;
    }).join(' ');
    return `<polygon points="${pts}" fill="${color}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>`;
  };
  const drop = (x, y, c) => `<path d="M${x} ${y - 5}C${x + 4} ${y} ${x + 4} ${y + 5} ${x} ${y + 5}C${x - 4} ${y + 5} ${x - 4} ${y} ${x} ${y - 5}Z" fill="${c}"/>`;
  const label = (x, y, t, size = 12) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="Arial, sans-serif" font-weight="800" font-size="${size}" fill="#fff">${t}</text>`;
  const shieldPath = 'M32 4L54 12V30C54 45 44 55 32 60C20 55 10 45 10 30V12Z';

  const I = {};

  /* ---------- Invaders ---------- */
  I.bacteria = `
    <g transform="rotate(-30 32 32)">
      <path d="M12 32C6 26 4 38-1 32M52 32C58 26 60 38 65 32" stroke="#2b8a3e" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <rect x="12" y="20" width="40" height="24" rx="12" fill="#69db7c" stroke="#2b8a3e" stroke-width="3"/>
      <circle cx="24" cy="30" r="3" fill="#2b8a3e"/><circle cx="35" cy="35" r="2.5" fill="#2b8a3e"/><circle cx="42" cy="28" r="2" fill="#2b8a3e"/>
    </g>`;
  I.virus = `
    ${around(32, 32, 0, 8, (x, y, d) => {
      const a = (d * Math.PI) / 180;
      return `<line x1="${f(32 + 15 * Math.cos(a))}" y1="${f(32 + 15 * Math.sin(a))}" x2="${f(32 + 24 * Math.cos(a))}" y2="${f(32 + 24 * Math.sin(a))}" stroke="#c92a2a" stroke-width="3"/><circle cx="${f(32 + 25 * Math.cos(a))}" cy="${f(32 + 25 * Math.sin(a))}" r="4" fill="#ff8787" stroke="#c92a2a" stroke-width="2"/>`;
    }, -67.5)}
    <circle cx="32" cy="32" r="16" fill="#ff6b6b" stroke="#c92a2a" stroke-width="3"/>
    <circle cx="27" cy="28" r="3" fill="#ffc9c9"/><circle cx="37" cy="36" r="2.5" fill="#c92a2a"/>`;

  /* ---------- Innate defenders ---------- */
  I.barrier = `
    <rect x="4" y="30" width="56" height="30" rx="3" fill="#ffa94d"/>
    <path d="M4 40H60M4 50H60M18 30V40M32 30V40M46 30V40M11 40V50M25 40V50M39 40V50M53 40V50M18 50V60M32 50V60M46 50V60" stroke="#fff4e6" stroke-width="2.2"/>
    <ellipse cx="20" cy="17" rx="9" ry="6" fill="#69db7c" stroke="#2b8a3e" stroke-width="2.5" transform="rotate(-20 20 17)"/>
    <path d="M30 20Q42 4 54 14" stroke="#868e96" stroke-width="2.5" fill="none" stroke-dasharray="4 3" stroke-linecap="round"/>
    <path d="M57 17L49 15L55 9Z" fill="#868e96"/>`;
  I.phagocyte = `
    <path d="M28 34L50 21A22 22 0 1 0 50 47Z" fill="#ffc078" stroke="#e8590c" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="20" cy="29" r="7" fill="#e8590c"/><circle cx="18" cy="27" r="2" fill="#ffd8a8"/>
    <circle cx="22" cy="45" r="2" fill="#e8590c"/><circle cx="30" cy="48" r="1.8" fill="#e8590c"/>
    <ellipse cx="55" cy="34" rx="6" ry="4.5" fill="#69db7c" stroke="#2b8a3e" stroke-width="2.2"/>`;
  I.neutrophil = `
    <circle cx="32" cy="32" r="25" fill="#ffe8cc" stroke="#fd7e14" stroke-width="3"/>
    <path d="M18 34C18 26 26 24 28 28C30 20 40 20 40 28C46 26 50 34 44 38C40 42 34 38 32 36C28 42 18 40 18 34Z" fill="#9775fa" stroke="#7048e8" stroke-width="2"/>
    <circle cx="20" cy="20" r="2" fill="#fd7e14"/><circle cx="44" cy="18" r="2" fill="#fd7e14"/><circle cx="26" cy="47" r="2" fill="#fd7e14"/><circle cx="45" cy="46" r="2" fill="#fd7e14"/><circle cx="14" cy="34" r="1.8" fill="#fd7e14"/>`;
  I.macrophage = `
    <path d="M14 30C6 18 20 6 32 13C42 3 60 12 52 26C62 34 55 53 42 50C36 61 17 58 18 46C5 44 5 33 14 30Z" fill="#ffc078" stroke="#e8590c" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="27" cy="27" rx="8" ry="6.5" fill="#e8590c"/>
    <ellipse cx="40" cy="38" rx="5" ry="3.5" fill="#69db7c" stroke="#2b8a3e" stroke-width="2"/>
    <ellipse cx="28" cy="44" rx="4" ry="3" fill="#69db7c" stroke="#2b8a3e" stroke-width="2" transform="rotate(30 28 44)"/>`;
  I.nk = `
    <circle cx="28" cy="28" r="23" fill="#ffd8a8" stroke="#f76707" stroke-width="3"/>
    <path d="M18 24C18 16 30 14 34 20C36 24 32 26 34 30C36 36 24 38 20 32C18 30 18 27 18 24Z" fill="#f76707"/>
    <circle cx="14" cy="38" r="2.4" fill="#e03131"/><circle cx="24" cy="42" r="2.4" fill="#e03131"/><circle cx="40" cy="16" r="2.4" fill="#e03131"/><circle cx="42" cy="28" r="2.4" fill="#e03131"/>
    <circle cx="47" cy="47" r="12" fill="#fff" fill-opacity=".85" stroke="#e03131" stroke-width="3"/>
    <circle cx="47" cy="47" r="3" fill="#e03131"/>
    <path d="M47 31V39M47 55V63M31 47H39M55 47H63" stroke="#e03131" stroke-width="3" stroke-linecap="round"/>`;
  I.flame = `
    <path d="M32 4C36 16 50 22 50 38C50 50 42 59 32 59C22 59 14 50 14 38C14 28 20 22 24 15C26 23 29 26 32 26C30 18 30 10 32 4Z" fill="#ff6b6b" stroke="#e03131" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M32 27C37 33 43 37 43 45C43 52 38 57 32 57C26 57 21 52 21 45C21 39 26 35 28 30C30 34 32 34 32 27Z" fill="#ffd43b"/>
    <path d="M32 42C34 45 37 47 37 50C37 53 35 55 32 55C29 55 27 53 27 50C27 47 30 46 32 42Z" fill="#fff3bf"/>`;
  I.complement = `
    <path d="M2 50Q32 38 62 50V62H2Z" fill="#69db7c" stroke="#2b8a3e" stroke-width="3"/>
    <ellipse cx="32" cy="45" rx="7" ry="3.5" fill="#2b8a3e"/>
    ${around(32, 26, 13, 8, (x, y) => `<circle cx="${f(x)}" cy="${f(y)}" r="5" fill="#ffd43b" stroke="#f59f00" stroke-width="2"/>`)}
    <path d="M32 33V44" stroke="#f59f00" stroke-width="3" stroke-dasharray="3 2"/>`;
  I.dendritic = (() => {
    const pts = Array.from({ length: 14 }, (_, i) => {
      const a = ((-90 + i * (360 / 14)) * Math.PI) / 180;
      const r = i % 2 ? 11 : 27;
      return `${f(32 + r * Math.cos(a))},${f(32 + r * Math.sin(a))}`;
    }).join(' ');
    return `
      <polygon points="${pts}" fill="#fcc2d7" stroke="#d6336c" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="32" cy="32" r="8" fill="#d6336c"/>
      <rect x="29" y="3" width="6" height="6" rx="1" fill="#69db7c" stroke="#2b8a3e" stroke-width="1.5"/>
      <rect x="51" y="40" width="6" height="6" rx="1" fill="#69db7c" stroke="#2b8a3e" stroke-width="1.5"/>`;
  })();

  /* ---------- Adaptive defenders ---------- */
  I.bcell = `
    ${around(32, 32, 20, 8, (x, y, d) => smallY(x, y, d, '#1864ab'), -67.5)}
    <circle cx="32" cy="32" r="20" fill="#a5d8ff" stroke="#1c7ed6" stroke-width="3"/>
    <circle cx="32" cy="32" r="10.5" fill="#1c7ed6"/>${label(32, 33, 'B', 13)}`;
  I.plasma = `
    <ellipse cx="28" cy="32" rx="22" ry="19" fill="#bac8ff" stroke="#4263eb" stroke-width="3"/>
    <circle cx="20" cy="32" r="8" fill="#4263eb"/>
    <path d="M32 22C38 24 42 28 40 34M34 40C38 40 42 38 44 34" stroke="#748ffc" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${smallY(52, 14, -40, '#4263eb', 1.1)}${smallY(58, 32, 0, '#4263eb', 1.1)}${smallY(52, 50, 40, '#4263eb', 1.1)}`;
  I.antibody = `
    <path d="M32 58V34M32 34L15 11M32 34L49 11" stroke="#1c7ed6" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M32 58V36M32 34L17 13M32 34L47 13" stroke="#74c0fc" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="13" cy="9" r="5.5" fill="#ffd43b" stroke="#f59f00" stroke-width="2"/>
    <circle cx="51" cy="9" r="5.5" fill="#ffd43b" stroke="#f59f00" stroke-width="2"/>
    <circle cx="32" cy="34" r="4" fill="#1864ab"/>`;
  I.helperT = `
    <path d="M51 22Q57 32 51 42M57 15Q67 32 57 49" stroke="#0ca678" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <circle cx="27" cy="32" r="21" fill="#96f2d7" stroke="#0ca678" stroke-width="3"/>
    <circle cx="27" cy="32" r="10.5" fill="#0ca678"/>${label(27, 33, 'T', 13)}
    ${star(13, 14, 6, '#ffd43b', '#f59f00')}`;
  I.killerT = `
    ${around(32, 32, 19, 10, (x, y, d) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(d + 90)})"><path d="M-4 1L0-8L4 1Z" fill="#e03131"/></g>`)}
    <circle cx="32" cy="32" r="20" fill="#ffa8a8" stroke="#e03131" stroke-width="3"/>
    <circle cx="32" cy="32" r="10" fill="#e03131"/>${label(32, 33, 'T', 13)}`;
  I.memory = `
    <circle cx="29" cy="35" r="22" fill="#d0bfff" stroke="#7048e8" stroke-width="3"/>
    <circle cx="29" cy="35" r="10" fill="#7048e8"/>
    <path d="M24 35A5 5 0 0 1 34 35" stroke="#d0bfff" stroke-width="2.4" fill="none"/>
    <path d="M22 39H36" stroke="#d0bfff" stroke-width="2.4" stroke-linecap="round"/>
    ${star(49, 15, 11, '#ffd43b', '#f59f00')}`;

  /* ---------- Organs ---------- */
  I.bone = `
    <g transform="rotate(-35 32 32)">
      <g fill="#e9c8a0"><rect x="14" y="25" width="36" height="14" rx="4"/><circle cx="13" cy="24" r="8.5"/><circle cx="13" cy="40" r="8.5"/><circle cx="51" cy="24" r="8.5"/><circle cx="51" cy="40" r="8.5"/></g>
      <g fill="#fff4e6"><rect x="14" y="27.5" width="36" height="9" rx="3"/><circle cx="13" cy="24" r="6"/><circle cx="13" cy="40" r="6"/><circle cx="51" cy="24" r="6"/><circle cx="51" cy="40" r="6"/></g>
      <rect x="16" y="30" width="32" height="4" rx="2" fill="#fa5252"/>
      <circle cx="24" cy="32" r="1.5" fill="#fff"/><circle cx="34" cy="32" r="1.5" fill="#fff"/><circle cx="42" cy="32" r="1.5" fill="#fff"/>
    </g>`;
  I.thymus = `
    <ellipse cx="23" cy="35" rx="12" ry="21" fill="#fcc2d7" stroke="#d6336c" stroke-width="3" transform="rotate(14 23 35)"/>
    <ellipse cx="41" cy="35" rx="12" ry="21" fill="#fcc2d7" stroke="#d6336c" stroke-width="3" transform="rotate(-14 41 35)"/>
    <circle cx="22" cy="30" r="3" fill="#0ca678"/><circle cx="26" cy="42" r="3" fill="#0ca678"/><circle cx="41" cy="28" r="3" fill="#0ca678"/><circle cx="39" cy="44" r="3" fill="#0ca678"/>`;
  I.lymphnode = `
    <path d="M2 21L15 24M2 45L15 42M46 38H62" stroke="#74c0fc" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M12 32C12 16 26 8 38 12C50 16 54 26 48 32C44 36 44 40 48 44C52 52 40 58 30 56C18 54 12 46 12 32Z" fill="#8ce99a" stroke="#2b8a3e" stroke-width="3"/>
    <circle cx="26" cy="24" r="3.5" fill="#2b8a3e"/><circle cx="36" cy="22" r="3" fill="#2b8a3e"/><circle cx="22" cy="38" r="3.5" fill="#2b8a3e"/><circle cx="32" cy="46" r="3" fill="#2b8a3e"/><circle cx="34" cy="33" r="2.5" fill="#2b8a3e"/>`;
  I.spleen = `
    <path d="M14 20C22 8 42 6 52 14C58 20 56 30 50 36C44 42 46 48 42 54C34 60 18 56 12 44C8 36 8 28 14 20Z" fill="#e64980" stroke="#a61e4d" stroke-width="3"/>
    <path d="M20 22C26 15 38 13 45 18" stroke="#fcc2d7" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M40 36C36 40 37 46 34 50" stroke="#a61e4d" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  I.heart = `
    <path d="M32 55C14 43 6 33 6 22C6 13 13 8 20 8C26 8 30 12 32 16C34 12 38 8 44 8C51 8 58 13 58 22C58 33 50 43 32 55Z" fill="#ff6b6b" stroke="#e03131" stroke-width="3"/>
    <path d="M15 20C15 16 18 14 21 14" stroke="#ffc9c9" stroke-width="3" fill="none" stroke-linecap="round"/>`;

  /* ---------- Applications & disorders ---------- */
  I.syringe = `
    <g transform="rotate(-45 32 32)">
      <line x1="2" y1="32" x2="14" y2="32" stroke="#868e96" stroke-width="3" stroke-linecap="round"/>
      <rect x="14" y="23" width="28" height="18" rx="3" fill="#e7f5ff" stroke="#1c7ed6" stroke-width="3"/>
      <rect x="17" y="26.5" width="16" height="11" rx="1.5" fill="#9775fa"/>
      <path d="M21 23V28M27 23V28M33 23V28" stroke="#1c7ed6" stroke-width="2"/>
      <rect x="42" y="29" width="9" height="6" fill="#1c7ed6"/>
      <rect x="51" y="21" width="5" height="22" rx="2" fill="#1c7ed6"/>
    </g>`;
  I.pollen = `
    ${around(25, 32, 14, 12, (x, y, d) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(d + 90)})"><path d="M-3 1L0-6L3 1Z" fill="#f59f00"/></g>`)}
    <circle cx="25" cy="32" r="14" fill="#ffd43b" stroke="#f59f00" stroke-width="3"/>
    <circle cx="21" cy="28" r="2.5" fill="#f59f00"/><circle cx="29" cy="35" r="2.5" fill="#f59f00"/><circle cx="22" cy="37" r="1.8" fill="#f59f00"/>
    ${drop(51, 18, '#74c0fc')}${drop(57, 33, '#4dabf7')}${drop(50, 47, '#74c0fc')}`;
  I.autoimmune = `
    <path d="M8.5 23.4A25 25 0 1 1 8.5 40.6" stroke="#e03131" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M5 33L14 39L3 44Z" fill="#e03131"/>
    <circle cx="32" cy="32" r="13" fill="#ffe3e3" stroke="#fa5252" stroke-width="3"/>
    <circle cx="32" cy="32" r="5" fill="#fa5252"/>`;
  I.brokenShield = `
    <path d="${shieldPath}" fill="#ced4da" stroke="#868e96" stroke-width="3" stroke-linejoin="round"/>
    <path d="M34 6L27 22L37 31L27 43L32 58" stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round"/>
    <circle cx="49" cy="51" r="10" fill="#fa5252"/><path d="M44 51H54" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`;

  /* ---------- Concept / branch icons ---------- */
  I.shield = `
    <path d="${shieldPath}" fill="#3b5bdb" stroke="#2c45b0" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M32 10L48 16V30C48 41 41 49 32 53Z" fill="#5c7cfa"/>
    <path d="M21 31L29 39L43 24" stroke="#fff" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  I.castle = `
    <path d="M8 20H17V26H24V20H33V26H40V20H49V26H56V58H8Z" fill="#ff922b" stroke="#d9480f" stroke-width="3" stroke-linejoin="round"/>
    <path d="M8 38H56M20 26V38M44 26V38M14 38V48M50 38V48" stroke="#ffd8a8" stroke-width="2"/>
    <path d="M25 58V47A7 7 0 0 1 39 47V58Z" fill="#d9480f"/>
    <path d="M32 20V6" stroke="#495057" stroke-width="2.5"/><path d="M32 6L44 10L32 14Z" fill="#fa5252"/>`;
  I.target = `
    <circle cx="30" cy="34" r="26" fill="#1c7ed6"/><circle cx="30" cy="34" r="19" fill="#fff"/>
    <circle cx="30" cy="34" r="12" fill="#1c7ed6"/><circle cx="30" cy="34" r="5" fill="#fff"/>
    <path d="M30 34L56 8" stroke="#495057" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M52 4L56 8L60 12L62 2Z" fill="#fa5252"/>`;
  I.invade = `
    <rect x="2" y="40" width="60" height="22" fill="#ffc9c9"/>
    <rect x="2" y="40" width="60" height="6" fill="#ffa8a8"/>
    <path d="M28 40L32 52L36 40Z" fill="#fff"/>
    <path d="M28 40L32 52L36 40" stroke="#e03131" stroke-width="2" fill="none"/>
    <ellipse cx="32" cy="14" rx="9" ry="6.5" fill="#69db7c" stroke="#2b8a3e" stroke-width="2.5"/>
    <path d="M32 24V35" stroke="#e03131" stroke-width="3.5" stroke-linecap="round"/><path d="M26 32L32 40L38 32Z" fill="#e03131"/>`;

  /* ---------- UI / section icons ---------- */
  I.puzzle = `
    <path d="M12 20H24A6 6 0 1 1 36 20H48V30A6 6 0 1 1 48 42V54H12V42A6 6 0 1 0 12 30Z" fill="#ffd43b" stroke="#f59f00" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="30" cy="37" r="4" fill="#fff3bf"/>`;
  I.cycle = `
    <path d="M50 26A20 20 0 0 0 14 24" stroke="#1c7ed6" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M6 21L22 21L14 32Z" fill="#1c7ed6"/>
    <path d="M14 40A20 20 0 0 0 50 40" stroke="#4dabf7" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M42 43L58 43L50 32Z" fill="#4dabf7"/>`;
  I.scale = `
    <circle cx="32" cy="11" r="4.5" fill="#7048e8"/>
    <rect x="29.5" y="12" width="5" height="40" fill="#7048e8"/><rect x="17" y="52" width="30" height="6" rx="3" fill="#7048e8"/>
    <rect x="7" y="16" width="50" height="4.5" rx="2" fill="#9775fa"/>
    <path d="M13 19L5 37M13 19L21 37M51 19L43 37M51 19L59 37" stroke="#adb5bd" stroke-width="1.8"/>
    <path d="M3 37A10 10 0 0 0 23 37Z" fill="#ff922b"/><path d="M41 37A10 10 0 0 0 61 37Z" fill="#4dabf7"/>`;
  I.trophy = `
    <path d="M19 14H10V20C10 28 16 31 21 31M45 14H54V20C54 28 48 31 43 31" stroke="#f59f00" stroke-width="3.5" fill="none"/>
    <path d="M18 8H46V24C46 34 40 40 32 40C24 40 18 34 18 24Z" fill="#ffd43b" stroke="#f59f00" stroke-width="3"/>
    <rect x="28" y="40" width="8" height="9" fill="#f59f00"/><rect x="18" y="49" width="28" height="8" rx="2" fill="#e67700"/>
    ${star(32, 22, 7, '#fff3bf', '#f59f00')}`;
  I.bulb = `
    <path d="M32 2V7M10 12L14 16M54 12L50 16M4 30H9M55 30H60" stroke="#fab005" stroke-width="3" stroke-linecap="round"/>
    <circle cx="32" cy="28" r="16" fill="#ffe066" stroke="#f59f00" stroke-width="3"/>
    <path d="M26 30L32 36L38 30M32 36V44" stroke="#f59f00" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <rect x="24" y="43" width="16" height="8" rx="2" fill="#adb5bd"/><rect x="27" y="51" width="10" height="6" rx="2" fill="#868e96"/>`;
  I.branch = `
    <path d="M32 32L11 12M32 32L53 12M32 32L11 52M32 32L53 52" stroke="#adb5bd" stroke-width="3"/>
    <circle cx="32" cy="32" r="10" fill="#1f2a52"/>
    <circle cx="11" cy="12" r="8" fill="#ff922b"/><circle cx="53" cy="12" r="8" fill="#4dabf7"/>
    <circle cx="11" cy="52" r="8" fill="#51cf66"/><circle cx="53" cy="52" r="8" fill="#9775fa"/>`;
  I.tag = `
    <path d="M6 30L30 6H56V32L32 56Z" fill="#a5d8ff" stroke="#1c7ed6" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="45" cy="17" r="4.5" fill="#fff" stroke="#1c7ed6" stroke-width="2.5"/>
    <path d="M20 32L32 20M26 38L38 26" stroke="#1c7ed6" stroke-width="3" stroke-linecap="round"/>`;
  I.arrow = `<path d="M56 26H28V14L6 32L28 50V38H56Z" fill="#74c0fc" stroke="#1c7ed6" stroke-width="3" stroke-linejoin="round"/>`;
  I.palette = `
    <path d="M32 6C16 6 6 18 6 32C6 46 18 58 30 58C36 58 36 52 33 48C30 44 33 40 38 40H46C54 40 58 34 58 28C58 14 46 6 32 6Z" fill="#fff4e6" stroke="#e8590c" stroke-width="3"/>
    <circle cx="19" cy="23" r="5" fill="#fa5252"/><circle cx="32" cy="16" r="5" fill="#fab005"/>
    <circle cx="45" cy="22" r="5" fill="#40c057"/><circle cx="17" cy="38" r="5" fill="#228be6"/>`;

  const sprite = `<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">${
    Object.entries(I).map(([id, body]) => `<symbol id="i-${id}" viewBox="0 0 64 64">${body}</symbol>`).join('')
  }</svg>`;
  document.body.insertAdjacentHTML('afterbegin', sprite);

  window.icon = (id, cls = '') =>
    `<svg class="ico ${cls}" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><use href="#i-${id}"/></svg>`;
  window.ICON_IDS = Object.keys(I);
})();
