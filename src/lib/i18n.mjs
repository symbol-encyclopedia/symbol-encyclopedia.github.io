import { categories } from './categories.mjs';
import { categoriesRo } from './ro/categories.mjs';
import { names } from './ro/names.mjs';
import { changes, eras, labels, traditions } from './ro/terms.mjs';

/** English has no prefix in the address, every other language does. */
export const languages = { en: 'English', ro: 'Română' };
export const langPaths = () => [{ params: { lang: undefined } }, { params: { lang: 'ro' } }];
export const href = (lang, path) => (lang === 'en' ? path : `/${lang}${path}`);

const en = {
  site: 'Symbol Encyclopedia',
  siteDescription: 'Symbols and sigils with their history, meanings, sources and links to each other.',
  skip: 'Skip to content', nav: 'Main', search: 'Search', sources: 'Sources',
  toLight: 'Light theme', toDark: 'Dark theme',
  foot: 'Every symbol lists its sources and the license of its drawing.', footLink: 'See them all',
  homeTitle: 'Signs, seals and sigils',
  homeIntro: (n) => `${n} symbols: what each one looks like, where it is first recorded, and what people later said it meant.`,
  seeAll: (n) => `See all ${n}`,
  searchDescription: 'Search every symbol by name, tradition or meaning.',
  searchLabel: 'Name, tradition or meaning',
  noScript: 'Search needs JavaScript. You can still', noScriptLink: 'browse every symbol',
  searchTexts: {
    missing: 'The search index is missing. Run "npm run build", then reload this page.',
    one: '1 symbol', few: '{n} symbols', many: '{n} symbols', over: 'More than 100 symbols',
    none: 'Nothing found for “{q}”. Try a shorter or more general word.',
  },
  sourcesTitle: 'Sources and credits',
  sourcesDescription: 'Sources for every article and the author and license of every drawing.',
  sourcesIntro: 'Articles are written for this site from the sources listed. Drawings are in the public domain, or under a license that allows reuse.',
  drawing: 'Drawing', by: 'by', picture: 'Picture',
  fromCommons: 'Loaded from Wikimedia Commons and shown in one color.',
  openPicture: 'Open picture', download: 'Download SVG',
  meaning: 'Meaning', aliases: 'Also called', tradition: 'Tradition', era: 'Date',
  caution: 'Use by hate groups', linked: 'Linked symbols',
};

const ro = {
  site: 'Enciclopedia simbolurilor',
  siteDescription: 'Simboluri și sigilii cu istoria, semnificațiile, sursele și legăturile dintre ele.',
  skip: 'Sari la conținut', nav: 'Principal', search: 'Căutare', sources: 'Surse',
  toLight: 'Temă deschisă', toDark: 'Temă închisă',
  foot: 'Fiecare simbol are trecute sursele și licența desenului.', footLink: 'Vezi-le pe toate',
  homeTitle: 'Semne, peceți și sigilii',
  homeIntro: (n) => `${countRo(n)}: cum arată fiecare, unde apare prima dată și ce s-a spus mai târziu că înseamnă.`,
  seeAll: (n) => `Vezi toate (${n})`,
  searchDescription: 'Caută orice simbol după nume, tradiție sau semnificație.',
  searchLabel: 'Nume, tradiție sau semnificație',
  noScript: 'Căutarea are nevoie de JavaScript. Poți totuși', noScriptLink: 'să răsfoiești toate simbolurile',
  searchTexts: {
    missing: 'Lipsește indexul de căutare. Rulează „npm run build”, apoi reîncarcă pagina.',
    one: '1 simbol', few: '{n} simboluri', many: '{n} de simboluri', over: 'Peste 100 de simboluri',
    none: 'Nu am găsit nimic pentru „{q}”. Încearcă un cuvânt mai scurt sau mai general.',
  },
  sourcesTitle: 'Surse și autori',
  sourcesDescription: 'Sursele fiecărui articol, autorul și licența fiecărui desen.',
  sourcesIntro: 'Articolele sunt scrise pentru acest site pe baza surselor de mai jos. Desenele sunt în domeniul public sau au o licență care permite refolosirea.',
  drawing: 'Desen', by: 'de', picture: 'Imagine',
  fromCommons: 'Încărcat de pe Wikimedia Commons și afișat într-o singură culoare.',
  openPicture: 'Deschide imaginea', download: 'Descarcă SVG',
  meaning: 'Semnificație', aliases: 'Numit și', tradition: 'Tradiție', era: 'Datare',
  caution: 'Folosit de grupuri care promovează ura', linked: 'Simboluri înrudite',
  untranslated: 'Textul acestui articol nu este încă tradus. Mai jos este versiunea în engleză.',
};

/** Romanian puts "de" between numbers such as 20 or 100 and the noun. */
function countRo(n) {
  const rest = n % 100;
  return `${n.toLocaleString('ro-RO')} ${n !== 1 && (rest === 0 || rest > 19) ? 'de ' : ''}${n === 1 ? 'simbol' : 'simboluri'}`;
}

const strings = { en, ro };
export const ui = (lang) => strings[lang];
export const categoryIn = (lang, key) => (lang === 'ro' ? categoriesRo[key] : categories[key]);
export const labelIn = (lang, label) => (lang === 'ro' ? labels[label] ?? label : label);

/**
 * One symbol in the given language. Names, places, dates and credits come from word lists;
 * the rest comes from content/ro/<slug>.md and stays English until that file exists.
 */
export function localize({ id, data: d }, lang, translation) {
  if (lang === 'en') return { id, data: d, translated: true };
  const t = translation ?? {};
  return {
    id,
    translated: Boolean(translation),
    data: {
      ...d,
      name: names[id] ?? d.name,
      aliases: t.aliases ?? d.aliases,
      tradition: traditions[d.tradition] ?? d.tradition,
      era: eras[d.era] ?? d.era,
      meaning: t.meaning ?? d.meaning,
      summary: t.summary ?? d.summary,
      caution: t.caution ?? d.caution,
      details: d.details.map((x, i) => ({ label: labels[x.label] ?? x.label, value: t.details?.[i] ?? x.value })),
      relations: d.relations.map((r) => ({ ...r, note: t.notes?.[r.target] ?? r.note })),
      svg: { ...d.svg, changes: changes[d.svg.changes] ?? d.svg.changes },
    },
  };
}
