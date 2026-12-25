import { existsSync } from 'node:fs';
import { commonsFile, imageAddress } from './artwork.mjs';
import { categories } from './categories.mjs';
import { relationTypes } from './relations.mjs';

const requiredText = ['name', 'category', 'tradition', 'era', 'meaning', 'summary'];
const requiredSections = ['Appearance', 'Documented history'];
// Licenses that permit commercial reuse. Anything else is rejected.
const allowedLicense = /^(Public domain|CC0 1\.0|CC BY(-SA)? ([234]\.0|2\.5)|SIL OFL 1\.1)$/;

/**
 * @param symbols [{ slug, data, body }]
 * @param svgs Map of slug -> SVG text
 * @returns list of problems, empty when everything is valid
 */
export function validate(symbols, svgs) {
  const errors = [];
  const slugs = new Set(symbols.map((s) => s.slug));

  for (const { slug, data, body } of symbols) {
    const fail = (msg) => errors.push(`${slug}: ${msg}`);

    for (const key of requiredText) {
      if (typeof data[key] !== 'string' || !data[key].trim()) fail(`missing "${key}"`);
    }
    if (data.category && !Object.hasOwn(categories, data.category)) fail(`unknown category "${data.category}"`);
    for (const section of requiredSections) {
      if (!new RegExp(`^## ${section}\\s*$`, 'm').test(body)) fail(`missing section "${section}"`);
    }

    if (!data.sources?.length) fail('has no sources');
    for (const s of data.sources ?? []) {
      if (!s.title || !/^https?:\/\//.test(s.url ?? '')) fail(`source needs a title and a web address: ${JSON.stringify(s)}`);
    }

    for (const r of data.relations ?? []) {
      if (!Object.hasOwn(relationTypes, r.type)) fail(`unknown relation type "${r.type}"`);
      if (r.target === slug) fail('links to itself');
      else if (!slugs.has(r.target)) fail(`links to missing symbol "${r.target}"`);
      if (!r.note) fail(`link to "${r.target}" needs a note explaining it`);
    }

    const art = data.svg ?? {};
    if (!art.author || !art.origin) fail('SVG needs an author and an origin');
    if (!art.license) fail('SVG has no license');
    else if (!allowedLicense.test(art.license)) fail(`SVG license not allowed: "${art.license}"`);
    if (/^CC BY/.test(art.license ?? '') && (!art.licenseUrl || !art.changes)) {
      fail('attribution licenses need "licenseUrl" and "changes"');
    }

    const svg = svgs.get(slug);
    // Without our own copy, the page shows the file from Commons.
    if (art.image && !imageAddress.test(art.image)) fail(`picture address not allowed: "${art.image}"`);
    else if (art.image?.startsWith('/') && !existsSync(`public${art.image}`)) fail(`picture file not found: ${art.image}`);
    if (!svg && !art.image && !commonsFile(art.origin)) fail('has no SVG file');
    if (svg) {
      if (!/<svg[^>]*\sviewBox=/.test(svg)) fail('SVG has no viewBox');
      if (!/<svg[^>]*\sid="symbol"/.test(svg)) fail('SVG root needs id="symbol"');
      if (/<script|<foreignObject|\son\w+\s*=|javascript:|(?:href|src)\s*=\s*["'](?!#)/i.test(svg)) fail('SVG contains scripts or external links');
    }
  }
  for (const slug of svgs.keys()) if (!slugs.has(slug)) errors.push(`${slug}: SVG has no symbol page`);
  return errors;
}
