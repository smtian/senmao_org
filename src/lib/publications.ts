import type { CollectionEntry } from 'astro:content';
import type { PubAuthor } from './bibtex';

export type PublicationEntry = CollectionEntry<'publications'>;

export function sortPublications(entries: PublicationEntry[]): PublicationEntry[] {
  return [...entries].sort((a, b) => {
    if (b.data.year !== a.data.year) return b.data.year - a.data.year;
    const bm = b.data.month ?? 0;
    const am = a.data.month ?? 0;
    if (bm !== am) return bm - am;
    return a.data.title.localeCompare(b.data.title);
  });
}

export function getAuthorRoles(authors: PubAuthor[]): Array<'first' | 'corresponding' | 'coauthor'> {
  const roles: Array<'first' | 'corresponding' | 'coauthor'> = [];
  const selfIdx = authors.findIndex((a) => a.isSelf);
  if (selfIdx === -1) return roles;
  const self = authors[selfIdx]!;
  if (selfIdx === 0 || self.isCoFirst) roles.push('first');
  if (self.isCorresponding) roles.push('corresponding');
  if (roles.length === 0) roles.push('coauthor');
  return roles;
}

export function groupPublicationsByYear(entries: PublicationEntry[]): Array<{ year: number; items: PublicationEntry[] }> {
  const map = new Map<number, PublicationEntry[]>();
  for (const item of sortPublications(entries)) {
    const existing = map.get(item.data.year);
    if (existing) {
      existing.push(item);
    } else {
      map.set(item.data.year, [item]);
    }
  }
  return [...map.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([year, items]) => ({ year, items }));
}

export function getPublicationFacets(entries: PublicationEntry[]): {
  years: number[];
  domains: string[];
  types: string[];
} {
  const years = [...new Set(entries.map((e) => e.data.year))].sort((a, b) => b - a);
  const domains = [...new Set(entries.flatMap((e) => e.data.domains))].sort();
  const types = [...new Set(entries.map((e) => e.data.type))].sort();
  return { years, domains, types };
}
