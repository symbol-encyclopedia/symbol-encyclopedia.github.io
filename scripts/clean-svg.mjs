// Usage: node scripts/clean-svg.mjs <input.svg> <slug> ["viewBox"]
// Strips editor data, shrinks the file and maps black/white to theme colours.
import { readFile, writeFile } from 'node:fs/promises';
import { optimize } from 'svgo';

const [input, slug, box] = process.argv.slice(2);
if (!input || !slug) throw new Error('usage: clean-svg.mjs <input.svg> <slug> ["viewBox"]');

const source = await readFile(input, 'utf8');
const root = source.match(/<svg[^>]*>/)[0];
const size = (name) => parseFloat(root.match(new RegExp(`\\s${name}="([^"]+)"`))?.[1]);
const viewBox = box ?? root.match(/viewBox="([^"]+)"/)?.[1] ?? `0 0 ${size('width')} ${size('height')}`;

// Precision relative to the drawing: about 1/2000 of its larger side.
const span = Math.max(...viewBox.trim().split(/[\s,]+/).slice(2).map(Number));
const floatPrecision = Math.max(0, Math.round(Math.log10(2000 / span)));
const { data } = optimize(source, { multipass: true, floatPrecision, plugins: ['preset-default', 'removeTitle'] });

const xlink = data.includes('xlink:href') ? ' xmlns:xlink="http://www.w3.org/1999/xlink"' : '';
const body = data
  .slice(data.indexOf('>', data.indexOf('<svg')) + 1, data.lastIndexOf('</svg>'))
  // Editor attributes whose namespace is lost with the old root element.
  .replace(/\s(?!xlink:|xml:)[\w-]+:[\w-]+="[^"]*"/g, '')
  .replace(/(fill|stroke)(="|:)(#000000|#000|black)(?=[";])/gi, '$1$2currentColor')
  .replace(/(fill|stroke)(="|:)(#ffffff|#fff|white)(?=[";])/gi, '$1$2var(--symbol-bg, #fff)')
  .replace(/(fill|stroke)(="|:)(#ebebeb|#a2a2a2)(?=[";])/gi, '$1$2var(--symbol-tint, #ebebeb)')
  // Any other fixed colour becomes the text colour.
  .replace(/(fill|stroke)(="|:)(#[0-9a-f]{3,8}|red)(?=[";])/gi, '$1$2currentColor');

await writeFile(
  new URL(`../public/svg/${slug}.svg`, import.meta.url),
  `<svg id="symbol" xmlns="http://www.w3.org/2000/svg"${xlink} viewBox="${viewBox}" fill="currentColor">${body}</svg>\n`,
);
