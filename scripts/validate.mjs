import { readdir, readFile } from 'node:fs/promises';
import { parse } from 'yaml';
import { validate, validateTranslations } from '../src/lib/validate.mjs';

const symbolDir = new URL('../content/symbols/', import.meta.url);
const svgDir = new URL('../public/svg/', import.meta.url);

async function readTexts(dir) {
  const texts = [];
  for (const file of (await readdir(dir)).filter((f) => f.endsWith('.md'))) {
    const match = (await readFile(new URL(file, dir), 'utf8')).match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
    if (!match) throw new Error(`${file}: no front matter`);
    texts.push({ slug: file.slice(0, -3), data: parse(match[1]), body: match[2] });
  }
  return texts;
}
const symbols = await readTexts(symbolDir);
const romanian = await readTexts(new URL('../content/ro/', import.meta.url));
const svgs = new Map();
for (const file of (await readdir(svgDir)).filter((f) => f.endsWith('.svg'))) {
  svgs.set(file.slice(0, -4), await readFile(new URL(file, svgDir), 'utf8'));
}

const errors = [...validate(symbols, svgs), ...validateTranslations(romanian, symbols)];
if (errors.length) {
  console.error(`${errors.length} content problem(s):\n${errors.map((e) => `  ${e}`).join('\n')}`);
  process.exit(1);
}
console.log(`${symbols.length} symbols valid, ${romanian.length} articles in Romanian`);
const remote = symbols.filter((s) => !svgs.has(s.slug) && !s.data.svg.image?.startsWith('/'));
if (remote.length) console.warn(`${remote.length} picture(s) load from Wikimedia Commons`);
