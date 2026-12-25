import { readdir, readFile } from 'node:fs/promises';
import { parse } from 'yaml';
import { validate } from '../src/lib/validate.mjs';

const symbolDir = new URL('../content/symbols/', import.meta.url);
const svgDir = new URL('../public/svg/', import.meta.url);

const symbols = [];
for (const file of (await readdir(symbolDir)).filter((f) => f.endsWith('.md'))) {
  const match = (await readFile(new URL(file, symbolDir), 'utf8')).match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error(`${file}: no front matter`);
  symbols.push({ slug: file.slice(0, -3), data: parse(match[1]), body: match[2] });
}
const svgs = new Map();
for (const file of (await readdir(svgDir)).filter((f) => f.endsWith('.svg'))) {
  svgs.set(file.slice(0, -4), await readFile(new URL(file, svgDir), 'utf8'));
}

const errors = validate(symbols, svgs);
if (errors.length) {
  console.error(`${errors.length} content problem(s):\n${errors.map((e) => `  ${e}`).join('\n')}`);
  process.exit(1);
}
console.log(`${symbols.length} symbols valid`);
const remote = symbols.filter((s) => !svgs.has(s.slug) && !s.data.svg.image?.startsWith('/'));
if (remote.length) console.warn(`${remote.length} picture(s) load from Wikimedia Commons`);
