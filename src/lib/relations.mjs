// Each relation type and how it reads from the other end.
export const relationTypes = {
  'variant-of': { label: 'Variant of', inverse: 'Has variant' },
  'derived-from': { label: 'Derived from', inverse: 'Source of' },
  'part-of': { label: 'Part of', inverse: 'Contains' },
  opposes: { label: 'Opposes', inverse: 'Opposes' },
  'associated-with': { label: 'Associated with', inverse: 'Associated with' },
};

/** Outgoing links plus generated reverse links for one symbol. */
export function linksFor(slug, symbols) {
  const own = symbols.find((s) => s.slug === slug)?.relations ?? [];
  const links = own.map((r) => ({ slug: r.target, label: relationTypes[r.type].label, note: r.note }));
  for (const s of symbols) {
    if (s.slug === slug) continue;
    for (const r of s.relations ?? []) {
      if (r.target !== slug) continue;
      const label = relationTypes[r.type].inverse;
      if (!links.some((l) => l.slug === s.slug && l.label === label)) links.push({ slug: s.slug, label, note: r.note });
    }
  }
  return links;
}
