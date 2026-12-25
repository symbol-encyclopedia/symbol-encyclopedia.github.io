import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';

const commonsPage = /^https:\/\/commons\.wikimedia\.org\/wiki\/File:(.+\.svg)$/;

/** Direct file address for a Wikimedia Commons file page, or null for any other origin. */
export function commonsFile(origin) {
  const match = commonsPage.exec(origin ?? '');
  if (!match) return null;
  const name = decodeURIComponent(match[1]).replaceAll(' ', '_');
  const hash = createHash('md5').update(name).digest('hex');
  return `https://upload.wikimedia.org/wikipedia/commons/${hash[0]}/${hash.slice(0, 2)}/${encodeURIComponent(name)}`;
}

/** Pictures may come from our own img folder or from Wikimedia, nowhere else. */
export const imageAddress = /^(\/img\/[\w-]+\.webp|https:\/\/(upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/[^\s"<>]+)$/;

/** A full-color picture first, then our own drawing, otherwise the file on Commons. */
export function artwork(slug, { origin, image }) {
  if (image) return { local: false, color: true, url: image };
  return existsSync(`public/svg/${slug}.svg`)
    ? { local: true, url: `/svg/${slug}.svg` }
    : { local: false, url: commonsFile(origin) };
}
