/*
 * Pıtı'nın Işık Ormanı — bütün çizimler (SVG).
 * Karakterler duyguya göre yüz ifadesi değiştirir: ART.character('tavsan', 'uzgun')
 */
(function (root) {
  'use strict';
  const INK = '#2b2140';
  const f = (n) => +n.toFixed(2);

  /* ---------------- yüz ifadeleri ---------------- */
  const MOODS = {
    neutral:   { eyes: 'normal', mouth: 'flat', blush: 0.3 },
    mutlu:     { eyes: 'normal', mouth: 'smile', blush: 0.5 },
    heyecanli: { eyes: 'sparkle', mouth: 'bigsmile', blush: 0.55, brows: 'up', sparks: 1 },
    gururlu:   { eyes: 'happy', mouth: 'smile', blush: 0.5, sparks: 1 },
    uzgun:     { eyes: 'normal', brows: 'sad', mouth: 'frown', tear: 1, blush: 0.2 },
    kizgin:    { eyes: 'normal', brows: 'angry', mouth: 'frown', blush: 0.85, blushColor: '#ff4d4d' },
    korkmus:   { eyes: 'wide', brows: 'sad', mouth: 'wavy', sweat: 1, blush: 0 },
    sasirmis:  { eyes: 'wide', brows: 'up', mouth: 'bigO', blush: 0.3 },
    utanmis:   { eyes: 'shy', mouth: 'smallsmile', blush: 1 },
    kiskanc:   { eyes: 'side', brows: 'skeptic', mouth: 'pout', blush: 0.2 },
    sakin:     { eyes: 'happy', mouth: 'smallsmile', blush: 0.4 },
    uykulu:    { eyes: 'line', mouth: 'osmall', blush: 0.35, zz: 1 },
  };
  const line = (d, s) => `<path d="${d}" stroke="${INK}" stroke-width="${f(2.4 * s)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const drop = (x, y, s, fill) => `<path d="M${f(x)},${f(y)} C${f(x - 3 * s)},${f(y + 5 * s)} ${f(x - 3 * s)},${f(y + 8 * s)} ${f(x)},${f(y + 8 * s)} C${f(x + 3 * s)},${f(y + 8 * s)} ${f(x + 3 * s)},${f(y + 5 * s)} ${f(x)},${f(y)}Z" fill="${fill}"/>`;
  const spark = (x, y, s, fill = '#ffd56b') => `<path d="M${f(x)},${f(y - 5 * s)} Q${f(x)},${f(y)} ${f(x + 5 * s)},${f(y)} Q${f(x)},${f(y)} ${f(x)},${f(y + 5 * s)} Q${f(x)},${f(y)} ${f(x - 5 * s)},${f(y)} Q${f(x)},${f(y)} ${f(x)},${f(y - 5 * s)}Z" fill="${fill}"/>`;

  function eye(type, x, y, s) {
    switch (type) {
      case 'sparkle': return `<circle cx="${x}" cy="${y}" r="${f(5 * s)}" fill="${INK}"/><circle cx="${f(x - 1.6 * s)}" cy="${f(y - 1.8 * s)}" r="${f(1.8 * s)}" fill="#fff"/><circle cx="${f(x + 1.8 * s)}" cy="${f(y + 1.6 * s)}" r="${f(0.9 * s)}" fill="#fff"/>`;
      case 'happy': return line(`M${f(x - 4 * s)},${f(y + 1 * s)} Q${x},${f(y - 4.5 * s)} ${f(x + 4 * s)},${f(y + 1 * s)}`, s);
      case 'shy': return line(`M${f(x - 4 * s)},${f(y - 0.5 * s)} Q${x},${f(y + 3.5 * s)} ${f(x + 4 * s)},${f(y - 0.5 * s)}`, s);
      case 'wide': return `<circle cx="${x}" cy="${y}" r="${f(6 * s)}" fill="#fff" stroke="${INK}" stroke-width="${f(1.4 * s)}"/><circle cx="${x}" cy="${y}" r="${f(2.6 * s)}" fill="${INK}"/>`;
      case 'side': return `<ellipse cx="${x}" cy="${y}" rx="${f(5.4 * s)}" ry="${f(4.6 * s)}" fill="#fff" stroke="${INK}" stroke-width="${f(1.3 * s)}"/><circle cx="${f(x + 2.4 * s)}" cy="${f(y + 0.4 * s)}" r="${f(2.6 * s)}" fill="${INK}"/>`;
      case 'line': return line(`M${f(x - 4 * s)},${f(y + 1 * s)} Q${x},${f(y + 2.6 * s)} ${f(x + 4 * s)},${f(y + 1 * s)}`, s);
      default: return `<circle cx="${x}" cy="${y}" r="${f(4.2 * s)}" fill="${INK}"/><circle cx="${f(x - 1.3 * s)}" cy="${f(y - 1.5 * s)}" r="${f(1.4 * s)}" fill="#fff"/>`;
    }
  }
  function brows(type, L, R, y, s) {
    const p = (d) => line(d, s);
    switch (type) {
      case 'sad': return p(`M${f(L - 5 * s)},${f(y - 8 * s)} L${f(L + 4 * s)},${f(y - 11 * s)}`) + p(`M${f(R - 4 * s)},${f(y - 11 * s)} L${f(R + 5 * s)},${f(y - 8 * s)}`);
      case 'angry': return p(`M${f(L - 5 * s)},${f(y - 11.5 * s)} L${f(L + 4 * s)},${f(y - 7 * s)}`) + p(`M${f(R - 4 * s)},${f(y - 7 * s)} L${f(R + 5 * s)},${f(y - 11.5 * s)}`);
      case 'up': return p(`M${f(L - 4.5 * s)},${f(y - 11 * s)} Q${L},${f(y - 15 * s)} ${f(L + 4.5 * s)},${f(y - 11 * s)}`) + p(`M${f(R - 4.5 * s)},${f(y - 11 * s)} Q${R},${f(y - 15 * s)} ${f(R + 4.5 * s)},${f(y - 11 * s)}`);
      case 'skeptic': return p(`M${f(L - 5 * s)},${f(y - 9 * s)} L${f(L + 4 * s)},${f(y - 9.5 * s)}`) + p(`M${f(R - 4.5 * s)},${f(y - 11 * s)} Q${R},${f(y - 15 * s)} ${f(R + 4.5 * s)},${f(y - 12 * s)}`);
      default: return '';
    }
  }
  function mouth(type, x, y, s) {
    switch (type) {
      case 'smile': return line(`M${f(x - 6 * s)},${y} Q${x},${f(y + 6 * s)} ${f(x + 6 * s)},${y}`, s);
      case 'smallsmile': return line(`M${f(x - 4 * s)},${y} Q${x},${f(y + 3.5 * s)} ${f(x + 4 * s)},${y}`, s);
      case 'bigsmile': return `<path d="M${f(x - 8 * s)},${f(y - 1 * s)} Q${x},${f(y + 12 * s)} ${f(x + 8 * s)},${f(y - 1 * s)}Z" fill="#7a2f45"/><path d="M${f(x - 4 * s)},${f(y + 5 * s)} Q${x},${f(y + 2.5 * s)} ${f(x + 4 * s)},${f(y + 5 * s)} Q${x},${f(y + 8.5 * s)} ${f(x - 4 * s)},${f(y + 5 * s)}Z" fill="#ff8fa3"/>`;
      case 'frown': return line(`M${f(x - 6 * s)},${f(y + 4 * s)} Q${x},${f(y - 3 * s)} ${f(x + 6 * s)},${f(y + 4 * s)}`, s);
      case 'pout': return line(`M${f(x - 3.5 * s)},${f(y + 2.5 * s)} Q${x},${f(y - 0.5 * s)} ${f(x + 3.5 * s)},${f(y + 2.5 * s)}`, s);
      case 'bigO': return `<ellipse cx="${x}" cy="${f(y + 2 * s)}" rx="${f(4.5 * s)}" ry="${f(6 * s)}" fill="#7a2f45"/>`;
      case 'osmall': return `<ellipse cx="${x}" cy="${f(y + 1 * s)}" rx="${f(2.4 * s)}" ry="${f(3 * s)}" fill="#7a2f45"/>`;
      case 'wavy': return line(`M${f(x - 7 * s)},${f(y + 1 * s)} q${f(2.3 * s)},${f(-3 * s)} ${f(4.6 * s)},0 t${f(4.6 * s)},0 t${f(4.6 * s)},0`, s);
      default: return line(`M${f(x - 4.5 * s)},${f(y + 1 * s)} L${f(x + 4.5 * s)},${f(y + 1 * s)}`, s);
    }
  }
  function expression(mood, a) {
    const M = MOODS[mood] || MOODS.neutral;
    const s = a.s || 1, fx = a.fx, fy = a.fy, g = a.g, L = f(fx - g), R = f(fx + g), my = f(fy + (a.mo || 12) * s);
    let o = '';
    if (M.blush) {
      const bc = M.blushColor || '#ff7f9c';
      o += `<ellipse cx="${f(L - 2 * s)}" cy="${f(fy + 8 * s)}" rx="${f(4.6 * s)}" ry="${f(2.6 * s)}" fill="${bc}" opacity="${M.blush}"/>`;
      o += `<ellipse cx="${f(R + 2 * s)}" cy="${f(fy + 8 * s)}" rx="${f(4.6 * s)}" ry="${f(2.6 * s)}" fill="${bc}" opacity="${M.blush}"/>`;
    }
    o += eye(M.eyes, L, fy, s) + eye(M.eyes, R, fy, s);
    if (M.brows) o += brows(M.brows, L, R, fy, s);
    o += mouth(M.mouth, fx, my, s);
    if (M.tear) o += drop(L - 1.5 * s, fy + 5 * s, s, '#7cc4ff');
    if (M.sweat) o += drop(R + 9 * s, fy - 12 * s, s * 0.9, '#9fd6ff');
    if (M.sparks) o += spark(R + 14 * s, fy - 14 * s, s) + spark(L - 13 * s, fy - 11 * s, s * 0.7);
    if (M.zz) o += `<text x="${f(R + 9 * s)}" y="${f(fy - 9 * s)}" font-size="${f(10 * s)}" font-family="'Baloo 2', sans-serif" font-weight="800" fill="#c9cbef">z</text><text x="${f(R + 15 * s)}" y="${f(fy - 17 * s)}" font-size="${f(7 * s)}" font-family="'Baloo 2', sans-serif" font-weight="800" fill="#c9cbef">z</text>`;
    return o;
  }

  /* ---------------- karakterler (120x120) ---------------- */
  const whisk = (y, c = '#7a4a2a') => `<path d="M28 ${y} h14 M28 ${y + 6} l14 -2 M92 ${y} h-14 M92 ${y + 6} l-14 -2" stroke="${c}" stroke-width="1.5" stroke-linecap="round" opacity=".55"/>`;
  const CH = {
    tavsan: { a: { fx: 60, fy: 64, g: 11, mo: 15 }, svg:
      `<ellipse cx="44" cy="32" rx="10" ry="25" transform="rotate(-12 44 32)" fill="#f4f1fa"/><ellipse cx="44" cy="34" rx="5" ry="17" transform="rotate(-12 44 34)" fill="#ffc4d3"/>
       <ellipse cx="76" cy="32" rx="10" ry="25" transform="rotate(12 76 32)" fill="#f4f1fa"/><ellipse cx="76" cy="34" rx="5" ry="17" transform="rotate(12 76 34)" fill="#ffc4d3"/>
       <ellipse cx="60" cy="102" rx="28" ry="17" fill="#e3ddef"/><circle cx="60" cy="68" r="30" fill="#f4f1fa"/>
       <ellipse cx="60" cy="74" rx="3" ry="2.1" fill="#ff8fa3"/>` },
    kurbaga: { a: { fx: 60, fy: 47, g: 18, s: 1.05, mo: 22 }, svg:
      `<ellipse cx="60" cy="100" rx="34" ry="18" fill="#5fb84e"/><ellipse cx="60" cy="103" rx="20" ry="11" fill="#d9f2c4"/>
       <circle cx="42" cy="48" r="14" fill="#7ccf6b"/><circle cx="78" cy="48" r="14" fill="#7ccf6b"/>
       <ellipse cx="60" cy="70" rx="38" ry="25" fill="#7ccf6b"/>
       <circle cx="42" cy="47" r="8.5" fill="#f4fff0"/><circle cx="78" cy="47" r="8.5" fill="#f4fff0"/>` },
    ordek: { a: { fx: 60, fy: 54, g: 11, mo: 18 }, svg:
      `<ellipse cx="60" cy="100" rx="32" ry="19" fill="#ffcb2f"/><ellipse cx="85" cy="97" rx="11" ry="14" fill="#f2b71e"/>
       <circle cx="60" cy="58" r="29" fill="#ffd54d"/><path d="M57 31 q-5 -10 3 -13 q-1 7 4 10z" fill="#ffd54d"/>
       <ellipse cx="60" cy="72" rx="12" ry="5.5" fill="#ff9a3c"/>` },
    kirpi: { a: { fx: 60, fy: 68, g: 11, mo: 19 }, svg:
      `<path d="M18 92 L12 72 L26 66 L18 48 L36 46 L34 28 L52 34 L60 16 L68 34 L86 28 L84 46 L102 48 L94 66 L108 72 L102 92 Z" fill="#8a5a3c" stroke="#74482d" stroke-width="2" stroke-linejoin="round"/>
       <ellipse cx="44" cy="104" rx="9" ry="5" fill="#74482d"/><ellipse cx="76" cy="104" rx="9" ry="5" fill="#74482d"/>
       <ellipse cx="60" cy="78" rx="32" ry="26" fill="#f2d6b3"/><circle cx="60" cy="80" r="3.6" fill="#3b2b2b"/>` },
    kedi: { a: { fx: 60, fy: 60, g: 12, mo: 16 }, svg:
      `<path d="M86 104 Q112 96 104 70" stroke="#e8893a" stroke-width="8" fill="none" stroke-linecap="round"/>
       <ellipse cx="60" cy="102" rx="27" ry="16" fill="#f39a44"/>
       <path d="M33 52 L38 22 L58 40 Z" fill="#f6a04d"/><path d="M87 52 L82 22 L62 40 Z" fill="#f6a04d"/>
       <path d="M39 44 L41 31 L50 40 Z" fill="#ffc4d3"/><path d="M81 44 L79 31 L70 40 Z" fill="#ffc4d3"/>
       <circle cx="60" cy="64" r="30" fill="#f6a04d"/>
       <path d="M54 37 l2 7 M60 35 v8 M66 37 l-2 7" stroke="#e07f2a" stroke-width="3" stroke-linecap="round"/>
       <ellipse cx="60" cy="76" rx="13" ry="9" fill="#fff1e0"/><path d="M57 69.5 h6 l-3 3.5z" fill="#ff8fa3"/>${whisk(72)}` },
    fil: { a: { fx: 60, fy: 54, g: 12, mo: 12 }, svg:
      `<ellipse cx="60" cy="104" rx="30" ry="14" fill="#8ea4c9"/>
       <circle cx="28" cy="60" r="22" fill="#8ea4c9"/><circle cx="28" cy="60" r="14" fill="#f7c3d0"/>
       <circle cx="92" cy="60" r="22" fill="#8ea4c9"/><circle cx="92" cy="60" r="14" fill="#f7c3d0"/>
       <circle cx="60" cy="60" r="30" fill="#9fb4d6"/>
       <path d="M53 71 Q50 96 62 104 Q72 108 73 99 Q64 96 67 71 Z" fill="#9fb4d6"/>
       <path d="M55 84 q6 2 12 0 M56 92 q5 2 11 0" stroke="#8399bf" stroke-width="2" fill="none" stroke-linecap="round"/>` },
    ayi: { a: { fx: 60, fy: 57, g: 13, mo: 21 }, svg:
      `<circle cx="35" cy="38" r="12" fill="#a8744f"/><circle cx="35" cy="38" r="6" fill="#e9c9a6"/>
       <circle cx="85" cy="38" r="12" fill="#a8744f"/><circle cx="85" cy="38" r="6" fill="#e9c9a6"/>
       <ellipse cx="60" cy="104" rx="32" ry="16" fill="#9a6845"/><circle cx="60" cy="64" r="32" fill="#a8744f"/>
       <ellipse cx="60" cy="78" rx="15" ry="11" fill="#e9c9a6"/><ellipse cx="60" cy="72" rx="5" ry="3.5" fill="#3b2b2b"/>` },
    baykus: { a: { fx: 60, fy: 50, g: 14, mo: 20 }, svg:
      `<path d="M34 32 L38 12 L52 28 Z" fill="#7a5aa5"/><path d="M86 32 L82 12 L68 28 Z" fill="#7a5aa5"/>
       <ellipse cx="60" cy="66" rx="36" ry="42" fill="#8b6bb5"/>
       <ellipse cx="26" cy="74" rx="9" ry="20" fill="#7a5aa5"/><ellipse cx="94" cy="74" rx="9" ry="20" fill="#7a5aa5"/>
       <ellipse cx="60" cy="87" rx="22" ry="19" fill="#d8c9ef"/>
       <path d="M50 84 q3 3 6 0 M58 92 q3 3 6 0 M66 84 q3 3 6 0" stroke="#b7a3dc" stroke-width="2" fill="none" stroke-linecap="round"/>
       <circle cx="46" cy="50" r="13" fill="#fff4d6"/><circle cx="74" cy="50" r="13" fill="#fff4d6"/>
       <path d="M55 58 h10 l-5 8 z" fill="#ffb547"/>` },
    sincap: { a: { fx: 54, fy: 58, g: 10, mo: 15 }, svg:
      `<path d="M76 106 C114 102 118 58 96 42 C84 32 68 44 78 56 C90 66 96 88 76 106 Z" fill="#c56f2a"/>
       <ellipse cx="54" cy="102" rx="24" ry="16" fill="#d9823b"/><ellipse cx="54" cy="104" rx="12" ry="10" fill="#f6dcbc"/>
       <path d="M33 46 L36 25 L49 38 Z" fill="#d9823b"/><path d="M75 46 L72 25 L59 38 Z" fill="#d9823b"/>
       <circle cx="54" cy="62" r="26" fill="#d9823b"/><ellipse cx="54" cy="72" rx="12" ry="8" fill="#f6dcbc"/>
       <circle cx="54" cy="68" r="2.6" fill="#3b2b2b"/>` },
    kaplumbaga: { a: { fx: 60, fy: 48, g: 9, mo: 12 }, svg:
      `<ellipse cx="26" cy="102" rx="10" ry="6" fill="#9cc96e"/><ellipse cx="94" cy="102" rx="10" ry="6" fill="#9cc96e"/>
       <ellipse cx="60" cy="92" rx="40" ry="22" fill="#5e9e64"/>
       <path d="M60 76 l10 7 v10 l-10 7 l-10 -7 v-10z M30 88 l20 -3 M90 88 l-20 -3 M32 100 l18 -4 M88 100 l-18 -4" stroke="#3f7a47" stroke-width="2.5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
       <circle cx="60" cy="50" r="24" fill="#b6d98a"/>` },
    fare: { a: { fx: 60, fy: 64, g: 10, mo: 16 }, svg:
      `<path d="M82 106 q24 -2 22 -20" stroke="#a9a9bd" stroke-width="3" fill="none" stroke-linecap="round"/>
       <circle cx="36" cy="42" r="16" fill="#b8b8c8"/><circle cx="36" cy="42" r="9" fill="#ffc4d3"/>
       <circle cx="84" cy="42" r="16" fill="#b8b8c8"/><circle cx="84" cy="42" r="9" fill="#ffc4d3"/>
       <ellipse cx="60" cy="102" rx="24" ry="15" fill="#b8b8c8"/><circle cx="60" cy="68" r="27" fill="#c9c9d6"/>
       <ellipse cx="60" cy="75" rx="3" ry="2.4" fill="#ff8fa3"/>${whisk(74, '#6b6b80')}` },
    kuzu: { a: { fx: 60, fy: 66, g: 9, mo: 14 }, svg:
      `<ellipse cx="60" cy="102" rx="30" ry="16" fill="#fbfbff"/>
       <circle cx="40" cy="48" r="13" fill="#fbfbff"/><circle cx="53" cy="39" r="14" fill="#fbfbff"/><circle cx="67" cy="39" r="14" fill="#fbfbff"/><circle cx="80" cy="48" r="13" fill="#fbfbff"/>
       <circle cx="36" cy="62" r="10" fill="#fbfbff"/><circle cx="84" cy="62" r="10" fill="#fbfbff"/>
       <ellipse cx="31" cy="68" rx="10" ry="5" transform="rotate(20 31 68)" fill="#e9d9c6"/><ellipse cx="89" cy="68" rx="10" ry="5" transform="rotate(-20 89 68)" fill="#e9d9c6"/>
       <ellipse cx="60" cy="70" rx="21" ry="24" fill="#f2e6d8"/>
       <circle cx="50" cy="48" r="9" fill="#fbfbff"/><circle cx="60" cy="45" r="10" fill="#fbfbff"/><circle cx="70" cy="48" r="9" fill="#fbfbff"/>` },
  };

  function character(key, mood = 'neutral', cls = '') {
    const c = CH[key];
    return `<svg class="char ${cls}" viewBox="0 0 120 120" aria-hidden="true">${c.svg}${expression(mood, c.a)}</svg>`;
  }
  function face(mood) {
    return `<svg class="face" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="46" fill="#ffd56b"/><circle cx="60" cy="60" r="46" fill="none" stroke="#e6b13d" stroke-width="3"/>${expression(mood, { fx: 60, fy: 54, g: 15, s: 1.55, mo: 13 })}</svg>`;
  }

  /* ---------------- Pıtı ---------------- */
  const PITI_G = `<g class="wing"><ellipse cx="27" cy="27" rx="15" ry="9" fill="#dbe8ff" fill-opacity=".8"/><ellipse cx="53" cy="27" rx="15" ry="9" fill="#dbe8ff" fill-opacity=".8"/></g>
    <circle class="tail" cx="40" cy="58" r="17" fill="#ffd56b"/><circle cx="40" cy="58" r="10" fill="#fff3c4" fill-opacity=".85"/>
    <circle cx="40" cy="36" r="14.5" fill="#4b3f78"/>
    <path d="M33 23 Q28 12 24 11 M47 23 Q52 12 56 11" stroke="#4b3f78" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="24" cy="11" r="3" fill="#ffd56b"/><circle cx="56" cy="11" r="3" fill="#ffd56b"/>
    <circle cx="34.5" cy="34" r="4" fill="#fff"/><circle cx="45.5" cy="34" r="4" fill="#fff"/>
    <circle cx="35.2" cy="34.8" r="2" fill="#17132e"/><circle cx="46.2" cy="34.8" r="2" fill="#17132e"/>
    <circle cx="30" cy="40" r="2.4" fill="#ff8fa3" fill-opacity=".85"/><circle cx="50" cy="40" r="2.4" fill="#ff8fa3" fill-opacity=".85"/>
    <ellipse class="mouth" cx="40" cy="42.5" rx="3.4" ry="1.8" fill="#ff8fa3"/>`;
  const piti = (cls = '') => `<svg class="${cls}" viewBox="0 0 80 80" aria-hidden="true">${PITI_G}</svg>`;

  /* ---------------- nesneler (40x40) ---------------- */
  const ITEM = {
    elma: `<path d="M20 12 C10 6 2 14 5 25 C8 35 15 37 20 34 C25 37 32 35 35 25 C38 14 30 6 20 12Z" fill="#ff5d5d"/><path d="M20 12 q1 -6 4 -8" stroke="#6b4423" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M22 9 q8 -6 12 0 q-6 4 -12 0z" fill="#5fd38d"/><ellipse cx="12" cy="20" rx="2.6" ry="5" fill="#fff" opacity=".35"/>`,
    cilek: `<path d="M8 14 Q20 8 32 14 Q34 28 20 37 Q6 28 8 14Z" fill="#ff4f6d"/><path d="M10 14 l4 -7 4 4 2 -7 2 7 4 -4 4 7 q-10 4 -20 0z" fill="#4cbf6b"/><g fill="#ffe38a"><ellipse cx="15" cy="20" rx="1" ry="1.5"/><ellipse cx="22" cy="19" rx="1" ry="1.5"/><ellipse cx="27" cy="22" rx="1" ry="1.5"/><ellipse cx="18" cy="26" rx="1" ry="1.5"/><ellipse cx="24" cy="28" rx="1" ry="1.5"/><ellipse cx="13" cy="25" rx="1" ry="1.5"/></g>`,
    ceviz: `<ellipse cx="20" cy="21" rx="15" ry="13" fill="#b9814f"/><path d="M20 8 v26 M11 13 q5 8 0 16 M29 13 q-5 8 0 16" stroke="#8a5a34" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    havuc: `<path d="M10 13 Q21 9 31 14 L19 37 Q17 39 15 36 Z" fill="#ff9a3c"/><path d="M15 19 h6 M17 25 h5 M18 31 h3" stroke="#e07a1e" stroke-width="1.8" stroke-linecap="round"/><path d="M19 12 q-7 -7 -3 -10 q3 4 5 8 q1 -8 7 -9 q1 5 -5 11z" fill="#5fd38d"/>`,
    kurabiye: `<circle cx="20" cy="20" r="15" fill="#e0b179"/><circle cx="20" cy="20" r="15" fill="none" stroke="#c99257" stroke-width="2"/><g fill="#6b4423"><circle cx="14" cy="15" r="2.2"/><circle cx="24" cy="13" r="1.8"/><circle cx="26" cy="23" r="2.2"/><circle cx="16" cy="25" r="2"/><circle cx="21" cy="19" r="1.5"/></g>`,
    findik: `<path d="M20 10 C30 15 31 30 20 35 C9 30 10 15 20 10Z" fill="#c98b4f"/><path d="M9 17 Q20 5 31 17 Q20 13 9 17Z" fill="#8a5a34"/><ellipse cx="16" cy="24" rx="2" ry="4" fill="#fff" opacity=".25"/>`,
  };
  const item = (k, cls = '') => `<svg class="item ${cls}" viewBox="0 0 40 40" aria-hidden="true">${ITEM[k]}</svg>`;

  /* ---------------- harita simgeleri (40x40) ---------------- */
  const ICON = {
    emotion: `<path d="M20 34 C6 24 4 14 11 10 C15 8 19 10 20 14 C21 10 25 8 29 10 C36 14 34 24 20 34Z" fill="#ff8fa3"/>`,
    breath: `<ellipse cx="20" cy="16" rx="10" ry="12" fill="#ff8fa3"/><path d="M20 28 l-2 3 h4z" fill="#d9607a"/><path d="M20 31 q-3 4 0 7" stroke="#c9cbef" stroke-width="1.5" fill="none"/>`,
    memory: `<path d="M6 22 Q8 8 20 7 Q32 8 34 22 Q20 26 6 22Z" fill="#5aa9ff"/><circle cx="14" cy="16" r="2.4" fill="#fff" opacity=".8"/><circle cx="24" cy="13" r="2" fill="#fff" opacity=".8"/><path d="M15 23 h10 v9 q-5 3 -10 0z" fill="#efe6d2"/>`,
    share: ITEM.cilek,
    color: `<path d="M20 5 C30 5 36 12 36 19 C36 25 31 26 27 25 C23 24 22 28 23 31 C24 35 21 36 18 35 C9 33 4 26 4 19 C4 11 11 5 20 5Z" fill="#f4efe6"/><circle cx="12" cy="18" r="3" fill="#ff5d5d"/><circle cx="16" cy="11" r="3" fill="#ffd93d"/><circle cx="24" cy="10" r="3" fill="#5fd38d"/><circle cx="30" cy="16" r="3" fill="#4fa3ff"/>`,
  };
  const icon = (k, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 40 40" aria-hidden="true">${ICON[k]}</svg>`;

  /* ---------------- boyama resimleri (300x300) ---------------- */
  const BG = '<rect x="4" y="4" width="292" height="292" rx="24"/>';
  const groundPath = (y) => `<path d="M4 ${y} Q150 ${y - 22} 296 ${y} V272 Q296 296 272 296 H28 Q4 296 4 272Z"/>`;
  const eyesDet = (x1, x2, y, r = 7) => `<circle cx="${x1}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x1 - 2}" cy="${y - 2.5}" r="2.4" fill="#fff"/><circle cx="${x2 - 2}" cy="${y - 2.5}" r="2.4" fill="#fff"/>`;
  const arc = (cx, cy, ro, ri) => `<path d="M${cx - ro} ${cy} A${ro} ${ro} 0 0 1 ${cx + ro} ${cy} L${cx + ri} ${cy} A${ri} ${ri} 0 0 0 ${cx - ri} ${cy}Z"/>`;
  const cloud = (x, y) => `<path d="M${x - 50} ${y + 20} Q${x - 64} ${y - 4} ${x - 36} ${y - 10} Q${x - 30} ${y - 38} ${x} ${y - 30} Q${x + 28} ${y - 46} ${x + 40} ${y - 15} Q${x + 66} ${y - 12} ${x + 56} ${y + 20}Z"/>`;
  const petals = [0, 1, 2, 3, 4, 5].map((k) => { const a = k * Math.PI / 3 - Math.PI / 2; return `<circle cx="${f(150 + 34 * Math.cos(a))}" cy="${f(92 + 34 * Math.sin(a))}" r="24"/>`; });

  const PICS = [
    { // Pıtı
      regions: [BG, '<ellipse cx="108" cy="102" rx="46" ry="28"/>', '<ellipse cx="192" cy="102" rx="46" ry="28"/>',
        '<circle cx="150" cy="198" r="62"/>', '<circle cx="150" cy="198" r="34"/>', '<circle cx="150" cy="122" r="44"/>',
        '<circle cx="92" cy="46" r="13"/>', '<circle cx="208" cy="46" r="13"/>'],
      details: `<path d="M130 84 Q112 52 98 50 M170 84 Q188 52 202 50" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>${eyesDet(134, 166, 118, 8)}<path d="M138 140 Q150 150 162 140" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>` },
    { // Mantar ev
      regions: [BG, groundPath(232), '<circle cx="255" cy="45" r="22"/>', '<path d="M105 150 H195 V250 Q150 262 105 250 Z"/>',
        '<path d="M40 160 Q50 50 150 45 Q250 50 260 160 Q150 185 40 160Z"/>', '<circle cx="100" cy="112" r="16"/>', '<circle cx="160" cy="80" r="14"/>',
        '<circle cx="212" cy="125" r="15"/>', '<path d="M136 254 V208 Q150 186 164 208 V256 Q150 259 136 254Z"/>', '<circle cx="122" cy="188" r="11"/>', '<circle cx="180" cy="188" r="11"/>'],
      details: `<circle cx="158" cy="232" r="3" fill="${INK}"/>` },
    { // Ayı Boncuk
      regions: [BG, groundPath(258), '<ellipse cx="150" cy="232" rx="80" ry="58"/>', '<ellipse cx="150" cy="242" rx="44" ry="36"/>',
        '<circle cx="94" cy="72" r="26"/>', '<circle cx="206" cy="72" r="26"/>', '<circle cx="94" cy="72" r="13"/>', '<circle cx="206" cy="72" r="13"/>',
        '<circle cx="150" cy="122" r="64"/>', '<ellipse cx="150" cy="146" rx="30" ry="22"/>',
        '<path d="M94 172 Q150 198 206 172 L210 192 Q150 220 90 192Z"/>', '<path d="M172 196 L186 244 L164 248 L156 202Z"/>'],
      details: `${eyesDet(126, 174, 112)}<ellipse cx="150" cy="137" rx="9" ry="6" fill="${INK}"/><path d="M140 153 Q150 161 160 153" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>` },
    { // Kelebek
      regions: [BG, '<path d="M148 140 C110 40 30 50 45 110 C55 150 110 155 148 150Z"/>', '<path d="M152 140 C190 40 270 50 255 110 C245 150 190 155 152 150Z"/>',
        '<path d="M148 156 C100 160 60 200 85 235 C110 260 140 215 148 170Z"/>', '<path d="M152 156 C200 160 240 200 215 235 C190 260 160 215 152 170Z"/>',
        '<circle cx="96" cy="100" r="16"/>', '<circle cx="204" cy="100" r="16"/>', '<circle cx="106" cy="206" r="12"/>', '<circle cx="194" cy="206" r="12"/>',
        '<ellipse cx="150" cy="165" rx="11" ry="56"/>', '<circle cx="150" cy="100" r="15"/>'],
      details: `<path d="M144 88 Q130 58 116 52 M156 88 Q170 58 184 52" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="116" cy="52" r="5" fill="${INK}"/><circle cx="184" cy="52" r="5" fill="${INK}"/><circle cx="145" cy="98" r="3" fill="${INK}"/><circle cx="155" cy="98" r="3" fill="${INK}"/>` },
    { // Çiçek
      regions: [BG, '<path d="M4 252 H296 V272 Q296 296 272 296 H28 Q4 296 4 272Z"/>', '<rect x="145" y="112" width="10" height="80" rx="5"/>',
        '<path d="M150 170 Q115 145 98 165 Q125 186 150 170Z"/>', '<path d="M150 152 Q185 127 202 147 Q175 168 150 152Z"/>',
        '<path d="M102 202 H198 L186 268 Q150 276 114 268Z"/>', '<rect x="90" y="188" width="120" height="22" rx="8"/>', ...petals, '<circle cx="150" cy="92" r="20"/>'],
      details: `<circle cx="143" cy="89" r="3" fill="${INK}"/><circle cx="157" cy="89" r="3" fill="${INK}"/><path d="M143 98 Q150 104 157 98" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>` },
    { // Baykuş
      regions: [BG, '<circle cx="242" cy="58" r="30"/>', '<path d="M8 232 Q150 210 292 240 L292 258 Q150 230 8 252Z"/>',
        '<path d="M102 92 L94 48 L130 78Z"/>', '<path d="M198 92 L206 48 L170 78Z"/>', '<ellipse cx="150" cy="150" rx="62" ry="80"/>',
        '<ellipse cx="92" cy="165" rx="18" ry="45"/>', '<ellipse cx="208" cy="165" rx="18" ry="45"/>', '<ellipse cx="150" cy="182" rx="38" ry="40"/>',
        '<circle cx="124" cy="120" r="24"/>', '<circle cx="176" cy="120" r="24"/>', '<path d="M140 140 H160 L150 158Z"/>',
        '<ellipse cx="130" cy="232" rx="13" ry="7"/>', '<ellipse cx="170" cy="232" rx="13" ry="7"/>'],
      details: `${eyesDet(124, 176, 120, 9)}<path d="M132 178 q6 6 12 0 M156 178 q6 6 12 0 M144 196 q6 6 12 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="${INK}"><circle cx="40" cy="40" r="2.5"/><circle cx="70" cy="70" r="2"/><circle cx="196" cy="30" r="2"/></g>` },
    { // Balık
      regions: [BG, '<path d="M4 250 Q80 235 150 250 T296 245 V272 Q296 296 272 296 H28 Q4 296 4 272Z"/>', '<path d="M48 252 Q34 210 54 180 Q70 150 54 118 Q76 150 66 186 Q56 215 70 252Z"/>',
        '<path d="M118 88 Q150 44 186 94Z"/>', '<path d="M128 194 Q146 232 172 194Z"/>', '<path d="M212 140 L270 94 Q258 140 270 186 Z"/>',
        '<ellipse cx="145" cy="140" rx="85" ry="58"/>', '<path d="M150 83 Q135 140 150 197 Q162 198 172 194 Q158 140 172 86 Q162 83 150 83Z"/>',
        '<path d="M192 92 Q182 140 192 189 Q200 187 207 183 Q197 140 207 98 Q200 94 192 92Z"/>', '<circle cx="96" cy="124" r="13"/>',
        '<circle cx="58" cy="72" r="10"/>', '<circle cx="80" cy="42" r="7"/>', '<circle cx="46" cy="38" r="5"/>'],
      details: `<circle cx="99" cy="124" r="5" fill="${INK}"/><path d="M68 152 Q76 158 84 152" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>` },
    { // Gökkuşağı
      regions: [BG, '<circle cx="246" cy="56" r="26"/>', arc(150, 228, 136, 116), arc(150, 228, 116, 96), arc(150, 228, 96, 76), arc(150, 228, 76, 56), arc(150, 228, 56, 36),
        cloud(62, 226), cloud(238, 226)],
      details: `<path d="M246 18 v-8 M246 102 v-8 M208 56 h-8 M292 56 h-6 M219 29 l-6 -6 M273 29 l6 -6 M219 83 l-6 6 M273 83 l5 5" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` },
    { // Elma ağacı
      regions: [BG, '<circle cx="252" cy="52" r="24"/>', groundPath(242), '<path d="M134 252 Q140 200 138 160 H162 Q160 200 166 252Z"/>',
        '<path d="M150 40 Q200 35 215 75 Q255 85 245 125 Q255 165 210 175 Q190 195 150 182 Q110 195 90 175 Q45 165 55 125 Q45 85 85 75 Q100 35 150 40Z"/>',
        '<circle cx="108" cy="110" r="14"/>', '<circle cx="176" cy="88" r="14"/>', '<circle cx="198" cy="142" r="14"/>', '<circle cx="128" cy="156" r="14"/>', '<circle cx="152" cy="118" r="14"/>'],
      details: `<path d="M108 96 v-5 M176 74 v-5 M198 128 v-5 M128 142 v-5 M152 104 v-5" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` },
    { // Tavşan
      regions: [BG, groundPath(260), '<ellipse cx="120" cy="72" rx="20" ry="52" transform="rotate(-10 120 72)"/>', '<ellipse cx="180" cy="72" rx="20" ry="52" transform="rotate(10 180 72)"/>',
        '<ellipse cx="120" cy="76" rx="9" ry="36" transform="rotate(-10 120 76)"/>', '<ellipse cx="180" cy="76" rx="9" ry="36" transform="rotate(10 180 76)"/>',
        '<ellipse cx="150" cy="226" rx="62" ry="50"/>', '<ellipse cx="150" cy="236" rx="32" ry="30"/>',
        '<ellipse cx="115" cy="274" rx="22" ry="10"/>', '<ellipse cx="185" cy="274" rx="22" ry="10"/>', '<circle cx="150" cy="142" r="52"/>',
        '<path d="M206 192 Q216 182 228 190 L190 262 Q184 266 182 258Z"/>', '<path d="M213 188 Q205 162 218 156 Q222 170 220 183 Q230 162 244 166 Q236 181 224 192Z"/>'],
      details: `${eyesDet(132, 168, 136)}<ellipse cx="150" cy="154" rx="6" ry="4.5" fill="${INK}"/><path d="M140 164 Q150 172 160 164" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M104 150 h22 M174 150 h22" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>` },
  ];

  function picture(i, fills, cls = '') {
    const p = PICS[i];
    const regs = p.regions.map((r, k) => r.replace(/^<(\w+)/, `<$1 class="rg" data-i="${k}" fill="${(fills && fills[k]) || '#ffffff'}"`)).join('');
    return `<svg class="pic ${cls}" viewBox="0 0 300 300" role="img" aria-label="Boyama resmi">${regs}<g class="det" pointer-events="none">${p.details}</g></svg>`;
  }

  root.ART = { character, face, piti, item, icon, picture, PICS, MOODS, CHARS: Object.keys(CH) };
})(typeof window !== 'undefined' ? window : globalThis);
