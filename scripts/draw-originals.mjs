// Generates the symbols drawn for this site from exact geometry.
import { writeFile } from 'node:fs/promises';

const n = (x) => +x.toFixed(2);
const polar = (r, deg) => [n(r * Math.cos((deg * Math.PI) / 180)), n(r * Math.sin((deg * Math.PI) / 180))];
const save = (slug, viewBox, body) =>
  writeFile(
    new URL(`../public/svg/${slug}.svg`, import.meta.url),
    `<svg id="symbol" xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="none" stroke="currentColor">\n${body}\n</svg>\n`,
  );

// Metatron's Cube: 13 equal circles, every pair of centres joined.
const centres = [[0, 0]];
for (const r of [80, 160]) for (let i = 0; i < 6; i++) centres.push(polar(r, 60 * i - 90));
let lines = '';
centres.forEach(([x1, y1], i) => centres.slice(i + 1).forEach(([x2, y2]) => (lines += `M${x1} ${y1}L${x2} ${y2}`)));
await save(
  'metatrons-cube',
  '-204 -204 408 408',
  `<g stroke-width="2">${centres.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="40"/>`).join('')}</g>\n<path stroke-width="1" d="${lines}"/>`,
);

// Dharma wheel: hub, rim and eight spokes.
let spokes = '';
let knobs = '';
for (let i = 0; i < 8; i++) {
  const a = polar(32, 45 * i);
  const b = polar(134, 45 * i);
  const k = polar(172, 45 * i);
  spokes += `M${a.join(' ')}L${b.join(' ')}`;
  knobs += `<circle cx="${k[0]}" cy="${k[1]}" r="11"/>`;
}
await save(
  'dharma-wheel',
  '-190 -190 380 380',
  `<circle r="148" stroke-width="26"/>\n<path stroke-width="12" d="${spokes}"/>\n<circle r="26" stroke-width="12"/>\n<g fill="currentColor" stroke="none"><circle r="8"/>${knobs}</g>`,
);

// Magic square of Saturn: order three, every line sums to fifteen.
const square = [[4, 9, 2], [3, 5, 7], [8, 1, 6]];
const digits = square
  .flatMap((row, y) => row.map((d, x) => `<text x="${x * 100 + 50}" y="${y * 100 + 74}">${d}</text>`))
  .join('');
await save(
  'square-of-saturn',
  '-12 -12 324 324',
  `<path stroke-width="5" d="M0 0H300V300H0ZM100 0V300M200 0V300M0 100H300M0 200H300"/>\n<g fill="currentColor" stroke="none" font-family="Georgia, serif" font-size="70" text-anchor="middle">${digits}</g>`,
);

// Taijitu: yin stays dark and yang stays light in both themes.
await save(
  'taijitu',
  '0 0 240 240',
  `<g stroke="none"><circle cx="120" cy="120" r="113" fill="var(--yang, #fff)"/>
<path fill="var(--yin, #000)" d="M120 7a56.5 56.5 0 0 1 0 113a56.5 56.5 0 0 0 0 113a113 113 0 0 0 0-226"/>
<circle cx="120" cy="63.5" r="17" fill="var(--yin, #000)"/><circle cx="120" cy="176.5" r="17" fill="var(--yang, #fff)"/></g>
<circle cx="120" cy="120" r="113" stroke-width="3"/>`,
);

// Elder Futhark, as strokes in a box 100 wide and 160 high.
const runes = {
  fehu: 'M30 0V160M30 60L80 10M30 105L80 55',
  uruz: 'M20 160V0L80 50V160',
  thurisaz: 'M30 0V160M30 40L75 80L30 120',
  ansuz: 'M30 160V0L80 45M30 45L80 90',
  raido: 'M25 160V0L75 40L25 80L75 160',
  kaunan: 'M75 30L25 80L75 130',
  gebo: 'M5 30L95 130M95 30L5 130',
  wunjo: 'M30 160V0L75 40L30 80',
  hagalaz: 'M20 0V160M80 0V160M20 60L80 100',
  naudiz: 'M50 0V160M22 60L78 100',
  isaz: 'M50 0V160',
  jera: 'M40 15L10 50L40 85M60 75L90 110L60 145',
  eihwaz: 'M85 35L50 0V160L15 125',
  perthro: 'M85 0L55 35L25 0V160L55 125L85 160',
  sowilo: 'M75 0L28 50L75 100L28 150',
  tiwaz: 'M50 0V160M10 45L50 0L90 45',
  berkanan: 'M25 0L75 40L25 80L75 120L25 160Z',
  ehwaz: 'M20 160V0L50 40L80 0V160',
  mannaz: 'M20 160V0L80 60M80 160V0L20 60',
  laguz: 'M30 160V0L75 45',
  ingwaz: 'M50 30L95 80L50 130L5 80Z',
  dagaz: 'M15 20V140L85 20V140Z',
  othala: 'M10 160L90 55L50 5L10 55L90 160',
};
for (const [slug, d] of Object.entries(runes)) await save(slug, '-14 -14 128 188', `<path stroke-width="12" d="${d}"/>`);

// Planets
await save('sun', '0 0 100 100', '<circle cx="50" cy="50" r="42" stroke-width="7"/>\n<circle cx="50" cy="50" r="7" fill="currentColor" stroke="none"/>');
await save('moon', '0 0 100 100', '<path fill="currentColor" stroke="none" d="M34 6A46 46 0 1 1 34 94A52 52 0 0 0 34 6Z"/>');
await save('venus', '0 0 100 140', '<path stroke-width="8" d="M50 74V136M26 106H74"/>\n<circle cx="50" cy="40" r="34" stroke-width="8"/>');
await save('mars', '0 0 110 110', '<circle cx="42" cy="68" r="34" stroke-width="8"/>\n<path stroke-width="8" d="M66 44L101 9M74 8H102V36"/>');

// Four elements
const up = 'M60 8L112 98H8Z';
const down = 'M60 98L112 8H8Z';
await save('element-fire', '-4 -8 128 122', `<path stroke-width="7" d="${up}"/>`);
await save('element-air', '-4 -8 128 122', `<path stroke-width="7" d="${up}M14 58H106"/>`);
await save('element-water', '-4 -8 128 122', `<path stroke-width="7" d="${down}"/>`);
await save('element-earth', '-4 -8 128 122', `<path stroke-width="7" d="${down}M14 48H106"/>`);

// Stars
const star = (points, step, r, turn = -90) =>
  Array.from({ length: points }, (_, i) => polar(r, turn + (i * step * 360) / points).join(' ')).join('L');
await save('star-of-david', '-110 -110 220 220', `<path stroke-width="11" d="M${star(3, 1, 94)}ZM${star(3, 1, 94, 90)}Z"/>`);
await save('pentagram', '-110 -106 220 206', `<path stroke-width="7" d="M${star(5, 2, 92)}Z"/>`);
await save(
  'star-and-crescent',
  '0 0 200 170',
  `<path fill="currentColor" stroke="none" d="M116 20A74 74 0 1 0 116 150A60 60 0 1 1 116 20Z"/>\n<path fill="currentColor" stroke="none" transform="translate(142 85)" d="M${star(5, 2, 34)}Z"/>`,
);

// Crosses and other line signs
await save('latin-cross', '0 0 120 180', '<path stroke-width="20" d="M60 6V174M8 58H112"/>');
await save('celtic-cross', '0 0 140 220', '<circle cx="70" cy="72" r="42" stroke-width="11"/>\n<path stroke-width="20" d="M70 6V214M6 72H134"/>');
await save('chi-rho', '0 0 140 180', '<path stroke-width="12" d="M70 176V10H84A28 28 0 0 1 84 66H70M14 52L126 156M126 52L14 156"/>');
await save('ichthys', '0 0 220 100', '<path stroke-width="8" d="M212 14C170 74 130 92 90 92C52 92 24 72 8 50C24 28 52 8 90 8C130 8 170 26 212 86"/>');
await save('swastika', '-10 -10 120 120', '<path stroke-width="15" d="M100 0H50V100H0M0 0V50H100V100"/>');
await save(
  'torii',
  '0 0 220 190',
  '<g fill="currentColor" stroke="none"><path d="M4 10Q110 34 216 10L211 36Q110 54 9 36Z"/><path d="M26 72H194V88H26ZM102 46H118V74H102Z"/><path d="M52 44H70L64 186H44ZM150 44H168L176 186H156Z"/></g>',
);
await save(
  'djed',
  '0 0 120 220',
  '<g fill="currentColor" stroke="none"><path d="M44 96H76Q76 180 98 214H22Q44 180 44 96Z"/><path d="M46 6H74V96H46Z"/><path d="M14 18H106V32H14ZM14 40H106V54H14ZM14 62H106V76H14ZM14 84H106V98H14Z"/></g>',
);

// Geomantic figures: four rows, 1 = one point, 0 = two points.
const geomancy = {
  via: '1111', 'cauda-draconis': '1110', puer: '1101', 'fortuna-minor': '1100', puella: '1011', amissio: '1010',
  carcer: '1001', laetitia: '1000', 'caput-draconis': '0111', conjunctio: '0110', acquisitio: '0101', rubeus: '0100',
  'fortuna-major': '0011', albus: '0010', tristitia: '0001', populus: '0000',
};
for (const [name, rows] of Object.entries(geomancy)) {
  const dots = [...rows].flatMap((r, y) => (r === '1' ? [50] : [24, 76]).map((x) => `<circle cx="${x}" cy="${y * 40 + 20}" r="12"/>`));
  await save(`geomancy-${name}`, '0 0 100 160', `<g fill="currentColor" stroke="none">${dots.join('')}</g>`);
}

// Trigrams, from the bottom line up: 1 = whole, 0 = broken.
const trigrams = { qian: '111', dui: '110', li: '101', zhen: '100', xun: '011', kan: '010', gen: '001', kun: '000' };
for (const [name, rows] of Object.entries(trigrams)) {
  const d = [...rows].map((r, i) => (r === '1' ? `M0 ${90 - i * 38}H120` : `M0 ${90 - i * 38}H52M68 ${90 - i * 38}H120`)).join('');
  await save(`trigram-${name}`, '-4 0 128 104', `<path stroke-width="18" d="${d}"/>`);
}

// Alchemy
await save('sulfur', '0 0 120 170', '<path stroke-width="8" d="M60 12L108 92H12ZM60 92V164M30 128H90"/>');
await save('salt', '0 0 120 120', '<circle cx="60" cy="60" r="48" stroke-width="8"/>\n<path stroke-width="8" d="M12 60H108"/>');
await save(
  'philosophers-stone',
  '-106 -106 212 212',
  `<g stroke-width="5"><circle r="100"/><path d="M${star(3, 1, 100)}Z"/><path d="M-40.2 50V-30.4H40.2V50Z"/><circle cy="9.8" r="40.2"/></g>`,
);

// Overlapping circles
const ring = (points, r) => points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
const seed = [[0, 0], ...Array.from({ length: 6 }, (_, i) => polar(50, 60 * i - 90))];
const outer = Array.from({ length: 6 }, (_, i) => [polar(100, 60 * i - 90), polar(50 * Math.sqrt(3), 60 * i - 60)]).flat();
await save('seed-of-life', '-104 -104 208 208', `<g stroke-width="3">${ring(seed, 50)}</g>`);
await save('flower-of-life', '-166 -166 332 332', `<g stroke-width="3">${ring([...seed, ...outer], 50)}<circle r="153"/><circle r="162"/></g>`);
await save('vesica-piscis', '-94 -64 188 128', `<g stroke-width="4">${ring([[-30, 0], [30, 0]], 60)}</g>`);

// The other planetary squares, as printed in Agrippa (misprints corrected so that every line adds up).
const kamea = {
  jupiter: '4 14 15 1/9 7 6 12/5 11 10 8/16 2 3 13',
  mars: '11 24 7 20 3/4 12 25 8 16/17 5 13 21 9/10 18 1 14 22/23 6 19 2 15',
  sun: '6 32 3 34 35 1/7 11 27 28 8 30/19 14 16 15 23 24/18 20 22 21 17 13/25 29 10 9 26 12/36 5 33 4 2 31',
  venus: '22 47 16 41 10 35 4/5 23 48 17 42 11 29/30 6 24 49 18 36 12/13 31 7 25 43 19 37/38 14 32 1 26 44 20/21 39 8 33 2 27 45/46 15 40 9 34 3 28',
  mercury: '8 58 59 5 4 62 63 1/49 15 14 52 53 11 10 56/41 23 22 44 45 19 18 48/32 34 35 29 28 38 39 25/40 26 27 37 36 30 31 33/17 47 46 20 21 43 42 24/9 55 54 12 13 51 50 16/64 2 3 61 60 6 7 57',
  moon: '37 78 29 70 21 62 13 54 5/6 38 79 30 71 22 63 14 46/47 7 39 80 31 72 23 55 15/16 48 8 40 81 32 64 24 56/57 17 49 9 41 73 33 65 25/26 58 18 50 1 42 74 34 66/67 27 59 10 51 2 43 75 35/36 68 19 60 11 52 3 44 76/77 28 69 20 61 12 53 4 45',
};
const squares = {};
for (const [planet, text] of Object.entries(kamea)) {
  const rows = text.split('/').map((r) => r.split(' ').map(Number));
  const k = rows.length;
  const sum = (k * (k * k + 1)) / 2;
  const lines = [
    ...rows,
    ...rows.map((_, x) => rows.map((r) => r[x])),
    rows.map((r, i) => r[i]),
    rows.map((r, i) => r[k - 1 - i]),
  ];
  if (new Set(rows.flat()).size !== k * k || lines.some((l) => l.reduce((a, b) => a + b) !== sum)) throw new Error(`square of ${planet} is wrong`);
  squares[planet] = rows;
  const side = k * 100;
  let grid = `M0 0H${side}V${side}H0Z`;
  for (let i = 1; i < k; i++) grid += `M${i * 100} 0V${side}M0 ${i * 100}H${side}`;
  const cells = rows.flatMap((r, y) => r.map((d, x) => `<text x="${x * 100 + 50}" y="${y * 100 + 68}">${d}</text>`)).join('');
  await save(
    `square-of-${planet}`,
    `-12 -12 ${side + 24} ${side + 24}`,
    `<path stroke-width="${k + 2}" d="${grid}"/>\n<g fill="currentColor" stroke="none" font-family="Georgia, serif" font-size="54" text-anchor="middle">${cells}</g>`,
  );
}

// Names traced on a square. Letter values above the largest number lose a zero.
const traced = {
  'intelligence-of-mercury': ['mercury', [9, 10, 200, 10, 1, 30]],
  'spirit-of-mercury': ['mercury', [400, 80, 400, 200, 400, 200, 400]],
  'spirit-of-moon': ['moon', [8, 300, 40, 6, 4, 1, 10]],
};
for (const [slug, [planet, values]] of Object.entries(traced)) {
  const rows = squares[planet];
  const points = values.map((v) => {
    while (v > rows.length ** 2) v /= 10;
    const y = rows.findIndex((r) => r.includes(v));
    return [rows[y].indexOf(v) * 100, y * 100];
  });
  const [xs, ys] = [0, 1].map((i) => points.map((p) => p[i]));
  const [x0, y0] = [Math.min(...xs) - 60, Math.min(...ys) - 60];
  const box = [x0, y0, Math.max(...xs) + 60 - x0, Math.max(...ys) + 60 - y0];
  const unit = Math.hypot(points[1][0] - points[0][0], points[1][1] - points[0][1]);
  const start = points[0].map((v, i) => n(v + ((points[1][i] - v) * 20) / unit));
  const [p, e] = points.slice(-2);
  const len = Math.hypot(e[0] - p[0], e[1] - p[1]);
  const bar = [(-(e[1] - p[1]) / len) * 28, ((e[0] - p[0]) / len) * 28];
  await save(
    slug,
    box.join(' '),
    `<g stroke-width="10" stroke-linejoin="round" stroke-linecap="round"><circle cx="${points[0][0]}" cy="${points[0][1]}" r="20"/><path d="M${start.join(' ')}L${points.slice(1).map((q) => q.join(' ')).join('L')}M${n(e[0] - bar[0])} ${n(e[1] - bar[1])}L${n(e[0] + bar[0])} ${n(e[1] + bar[1])}"/></g>`,
  );
}

// I Ching hexagrams in the usual order, from the bottom line up.
const hexagrams = '111111 000000 100010 010001 111010 010111 010000 000010 111011 110111 111000 000111 101111 111101 001000 000100 100110 011001 110000 000011 100101 101001 000001 100000 100111 111001 100001 011110 010010 101101 001110 011100 001111 111100 000101 101000 101011 110101 001010 010100 110001 100011 111110 011111 000110 011000 010110 011010 101110 011101 100100 001001 001011 110100 101100 001101 011011 110110 010011 110010 110011 001100 101010 010101'.split(' ');
for (const [i, rows] of hexagrams.entries()) {
  const d = [...rows].map((r, j) => (r === '1' ? `M0 ${115 - j * 21}H120` : `M0 ${115 - j * 21}H52M68 ${115 - j * 21}H120`)).join('');
  await save(`hexagram-${String(i + 1).padStart(2, '0')}`, '-4 0 128 125', `<path stroke-width="12" d="${d}"/>`);
}

// Ogham: four groups of five letters on an upright stem, read from the bottom.
const ogham = 'beith luis fearn sail nion uath dair tinne coll ceirt muin gort ngeadal straif ruis ailm onn ur eadhadh iodhadh'.split(' ');
for (const [i, name] of ogham.entries()) {
  const group = Math.floor(i / 5);
  const count = (i % 5) + 1;
  let d = 'M50 0V160';
  for (let s = 0; s < count; s++) {
    const y = 80 + (s - (count - 1) / 2) * 24;
    d += [`M50 ${y}H95`, `M50 ${y}H5`, `M15 ${y - 14}L85 ${y + 14}`, `M20 ${y}H80`][group];
  }
  await save(`ogham-${name}`, '0 -4 100 168', `<path stroke-width="8" d="${d}"/>`);
}

// Lunar nodes: one shape and its mirror image.
for (const [slug, turn] of [['north-node', ''], ['south-node', ' transform="rotate(180 60 60)"']])
  await save(slug, '0 0 120 120', `<g stroke-width="8"${turn}><path d="M33 88C8 62 16 14 60 14S112 62 87 88"/><circle cx="24" cy="97" r="12"/><circle cx="96" cy="97" r="12"/></g>`);

await save('tau-cross', '0 0 120 140', '<path fill="currentColor" stroke="none" d="M8 8H112L104 44C96 36 84 32 70 32C70 70 74 104 86 132H34C46 104 50 70 50 32C36 32 24 36 16 44Z"/>');
await save('nazar', '-100 -100 200 200', '<circle r="92" stroke-width="10"/>\n<circle r="56" stroke-width="8"/>\n<circle r="36" stroke-width="5"/>\n<circle r="18" fill="currentColor" stroke="none"/>');

// Seal of Solomon: two triangles woven over and under inside a ring.
const upper = [0, 1, 2].map((i) => polar(88, 120 * i - 90));
const lower = [0, 1, 2].map((i) => polar(88, 120 * i + 90));
const lerp = (a, b, t) => a.map((v, i) => n(v + (b[i] - v) * t));
// Each side is crossed at one third and two thirds; it dips under at the first crossing.
const side = (a, b) => `M${a.join(' ')}L${lerp(a, b, 1 / 3 - 0.05).join(' ')}M${lerp(a, b, 1 / 3 + 0.05).join(' ')}L${b.join(' ')}`;
const woven = [upper, lower].map((t) => t.map((p, i) => side(p, t[(i + 1) % 3])).join('')).join('');
await save('seal-of-solomon', '-106 -106 212 212', `<circle r="100" stroke-width="6"/>\n<path stroke-width="8" stroke-linecap="round" d="${woven}"/>`);

await save('heptagram', '-105 -105 210 210', `<path stroke-width="6" stroke-linejoin="round" d="M${star(7, 3, 98)}Z"/>`);

// Borromean rings: each ring passes over the next one, with gaps where it goes under.
const rings = [0, 1, 2].map((i) => polar(38, 120 * i - 90));
let arcs = '';
const [R, D] = [62, 38 * Math.sqrt(3)];
for (let i = 0; i < 3; i++) {
  const [c, other] = [rings[i], rings[(i + 1) % 3]];
  const toward = (Math.atan2(other[1] - c[1], other[0] - c[0]) * 180) / Math.PI;
  const half = (Math.acos(D / 2 / R) * 180) / Math.PI;
  const at = (deg) => polar(R, deg).map((v, j) => n(v + c[j])).join(' ');
  const [a, b] = [toward - half, toward + half];
  const g = 9;
  arcs += `M${at(a + g)}A${R} ${R} 0 0 1 ${at(b - g)}M${at(b + g)}A${R} ${R} 0 1 1 ${at(a - g)}`;
}
await save('borromean-rings', '-108 -112 216 200', `<path stroke-width="9" d="${arcs}"/>`);

// Eye of Providence: eye in a triangle, with rays around it.
let rays = '';
for (let i = 0; i < 24; i++) {
  const a = 15 * i - 90;
  // Distance from the centre to the triangle's edge in this direction.
  const edge = 45 / Math.cos((((((a - 90) % 120) + 180) % 120) - 60) * (Math.PI / 180));
  rays += `M${polar(edge + 14, a).join(' ')}L${polar(i % 2 ? 118 : 134, a).join(' ')}`;
}
await save(
  'eye-of-providence',
  '-138 -138 276 276',
  `<path stroke-width="6" stroke-linejoin="round" d="M${star(3, 1, 90)}Z"/>\n<path stroke-width="4" stroke-linecap="round" d="${rays}"/>\n<path stroke-width="5" stroke-linejoin="round" d="M-36 12Q0 -22 36 12Q0 42 -36 12ZM-34 -2Q0 -34 34 -2"/>\n<circle cy="11" r="13" stroke-width="4"/><circle cy="11" r="5" fill="currentColor" stroke="none"/>`,
);
await save(
  'globus-cruciger',
  '-66 -128 132 196',
  '<g stroke-width="7"><circle r="58"/><path d="M-57 -8Q0 14 57 -8M0 3V-58"/></g>\n<path fill="currentColor" stroke="none" d="M-7 -58V-84H-27V-98H-7V-122H7V-98H27V-84H7V-58Z"/>',
);

// Crosses and wheels
const around = (count, make) => Array.from({ length: count }, (_, i) => make((360 / count) * i)).join('');
const solid = (d) => `<path fill="currentColor" stroke="none" d="${d}"/>`;
const bars = (...rects) => rects.map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h${-w}Z`).join('');
await save('maltese-cross', '-108 -108 216 216', `<g fill="currentColor" stroke="none">${around(4, (a) => `<path transform="rotate(${a})" d="M0 -4L-42 -100L0 -76L42 -100Z"/>`)}</g>`);
await save('patriarchal-cross', '-64 -104 128 208', solid(bars([-8, -100, 16, 200], [-32, -72, 64, 16], [-56, -36, 112, 16])));
await save('orthodox-cross', '-64 -104 128 208', solid(`${bars([-8, -100, 16, 200], [-28, -78, 56, 15], [-56, -46, 112, 16])}M-36 26L36 52V68L-36 42Z`));
await save('sun-cross', '-104 -104 208 208', '<g stroke-width="14"><circle r="90"/><path d="M-90 0H90M0 -90V90"/></g>');
await save('kolovrat', '-104 -104 208 208', `<g stroke-width="11" stroke-linejoin="miter">${around(8, (a) => `<path transform="rotate(${a})" d="M0 0V-88H44"/>`)}</g>`);
await save('labrys', '-104 -112 208 224', solid('M-7 -104H7V104H-7ZM7 -58C36 -60 62 -74 80 -96C106 -58 106 -12 80 26C62 4 36 -10 7 -12ZM-7 -58C-36 -60 -62 -74 -80 -96C-106 -58 -106 -12 -80 26C-62 4 -36 -10 -7 -12Z'));
await save('star-of-ishtar', '-106 -106 212 212', `<circle r="100" stroke-width="6"/>\n<path stroke-width="5" stroke-linejoin="round" d="M${star(8, 3, 88)}Z"/>\n<circle r="14" stroke-width="5"/>`);
const petal = (a) => `M0 0A84 84 0 0 1 ${polar(84, a).join(' ')}A84 84 0 0 1 0 0`;
await save('thunder-mark', '-104 -104 208 208', `<circle r="96" stroke-width="7"/>\n<path stroke-width="5" d="${[0, 1, 2, 3, 4, 5].map((i) => petal(60 * i - 90)).join('')}"/>`);

// Shield of the Trinity, with the usual Latin words.
const nodes = { PATER: [-92, -60], FILIUS: [92, -60], 'SPIRITUS SANCTUS': [0, 100], DEUS: [0, -7] };
const names = Object.keys(nodes);
const links = [[0, 1, 'NON EST'], [1, 2, 'NON EST'], [2, 0, 'NON EST'], [0, 3, 'EST'], [1, 3, 'EST'], [2, 3, 'EST']];
let bands = '';
let words = '';
const text = (x, y, size, word, turn = 0) => `<text x="${n(x)}" y="${n(y)}" font-size="${size}"${turn ? ` transform="rotate(${n(turn)} ${n(x)} ${n(y)})"` : ''} dominant-baseline="central">${word}</text>`;
for (const [i, j, word] of links) {
  const [a, b] = [nodes[names[i]], nodes[names[j]]];
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const [ux, uy] = [Math.cos(angle), Math.sin(angle)];
  for (const s of [-9, 9]) bands += `M${n(a[0] + ux * 28 - uy * s)} ${n(a[1] + uy * 28 + ux * s)}L${n(b[0] - ux * 28 - uy * s)} ${n(b[1] - uy * 28 + ux * s)}`;
  let turn = (angle * 180) / Math.PI;
  if (turn > 90 || turn <= -90) turn += 180;
  words += text((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 11, word, turn);
}
for (const [name, [x, y]] of Object.entries(nodes)) {
  const parts = name.split(' ');
  parts.forEach((p, i) => (words += text(x, y + (i - (parts.length - 1) / 2) * 12, 11, p)));
}
await save(
  'shield-of-the-trinity',
  '-128 -96 256 236',
  `<g stroke-width="3">${Object.values(nodes).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="30"/>`).join('')}<path d="${bands}"/></g>\n<g fill="currentColor" stroke="none" font-family="Georgia, serif" text-anchor="middle">${words}</g>`,
);

// Rose Cross: cross with a five-petalled rose.
const arm = (from, to) => `M-13 -${from}V-${to}A15 15 0 1 1 13 -${to}V-${from}`;
await save(
  'rose-cross',
  '-104 -104 208 250',
  `<g stroke-width="6" stroke-linejoin="round">${[[0, 80], [90, 80], [180, 120], [270, 80]].map(([a, to]) => `<path transform="rotate(${a})" d="${arm(48, to)}"/>`).join('')}</g>\n<g stroke-width="5">${around(5, (a) => `<path transform="rotate(${a})" d="M-15 -20.6A18 18 0 1 1 15 -20.6"/>`)}<circle r="17"/><circle r="5" fill="currentColor" stroke="none"/></g>`,
);

// Fraternitas Saturni: Saturn sign in a triangle in a ring, with three dots in each lower corner.
const dots = [[-52, 34], [-58, 42], [-46, 42]].flatMap(([x, y]) => [[x, y], [-x, y]]);
await save(
  'fraternitas-saturni',
  '-106 -106 212 212',
  `<circle r="98" stroke-width="10"/>\n<path stroke-width="7" stroke-linejoin="round" d="M0 -88L78 52H-78Z"/>\n<path stroke-width="8" stroke-linecap="round" d="M-8 -44V32M-22 -28H8M-8 0C2 -16 22 -10 18 6C16 16 6 22 10 32C12 37 18 36 20 32"/>\n<g fill="currentColor" stroke="none">${ring(dots, 3)}</g>`,
);

// Framework of the Sigillum Dei: circles, heptagons, heptagram, pentagram (without the names).
await save(
  'sigillum-dei',
  '-104 -104 208 208',
  `<g stroke-width="2.5" stroke-linejoin="round"><circle r="100"/><circle r="84"/><path d="M${star(7, 1, 84)}ZM${star(7, 2, 75)}ZM${star(7, 1, 47)}ZM${star(5, 2, 40)}Z"/></g>`,
);
await save(
  'monas-hieroglyphica',
  '-70 -94 140 244',
  '<g stroke-width="8" stroke-linecap="round"><circle r="46"/><path d="M-46 -82A46 46 0 0 0 46 -82M0 46V118M-36 78H36M0 118A28 28 0 1 1 -56 118M0 118A28 28 0 1 0 56 118"/><circle r="5" fill="currentColor" stroke="none"/></g>',
);

// Winged sun: three rows of feathers on each side and two cobras.
const wing = [
  'M22 -14C70 -34 150 -36 230 -22L222 -12C150 -22 80 -18 24 -2Z',
  ...Array.from({ length: 12 }, (_, i) => {
    const x = 34 + i * 15.5;
    const top = -7 - i * 0.7;
    const len = 34 - i * 1.6;
    return `M${n(x)} ${n(top)}L${n(x + 8 + i)} ${n(top + len)}L${n(x + 17 + i)} ${n(top + len - 4)}L${n(x + 13)} ${n(top - 1)}Z`;
  }),
].join('');
const cobra = 'M13 24C10 36 22 40 26 32C30 24 40 34 34 44C30 52 34 58 42 56';
await save(
  'winged-sun',
  '-150 -52 300 132',
  `<circle r="22" stroke-width="5"/>\n${[1, -1].map((s) => `<g transform="scale(${s * 0.62} 1.3)"><path stroke-width="2.5" stroke-linejoin="round" d="${wing}"/><path stroke-width="4" stroke-linecap="round" d="${cobra}"/></g>`).join('')}`,
);

await save('taegeuk', '-104 -104 208 208', '<circle r="97" stroke-width="6"/>\n<path fill="currentColor" stroke="none" transform="rotate(33)" d="M-97 0A97 97 0 0 1 97 0A48.5 48.5 0 0 0 0 0A48.5 48.5 0 0 1 -97 0Z"/>');

// Bagua, "earlier heaven": clockwise from the top, lines given from the inside out.
const ring8 = ['111', '011', '010', '001', '000', '100', '101', '110'];
await save(
  'bagua',
  '-112 -112 224 224',
  `<g stroke-width="8">${ring8.map((t, i) => `<path transform="rotate(${45 * i})" d="${[...t].map((v, j) => (v === '1' ? `M-26 ${-74 - 14 * j}H26` : `M-26 ${-74 - 14 * j}H-6M6 ${-74 - 14 * j}H26`)).join('')}"/>`).join('')}</g>`,
);

const five = [0, 1, 2, 3, 4].map((i) => polar(80, 72 * i - 90));
const gap = (a, b, r) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = (d) => a.map((v, i) => n(v + ((b[i] - v) * d) / l)).join(' ');
  return `M${at(r)}L${at(l - r)}`;
};
await save(
  'wuxing',
  '-108 -108 216 210',
  `<g stroke-width="4">${five.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="21"/>`).join('')}<path d="${five.map((p, i) => gap(p, five[(i + 2) % 5], 24)).join('')}${five.map((_, i) => `M${polar(80, 72 * i - 73).join(' ')}A80 80 0 0 1 ${polar(80, 72 * i - 35).join(' ')}`).join('')}"/></g>\n<g fill="currentColor" stroke="none" font-family="serif" font-size="24" text-anchor="middle">${five.map(([x, y], i) => `<text x="${x}" y="${n(y + 8.5)}">${'木火土金水'[i]}</text>`).join('')}</g>`,
);

const letters = (rows, dx, dy, size, x0) => `<g fill="currentColor" stroke="none" font-family="Georgia, serif" font-size="${size}" text-anchor="middle">${rows.map((r, y) => [...r].map((c, x) => `<text x="${n(x0(r) + x * dx)}" y="${n(y * dy)}">${c}</text>`).join('')).join('')}</g>`;
await save('sator-square', '-26 -40 232 232', `<path stroke-width="4" d="M-20 -34H200V186H-20Z"/>\n${letters(['SATOR', 'AREPO', 'TENET', 'OPERA', 'ROTAS'], 45, 43, 34, () => 0)}`);
await save('abracadabra', '-104 -18 208 206', letters(Array.from({ length: 11 }, (_, i) => 'ABRACADABRA'.slice(0, 11 - i)), 19, 18, 18, (r) => (-(r.length - 1) * 19) / 2));

const nails = [[-61, 4], [-58, -26], [-42, -52], [-14, -66], [16, -66], [43, -51], [58, -26]];
await save(
  'horseshoe',
  '-92 -98 184 196',
  `<path stroke-width="7" stroke-linejoin="round" d="M-46 88L-68 90C-100 20 -84 -90 0 -90S100 20 68 90L46 88C62 40 52 -46 0 -46S-62 40 -46 88Z"/>\n<g fill="currentColor" stroke="none">${nails.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</g>`,
);

// Three links with F, L and T. The middle link passes behind on one side and in front on the other.
const link = (x) => `<rect x="${x - 44}" y="-30" width="88" height="60" rx="30"/>`;
await save(
  'odd-fellows-links',
  '-122 -40 244 80',
  `<g stroke-width="9">${[-70, 0, 70].map(link).join('')}</g>\n<g fill="currentColor" stroke="none" font-family="Georgia, serif" font-size="30" text-anchor="middle"><text x="-76" y="10">F</text><text y="10">L</text><text x="76" y="10">T</text></g>`,
);
const down5 = star(5, 2, 96, 90);
const inner5 = 96 * (Math.sin(Math.PI / 10) / Math.sin((3 * Math.PI) / 10));
await save(
  'eastern-star',
  '-100 -90 200 194',
  `<g stroke-width="5" stroke-linejoin="round"><path d="M${down5}Z"/><path d="M${star(5, 1, inner5 * 0.62, -90)}Z"/><path d="${[0, 1, 2, 3, 4].map((i) => `M${polar(inner5, 72 * i - 90).join(' ')}L${polar(inner5 * 0.62, 72 * i - 90).join(' ')}`).join('')}"/></g>`,
);

// Hebrew letters that have no matching drawing on Commons.
for (const [slug, letter] of [['he', 'ה'], ['pe', 'פ'], ['sade', 'צ']])
  await save(`hebrew-${slug}`, '0 0 100 100', `<text x="50" y="80" fill="currentColor" stroke="none" font-family="'Times New Roman', 'Noto Serif Hebrew', serif" font-size="110" text-anchor="middle">${letter}</text>`);

// Kabbalistic tree of life: ten circles and twenty-two paths.
const sefirot = [[0, 0], [60, 40], [-60, 40], [60, 110], [-60, 110], [0, 150], [60, 190], [-60, 190], [0, 230], [0, 300]];
const paths = '0-1 0-2 0-5 1-2 1-5 1-3 2-5 2-4 3-4 3-5 3-6 4-5 4-7 5-6 5-8 5-7 6-7 6-8 6-9 7-8 7-9 8-9'.split(' ').map((p) => p.split('-').map(Number));
await save(
  'kabbalistic-tree-of-life',
  '-84 -24 168 348',
  `<g stroke-width="3.5">${sefirot.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17"/>`).join('')}<path d="${paths.map(([a, b]) => gap(sefirot[a], sefirot[b], 17)).join('')}"/></g>`,
);

const wedge = (r1, r2, a, b) => `M${polar(r1, a).join(' ')}L${polar(r2, a).join(' ')}A${r2} ${r2} 0 0 1 ${polar(r2, b).join(' ')}L${polar(r1, b).join(' ')}A${r1} ${r1} 0 0 0 ${polar(r1, a).join(' ')}Z`;
await save('radiation', '-104 -96 208 186', `<circle r="20" fill="currentColor" stroke="none"/>${solid([-120, 0, 120].map((a) => wedge(30, 100, a + 60, a + 120)).join(''))}`);

await save(
  'skull-and-crossbones',
  '-100 -104 200 204',
  `<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M0 -98C-46 -98 -66 -68 -62 -34C-60 -18 -52 -10 -40 -4V16C-40 22 -36 24 -30 24H30C36 24 40 22 40 16V-4C52 -10 60 -18 62 -34C66 -68 46 -98 0 -98ZM-26 -48A15 15 0 1 1 -26 -18A15 15 0 1 1 -26 -48ZM26 -48A15 15 0 1 1 26 -18A15 15 0 1 1 26 -48ZM0 -16L8 -1H-8ZM-17 7H-13V24H-17ZM-2 7H2V24H-2ZM13 7H17V24H13Z"/>\n<g stroke-width="15" stroke-linecap="round"><path d="M-72 42L72 82M72 42L-72 82"/></g>\n<g fill="currentColor" stroke="none">${[[-78, 34], [-82, 48], [78, 34], [82, 48], [78, 90], [82, 76], [-78, 90], [-82, 76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10"/>`).join('')}</g>`,
);
await save('circle-a', '-104 -104 208 208', '<g stroke-width="15" stroke-linejoin="round" stroke-linecap="round"><circle r="84"/><path d="M-50 68L0 -78L50 68M-84 20H84"/></g>');
await save('looped-square', '-104 -104 208 208', '<path stroke-width="16" stroke-linejoin="miter" d="M-40 -66V66A26 26 0 1 1 -66 40H66A26 26 0 1 1 40 66V-66A26 26 0 1 1 66 -40H-66A26 26 0 1 1 -40 -66Z"/>');

await save('suit-hearts', '-100 -90 200 190', solid('M0 92C-30 52 -92 18 -92 -34C-92 -92 -18 -98 0 -42C18 -98 92 -92 92 -34C92 18 30 52 0 92Z'));
await save('suit-diamonds', '-80 -104 160 208', solid('M0 -98C20 -60 44 -28 72 0C44 28 20 60 0 98C-20 60 -44 28 -72 0C-44 -28 -20 -60 0 -98Z'));
const stem = 'M-7 8C-6 62 -14 82 -32 94H32C14 82 6 62 7 8Z';
await save('suit-clubs', '-100 -100 200 200', `<g fill="currentColor" stroke="none"><circle cy="-52" r="40"/><circle cx="-50" cy="20" r="40"/><circle cx="50" cy="20" r="40"/><circle r="20"/><path d="${stem}"/></g>`);
await save('suit-spades', '-100 -104 200 204', solid(`M0 -98C28 -56 88 -26 88 22C88 66 24 72 0 30C-24 72 -88 66 -88 22C-88 -26 -28 -56 0 -98Z`) + solid(stem));

const twoSquares = '<path stroke-width="7" stroke-linejoin="miter" d="M-66 -66H66V66H-66ZM0 -93.3L93.3 0L0 93.3L-93.3 0Z"/>';
await save('star-of-lakshmi', '-104 -104 208 208', twoSquares);
await save('rub-el-hizb', '-104 -104 208 208', `${twoSquares}\n<circle r="24" stroke-width="7"/>`);

// Solomon's knot: an upright and a flat link, each going over and under the other twice.
await save(
  'solomons-knot',
  '-104 -104 208 208',
  '<g stroke-width="13"><path d="M-30 -10V-52A30 30 0 0 1 30 -52V10M30 50V52A30 30 0 0 1 -30 52V-10"/><path d="M-50 -30H-52A30 30 0 0 0 -52 30H-50M-10 30H52A30 30 0 0 0 52 -30H50M10 -30H-50"/></g>',
);
await save('alpha-and-omega', '0 0 200 100', '<g fill="currentColor" stroke="none" font-family="Georgia, \'Times New Roman\', serif" font-size="100" text-anchor="middle"><text x="50" y="84">Α</text><text x="150" y="84">Ω</text></g>');
await save(
  'zulfiqar',
  '-40 -112 80 224',
  '<g stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M-9 58C-12 10 -14 -30 -24 -104C-8 -86 -3 -70 0 -52C3 -70 8 -86 24 -104C14 -30 12 10 9 58Z"/><path d="M-32 58H32V66H-32ZM-6 66V94H6V66"/><circle cy="102" r="7"/></g>',
);
await save('lunula', '-90 -104 180 200', `<circle cy="-92" r="8" stroke-width="5"/>${solid('M-7 -84H7V-42H-7Z')}${solid('M-60 84A78 78 0 1 1 60 84A62 62 0 1 0 -60 84Z')}`);
await save('magatama', '-84 -104 168 208', '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M-8 -98A52 52 0 0 1 48 -46C54 20 30 78 -44 96C-14 66 -4 40 -8 6A52 52 0 0 1 -8 -98ZM-6 -60A14 14 0 1 0 -6 -32A14 14 0 1 0 -6 -60Z"/>');
await save('black-sun', '-104 -104 208 208', `<g stroke-width="8"><circle r="22"/><circle r="96"/>${around(12, (a) => `<path transform="rotate(${a})" d="M0 -22V-58L16 -66V-94"/>`)}</g>`);
await save('wolfsangel', '-70 -104 140 208', '<path stroke-width="16" stroke-linejoin="miter" d="M-44 -96V-58L44 58V96M-34 22L34 -22"/>');

// Chakras: a lotus with the right number of petals and the figure of its element.
const lotus = (count, r1, r2) => {
  const step = 360 / count;
  return around(count, (a) => {
    const [l, m, r] = [polar(r1, a - 90 - step / 2), polar(r2, a - 90), polar(r1, a - 90 + step / 2)];
    const [c1, c2] = [polar((r1 + r2) / 1.9, a - 90 - step / 2.2), polar((r1 + r2) / 1.9, a - 90 + step / 2.2)];
    return `<path d="M${l.join(' ')}Q${c1.join(' ')} ${m.join(' ')}Q${c2.join(' ')} ${r.join(' ')}"/>`;
  });
};
const triangle = (r, turn) => `<path d="M${star(3, 1, r, turn)}Z"/>`;
const chakras = {
  muladhara: `${lotus(4, 60, 98)}<path d="M-38 -38H38V38H-38Z"/>${triangle(26, 90)}`,
  svadhisthana: `${lotus(6, 60, 98)}<path d="M-42 -4A42 42 0 0 0 42 -4A48 48 0 0 1 -42 -4Z"/>`,
  manipura: `${lotus(10, 62, 98)}${triangle(52, 90)}`,
  anahata: `${lotus(12, 64, 98)}${triangle(54, -90)}${triangle(54, 90)}`,
  vishuddha: `${lotus(16, 68, 98)}${triangle(58, 90)}<circle r="24"/>`,
  ajna: `<path d="M42 -38C70 -34 90 -18 104 0C90 18 70 34 42 38M-42 -38C-70 -34 -90 -18 -104 0C-90 18 -70 34 -42 38"/>${triangle(46, 90)}`,
  sahasrara: `${lotus(20, 74, 98)}${lotus(20, 52, 74)}${lotus(20, 32, 52)}`,
};
for (const [name, inner] of Object.entries(chakras))
  await save(`chakra-${name}`, '-110 -104 220 208', `<g stroke-width="4" stroke-linejoin="round"><circle r="${{ muladhara: 60, svadhisthana: 60, manipura: 62, anahata: 64, vishuddha: 68, ajna: 57, sahasrara: 32 }[name]}"/>${inner}</g>`);

// Japanese crests with simple geometry.
await save(
  'mon-chrysanthemum',
  '-104 -104 208 208',
  `<g stroke-width="4">${around(16, (a) => `<path transform="rotate(${a})" d="M-3.4 -17L-15.5 -78A15.8 15.8 0 0 1 15.5 -78L3.4 -17"/>`)}<circle r="16" fill="currentColor"/></g>`,
);
const rhombus = (x, y) => `M${x} ${y - 28}L${x + 48} ${y}L${x} ${y + 28}L${x - 48} ${y}Z`;
await save('mon-four-diamonds', '-104 -64 208 128', solid([[0, -31], [53, 0], [0, 31], [-53, 0]].map(([x, y]) => rhombus(x, y)).join('')));
await save('mon-three-scales', '-104 -92 208 184', solid('M0 -88L50 -1H-50ZM-50 1L0 88H-100ZM50 1L100 88H0Z'));
const coin = (x, y) => `M${x - 30} ${y}a30 30 0 1 0 60 0a30 30 0 1 0 -60 0M${x - 10} ${y - 10}v20h20v-20Z`;
await save('mon-six-coins', '-104 -70 208 140', `<path fill="currentColor" stroke="none" fill-rule="evenodd" d="${[-68, 0, 68].flatMap((x) => [coin(x, -34), coin(x, 34)]).join('')}"/>`);
await save('mon-seimei', '-104 -104 208 198', `<path stroke-width="13" stroke-linejoin="miter" d="M${star(5, 2, 86)}Z"/>`);

await save('infinity', '-114 -56 228 112', '<path stroke-width="14" d="M0 0C24 -30 42 -42 60 -42A42 42 0 0 1 60 42C42 42 24 30 0 0C-24 -30 -42 -42 -60 -42A42 42 0 0 0 -60 42C-42 42 -24 30 0 0Z"/>');
await save('aspect-conjunction', '-60 -104 160 170', '<g stroke-width="10" stroke-linecap="round"><circle r="42"/><path d="M30 -30L88 -88"/></g>');
await save('aspect-opposition', '-104 -104 208 208', '<g stroke-width="10" stroke-linecap="round"><circle cx="-56" cy="56" r="38"/><circle cx="56" cy="-56" r="38"/><path d="M-29 29L29 -29"/></g>');

// Bowen knot: the looped square as a rope, with a light line inside the dark one.
const rope = 'M-34 -62V62A28 28 0 1 1 -62 34H62A28 28 0 1 1 34 62V-62A28 28 0 1 1 62 -34H-62A28 28 0 1 1 -34 -62Z';
await save('bowen-knot', '-108 -108 216 216', `<path stroke-width="22" d="${rope}"/>\n<path style="stroke: var(--symbol-bg, #fff)" stroke-width="11" d="${rope}"/>`);

// Star of Life: six bars with the rod of Asclepius cut out of the middle.
await save(
  'star-of-life',
  '-104 -108 208 216',
  `<path stroke-width="7" stroke-linejoin="miter" d="M${[0, 1, 2, 3, 4, 5].flatMap((i) => [[-24, -100], [24, -100], [24, -41.6]].map(([x, y]) => {
    const t = (i * Math.PI) / 3;
    return `${n(x * Math.cos(t) - y * Math.sin(t))} ${n(x * Math.sin(t) + y * Math.cos(t))}`;
  })).join('L')}Z"/>\n<g stroke-linecap="round"><path stroke-width="7" d="M0 -76V78"/><path stroke-width="6" d="M10 -58C-22 -62 -22 -34 0 -28S22 0 0 6S-18 30 0 36S12 54 2 60"/></g>`,
);
