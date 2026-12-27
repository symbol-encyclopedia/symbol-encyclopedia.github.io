import { getCollection } from 'astro:content';
import { localize } from './i18n.mjs';

const cache = {};
/** Every symbol in one language. */
export const symbolsIn = (lang) => (cache[lang] ??= load(lang));

async function load(lang) {
  const translations = lang === 'en' ? {} : Object.fromEntries((await getCollection(lang)).map((t) => [t.id, t.data]));
  return (await getCollection('symbols')).map((s) => localize(s, lang, translations[s.id]));
}
