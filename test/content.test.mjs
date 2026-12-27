import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { validate, validateTranslations } from '../src/lib/validate.mjs';
import { commonsFile } from '../src/lib/artwork.mjs';
import { linksFor, relationTypes } from '../src/lib/relations.mjs';
import { categories } from '../src/lib/categories.mjs';
import { categoryIn, labelIn, localize, ui } from '../src/lib/i18n.mjs';
import { names } from '../src/lib/ro/names.mjs';

const body = '## Appearance\n\n## Documented history\n\n## Later interpretations\n';
const svg = '<svg id="symbol" viewBox="0 0 1 1"></svg>';
const make = (slug, data = {}) => ({
  slug,
  body,
  data: {
    name: slug, category: 'runes', tradition: 't', era: 'e', meaning: 'm', summary: 's',
    sources: [{ title: 't', url: 'https://example.org' }],
    svg: { author: 'a', origin: 'o', license: 'Public domain' },
    ...data,
  },
});
const check = (symbol, art = svg) => validate([symbol, make('other')], new Map([[symbol.slug, art], ['other', svg]])).join('\n');

test('a complete symbol passes', () => assert.equal(check(make('a')), ''));

for (const [name, data, expected] of [
  ['broken link', { relations: [{ type: 'part-of', target: 'gone', note: 'n' }] }, /missing symbol "gone"/],
  ['unknown relation', { relations: [{ type: 'likes', target: 'other', note: 'n' }] }, /unknown relation type/],
  ['missing sources', { sources: [] }, /has no sources/],
  ['missing license', { svg: { author: 'a', origin: 'o' } }, /SVG has no license/],
  ['non-commercial license', { svg: { author: 'a', origin: 'o', license: 'CC BY-NC 4.0' } }, /license not allowed/],
  ['attribution without details', { svg: { author: 'a', origin: 'o', license: 'CC BY-SA 3.0' } }, /attribution licenses need/],
  ['missing meaning', { meaning: '' }, /missing "meaning"/],
  ['unknown category', { category: 'toString' }, /unknown category/],
]) test(`rejects ${name}`, () => assert.match(check(make('a', data)), expected));

test('rejects unsafe SVG', () => {
  assert.match(check(make('a'), `${svg}<script/>`), /scripts or external links/);
  assert.match(check(make('a'), `${svg}<image href="https://example.org/x.png"/>`), /scripts or external links/);
});
test('rejects pictures from unknown sites or missing files', () => {
  const withImage = (image) => check(make('a', { svg: { author: 'a', origin: 'o', license: 'Public domain', image } }));
  assert.match(withImage('https://example.org/x.png'), /picture address not allowed/);
  assert.match(withImage('/img/not-there.webp'), /picture file not found/);
});
test('rejects a missing SVG', () => assert.match(validate([make('a')], new Map()).join(), /has no SVG file/));

test('a missing SVG is fine when the drawing is on Commons', () => {
  const origin = 'https://commons.wikimedia.org/wiki/File:Ankh.svg';
  const symbol = make('a', { svg: { author: 'a', origin, license: 'Public domain' } });
  assert.deepEqual(validate([symbol], new Map()), []);
  assert.equal(commonsFile(origin), 'https://upload.wikimedia.org/wikipedia/commons/4/46/Ankh.svg');
});

test('reverse links are generated with the right label', () => {
  const graph = [{ slug: 'a', relations: [{ type: 'derived-from', target: 'b', note: 'n' }] }, { slug: 'b', relations: [] }];
  assert.deepEqual(linksFor('a', graph), [{ slug: 'b', label: 'Derived from', note: 'n' }]);
  assert.deepEqual(linksFor('b', graph), [{ slug: 'a', label: 'Source of', note: 'n' }]);
});

test('local drawings use no undeclared XML prefix', async () => {
  const dir = new URL('../public/svg/', import.meta.url);
  for (const file of (await readdir(dir)).filter((name) => name.endsWith('.svg'))) {
    const svg = await readFile(new URL(file, dir), 'utf8');
    const used = [...svg.matchAll(/[\s<](?!xmlns:|xml:)([\w-]+):[\w-]+(?==["']|[\s>/])/g)].map((m) => m[1]);
    for (const prefix of new Set(used)) assert.ok(svg.includes(`xmlns:${prefix}=`), `${file}: ${prefix}:`);
  }
});

test('Romanian covers every category, link type and interface text', () => {
  for (const key of Object.keys(categories)) assert.ok(categoryIn('ro', key)?.name && categoryIn('ro', key).blurb, key);
  for (const { label, inverse } of Object.values(relationTypes)) for (const l of [label, inverse]) assert.notEqual(labelIn('ro', l), l);
  for (const key of Object.keys(ui('en'))) assert.ok(ui('ro')[key], key);
});
test('Romanian names belong to real symbols', async () => {
  const slugs = new Set((await readdir(new URL('../content/symbols/', import.meta.url))).map((f) => f.slice(0, -3)));
  for (const slug of Object.keys(names)) assert.ok(slugs.has(slug), slug);
});
test('Romanian numbers take "de" from twenty on', () => {
  assert.match(ui('ro').homeIntro(19), /^19 simboluri/);
  assert.match(ui('ro').homeIntro(20), /^20 de simboluri/);
  assert.match(ui('ro').homeIntro(2554), /^2\.554 de simboluri/);
});
test('an untranslated article keeps its English text', () => {
  const symbol = { id: 'x', data: { ...make('x').data, aliases: [], details: [], relations: [{ type: 'part-of', target: 'other', note: 'n' }] } };
  const plain = localize(symbol, 'ro');
  assert.equal(plain.translated, false);
  assert.equal(plain.data.meaning, 'm');
  const full = localize(symbol, 'ro', { meaning: 'ro', summary: 'ro', notes: { other: 'notă' } });
  assert.equal(full.data.meaning, 'ro');
  assert.equal(full.data.relations[0].note, 'notă');
});
test('translations must match the English article', () => {
  const symbols = [make('a', { caution: 'c', relations: [{ type: 'part-of', target: 'b', note: 'n' }] })];
  const text = '## Aspect\n\n## Istorie documentată\n\n## Interpretări ulterioare\n';
  const problems = (data, body = text) => validateTranslations([{ slug: 'a', data, body }], symbols).join('\n');
  const good = { meaning: 'm', summary: 's', caution: 'c', notes: { b: 'n' } };
  assert.equal(problems(good), '');
  assert.match(problems({ ...good, caution: undefined }), /caution/);
  assert.match(problems({ ...good, notes: {} }), /missing note for "b"/);
  assert.match(problems(good, '## Aspect\n'), /missing section/);
});
