export interface PubAuthor {
  name: string;
  family?: string;
  given?: string;
  isSelf?: boolean;
  isCoFirst?: boolean;
  isCorresponding?: boolean;
}

export interface PublicationRecord {
  title: string;
  authors: PubAuthor[];
  year: number;
  month?: number;
  venue: string;
  type: 'journal' | 'preprint' | 'conference' | 'software' | 'chapter' | 'thesis';
  status: 'published' | 'in-press' | 'preprint' | 'submitted';
  openAccess: boolean;
  citationKey?: string;
  bibtexType?: 'article' | 'inproceedings' | 'incollection' | 'phdthesis' | 'mastersthesis' | 'misc' | 'software';
  volume?: string;
  issue?: string;
  pages?: string;
  publisher?: string;
  booktitle?: string;
  editor?: string;
  eprint?: string;
  archivePrefix?: string;
  issn?: string;
  isbn?: string;
  url?: string;
  doi?: string;
  rawBibtex?: string;
}

const STOPWORDS = new Set(['a', 'an', 'the', 'of', 'in', 'on', 'for', 'and', 'to', 'with', 'from', 'by']);

export function formatAuthorList(authors: PubAuthor[]): string {
  return authors.map((a) => a.name).join(', ');
}

export function formatBibtexAuthors(authors: PubAuthor[]): string {
  return authors
    .map((a) => {
      if (a.family && a.given) return `${a.family}, ${a.given}`;
      return a.name;
    })
    .join(' and ');
}

export function generateCitationKey(pub: Pick<PublicationRecord, 'authors' | 'year' | 'title'>): string {
  const firstAuthor = pub.authors[0];
  const rawSurname = firstAuthor?.family ?? firstAuthor?.name.split(/\s+/).pop() ?? 'Author';
  const surname = rawSurname.replace(/[^A-Za-z0-9]/g, '') || 'Author';
  const cleanTitle = pub.title.replace(/^\[[^\]]+\]\s*/, '');
  const word =
    cleanTitle
      .split(/[^A-Za-z0-9]+/)
      .find((w) => w.length > 1 && !STOPWORDS.has(w.toLowerCase())) ?? 'Work';
  return `${surname}${pub.year}${word.charAt(0).toUpperCase()}${word.slice(1)}`;
}

function defaultBibtexType(type: PublicationRecord['type']): NonNullable<PublicationRecord['bibtexType']> {
  switch (type) {
    case 'journal':
      return 'article';
    case 'conference':
      return 'inproceedings';
    case 'chapter':
      return 'incollection';
    case 'thesis':
      return 'phdthesis';
    case 'software':
      return 'software';
    default:
      return 'misc';
  }
}

export function formatBibtex(pub: PublicationRecord): string {
  if (pub.rawBibtex && pub.rawBibtex.trim().length > 0) {
    const raw = pub.rawBibtex.trim();
    const added = (['doi', 'url'] as const)
      .filter(key => pub[key] && !new RegExp('(?:^|,)\\s*' + key + '\\s*=', 'i').test(raw))
      .map(key => '  ' + key + ' = {' + pub[key] + '}');
    if (!added.length || !/[})]$/.test(raw)) return raw;
    return raw.slice(0, -1).trimEnd().replace(/,$/, '') + ',\n' + added.join(',\n') + '\n' + raw.slice(-1);
  }

  const entryType = pub.bibtexType ?? defaultBibtexType(pub.type);
  const key = pub.citationKey ?? generateCitationKey(pub);
  const fields: Array<[string, string]> = [
    ['author', formatBibtexAuthors(pub.authors)],
    ['title', pub.title],
  ];

  if (entryType === 'inproceedings' || entryType === 'incollection') {
    fields.push(['booktitle', pub.booktitle ?? pub.venue]);
  } else {
    fields.push(['journal', pub.venue]);
  }

  fields.push(['year', String(pub.year)]);
  if (pub.month) fields.push(['month', String(pub.month)]);
  if (pub.volume) fields.push(['volume', pub.volume]);
  if (pub.issue) fields.push(['number', pub.issue]);
  if (pub.pages) fields.push(['pages', pub.pages]);
  if (pub.publisher) fields.push(['publisher', pub.publisher]);
  if (pub.editor) fields.push(['editor', pub.editor]);
  if (pub.eprint) fields.push(['eprint', pub.eprint]);
  if (pub.archivePrefix) fields.push(['archiveprefix', pub.archivePrefix]);
  if (pub.issn) fields.push(['issn', pub.issn]);
  if (pub.isbn) fields.push(['isbn', pub.isbn]);
  if (pub.doi) fields.push(['doi', pub.doi]);
  if (pub.url) fields.push(['url', pub.url]);

  const body = fields.map(([k, v]) => `  ${k} = {${v}}`).join(',\n');
  return `@${entryType}{${key},\n${body}\n}`;
}

export function formatCitationText(pub: PublicationRecord): string {
  const parts: string[] = [];
  parts.push(`${formatAuthorList(pub.authors)} (${pub.year}).`);
  parts.push(`${pub.title}.`);
  const venueParts = [pub.booktitle ?? pub.venue];
  if (pub.volume) {
    venueParts.push(pub.issue ? `${pub.volume}(${pub.issue})` : pub.volume);
  }
  if (pub.pages) venueParts.push(pub.pages.replace(/--/g, '–'));
  parts.push(`${venueParts.join(', ')}.`);
  if (pub.doi) {
    parts.push(`https://doi.org/${pub.doi}`);
  } else if (pub.url) {
    parts.push(pub.url);
  }
  return parts.join(' ');
}
