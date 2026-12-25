import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { dump, load } from 'js-yaml';
import { initSync, parse, type Entry, type Name } from '@retorquere/bibtex-parser';

type PubType = 'journal' | 'preprint' | 'conference' | 'software' | 'chapter' | 'thesis';
type PubStatus = 'published' | 'in-press' | 'preprint' | 'submitted';
type BibtexType = 'article' | 'inproceedings' | 'incollection' | 'phdthesis' | 'mastersthesis' | 'misc' | 'software';

interface PubAuthor {
  name: string;
  family?: string;
  given?: string;
  isSelf: boolean;
  isCoFirst: boolean;
  isCorresponding: boolean;
}

interface PubYaml {
  title: string;
  authors: PubAuthor[];
  year: number;
  month?: number;
  venue: string;
  shortVenue?: string;
  oral?: boolean;
  type: PubType;
  status: PubStatus;
  openAccess: boolean;
  citationKey?: string;
  bibtexType?: BibtexType;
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
  domains: string[];
  takeaway: string;
  abstract?: string;
  pdfUrl?: string;
  preprintUrl?: string;
  codeUrl?: string;
  dataUrl?: string;
  featured: boolean;
  isSampleFixture: boolean;
}

const VALID_BIBTEX_TYPES = new Set<BibtexType>([
  'article',
  'inproceedings',
  'incollection',
  'phdthesis',
  'mastersthesis',
  'misc',
  'software',
]);

const MONTH_MAP = new Map<string, number>([
  ['jan', 1], ['january', 1], ['1', 1], ['01', 1],
  ['feb', 2], ['february', 2], ['2', 2], ['02', 2],
  ['mar', 3], ['march', 3], ['3', 3], ['03', 3],
  ['apr', 4], ['april', 4], ['4', 4], ['04', 4],
  ['may', 5], ['5', 5], ['05', 5],
  ['jun', 6], ['june', 6], ['6', 6], ['06', 6],
  ['jul', 7], ['july', 7], ['7', 7], ['07', 7],
  ['aug', 8], ['august', 8], ['8', 8], ['08', 8],
  ['sep', 9], ['sept', 9], ['september', 9], ['9', 9], ['09', 9],
  ['oct', 10], ['october', 10], ['10', 10],
  ['nov', 11], ['november', 11], ['11', 11],
  ['dec', 12], ['december', 12], ['12', 12],
]);

function parseArgs(argv: string[]): { bibPath: string; dryRun: boolean; outDir: string; selfName: string } {
  let bibPath = '';
  let dryRun = false;
  let outDir = path.join(process.cwd(), 'src', 'content', 'publications');
  let selfName = 'Senmao Tian';

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--out' && argv[i + 1]) {
      outDir = path.resolve(argv[++i]!);
    } else if (arg === '--self-name' && argv[i + 1]) {
      selfName = argv[++i]!;
    } else if (!arg.startsWith('-') && !bibPath) {
      bibPath = path.resolve(arg);
    }
  }

  if (!bibPath) {
    console.error('Usage: pnpm import:bib <path-to.bib> [--dry-run] [--out <dir>] [--self-name "<Full Name>"]');
    process.exit(1);
  }
  return { bibPath, dryRun, outDir, selfName };
}

function asString(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  if (Array.isArray(value)) {
    const parts = value
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter((s) => s.length > 0);
    return parts.length > 0 ? parts.join('; ') : undefined;
  }
  return undefined;
}

function cleanBraces(raw: string): string {
  return raw.replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
}

function isValidUrl(val: string | undefined): val is string {
  if (!val) return false;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function normalizeName(n: Name, selfNameLower: string): PubAuthor {
  const family = n.lastName ? (n.prefix ? `${n.prefix} ${n.lastName}` : n.lastName) : undefined;
  const given = n.firstName;
  const display = n.name ?? [given, family].filter(Boolean).join(' ').trim();
  const normalizedDisplay = display.toLowerCase().replace(/\s+/g, ' ');
  const isSelf = normalizedDisplay === selfNameLower;
  return {
    name: display || 'Unknown Author',
    ...(family ? { family } : {}),
    ...(given ? { given } : {}),
    isSelf,
    isCoFirst: false,
    isCorresponding: false,
  };
}

function inferType(entry: Entry): { type: PubType; status: PubStatus; bibtexType: BibtexType } {
  const rawType = entry.type.toLowerCase();
  const archive = asString(entry.fields.archiveprefix)?.toLowerCase() ?? asString(entry.fields.eprinttype)?.toLowerCase();
  const hasPreprintArchive = archive ? /biorxiv|medrxiv|arxiv|chemrxiv/.test(archive) : false;

  if (rawType === 'article') {
    return {
      type: hasPreprintArchive ? 'preprint' : 'journal',
      status: hasPreprintArchive ? 'preprint' : 'published',
      bibtexType: 'article',
    };
  }
  if (rawType === 'inproceedings' || rawType === 'conference') {
    return { type: 'conference', status: 'published', bibtexType: 'inproceedings' };
  }
  if (rawType === 'incollection' || rawType === 'inbook') {
    return { type: 'chapter', status: 'published', bibtexType: 'incollection' };
  }
  if (rawType === 'phdthesis' || rawType === 'mastersthesis') {
    return {
      type: 'thesis',
      status: 'published',
      bibtexType: rawType === 'mastersthesis' ? 'mastersthesis' : 'phdthesis',
    };
  }
  if (rawType === 'software') {
    return { type: 'software', status: 'published', bibtexType: 'software' };
  }
  return {
    type: hasPreprintArchive ? 'preprint' : 'journal',
    status: hasPreprintArchive ? 'preprint' : 'published',
    bibtexType: VALID_BIBTEX_TYPES.has(rawType as BibtexType) ? (rawType as BibtexType) : 'misc',
  };
}

function slugifyKey(key: string, year: number): string {
  const clean = key
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean || `imported-${year}`;
}

function validateRecord(rec: PubYaml): string[] {
  const errs: string[] = [];
  if (!rec.title || rec.title.trim().length === 0) errs.push('missing title');
  if (!Array.isArray(rec.authors) || rec.authors.length === 0) errs.push('missing authors');
  if (!Number.isInteger(rec.year) || rec.year < 1990 || rec.year > 2100) errs.push(`invalid year: ${rec.year}`);
  if (!rec.venue || rec.venue.trim().length === 0) errs.push('missing venue');
  for (const urlKey of ['url', 'pdfUrl', 'preprintUrl', 'codeUrl', 'dataUrl'] as const) {
    const val = rec[urlKey];
    if (val !== undefined && !isValidUrl(val)) errs.push(`invalid ${urlKey}: ${val}`);
  }
  return errs;
}

function main(): void {
  const { bibPath, dryRun, outDir, selfName } = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(bibPath)) {
    console.error(`[import-bibtex] File not found: ${bibPath}`);
    process.exit(1);
  }

  const wasmPath = fileURLToPath(import.meta.resolve('@retorquere/bibtex-parser/bibtex_parser_bg.wasm'));
  initSync({ module: fs.readFileSync(wasmPath) });

  const rawBib = fs.readFileSync(bibPath, 'utf8');
  const library = parse(rawBib, {
    caseProtection: 'strict',
    sentenceCase: { guess: false },
  });

  if (library.errors.length > 0) {
    console.warn(`[import-bibtex] Parser reported ${library.errors.length} diagnostic(s):`);
    for (const err of library.errors) {
      console.warn(`  - ${err.error}`);
    }
  }

  // Index existing YAML files by citationKey and normalized DOI for incremental merges
  const byKey = new Map<string, { file: string; data: Partial<PubYaml> }>();
  const byDoi = new Map<string, { file: string; data: Partial<PubYaml> }>();
  if (fs.existsSync(outDir)) {
    for (const dirent of fs.readdirSync(outDir, { withFileTypes: true })) {
      if (!dirent.isFile()) continue;
      if (!/\.(ya?ml)$/i.test(dirent.name)) continue;
      const full = path.join(outDir, dirent.name);
      const loaded = load(fs.readFileSync(full, 'utf8'));
      if (!loaded || typeof loaded !== 'object' || Array.isArray(loaded)) continue;
      const data = loaded as Partial<PubYaml>;
      if (typeof data.citationKey === 'string' && data.citationKey.trim()) {
        byKey.set(data.citationKey.trim().toLowerCase(), { file: full, data });
      }
      if (typeof data.doi === 'string' && data.doi.trim()) {
        byDoi.set(data.doi.trim().toLowerCase(), { file: full, data });
      }
    }
  }

  const selfNameLower = selfName.toLowerCase().replace(/\s+/g, ' ');
  let created = 0;
  let updated = 0;
  let failed = 0;

  if (!dryRun) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  for (const entry of library.entries) {
    const f = entry.fields;
    const rawYear = asString(f.year) ?? asString(f.date)?.slice(0, 4) ?? '';
    const yearNum = Number.parseInt(rawYear, 10);
    const rawTitle = asString(entry.verbatim.title) ? cleanBraces(entry.verbatim.title!) : asString(f.title) ?? '';
    const doi = asString(f.doi)?.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').trim();
    const { type, status, bibtexType } = inferType(entry);

    const parsedAuthors = Array.isArray(f.author) ? f.author.map((n) => normalizeName(n, selfNameLower)) : [];
    const booktitle = asString(entry.verbatim.booktitle) ? cleanBraces(entry.verbatim.booktitle!) : asString(f.booktitle);
    const venue =
      (asString(entry.verbatim.journal) ? cleanBraces(entry.verbatim.journal!) : undefined) ??
      asString(f.journal) ??
      asString(f.journaltitle) ??
      booktitle ??
      asString(f.publisher) ??
      asString(f.archiveprefix) ??
      'Unspecified Venue';
    const rawMonth = asString(f.month)?.toLowerCase();
    const month = rawMonth ? MONTH_MAP.get(rawMonth) : undefined;
    const rawUrl = asString(f.url);
    const safeUrl = isValidUrl(rawUrl) ? rawUrl : undefined;
    const editorStr = Array.isArray(f.editor)
      ? f.editor.map((n) => normalizeName(n, '').name).join(', ')
      : asString(f.editor);

    const existingMatch =
      byKey.get(entry.key.trim().toLowerCase()) ??
      (doi ? byDoi.get(doi.toLowerCase()) : undefined);
    const prev = existingMatch?.data;

    // Preserve manual curation flags on existing records; safe defaults on new imports
    const mergedAuthors = parsedAuthors.map((author) => {
      const prevAuthor = prev?.authors?.find(
        (pa) =>
          (pa.family && author.family && pa.family.toLowerCase() === author.family.toLowerCase() &&
            (pa.given ?? '').toLowerCase() === (author.given ?? '').toLowerCase()) ||
          pa.name.toLowerCase() === author.name.toLowerCase()
      );
      if (!prevAuthor) return author;
      return {
        ...author,
        isSelf: prevAuthor.isSelf ?? author.isSelf,
        isCoFirst: prevAuthor.isCoFirst ?? false,
        isCorresponding: prevAuthor.isCorresponding ?? false,
      };
    });

    const record: PubYaml = {
      title: rawTitle,
      authors: mergedAuthors,
      year: Number.isNaN(yearNum) ? 0 : yearNum,
      ...(month ? { month } : prev?.month ? { month: prev.month } : {}),
      venue,
      ...(prev?.shortVenue ? { shortVenue: prev.shortVenue } : {}),
      ...(prev?.oral ? { oral: true } : {}),
      type: prev?.type ?? type,
      status: prev?.status ?? status,
      // Blocking invariant: never default openAccess to true
      openAccess: prev?.openAccess ?? false,
      citationKey: entry.key,
      bibtexType: prev?.bibtexType ?? bibtexType,
      ...(asString(f.volume) ? { volume: asString(f.volume) } : prev?.volume ? { volume: prev.volume } : {}),
      ...(asString(f.number) ? { issue: asString(f.number) } : prev?.issue ? { issue: prev.issue } : {}),
      ...(asString(f.pages) ? { pages: asString(f.pages) } : prev?.pages ? { pages: prev.pages } : {}),
      ...(asString(f.publisher) ? { publisher: asString(f.publisher) } : prev?.publisher ? { publisher: prev.publisher } : {}),
      ...(booktitle ? { booktitle } : prev?.booktitle ? { booktitle: prev.booktitle } : {}),
      ...(editorStr ? { editor: editorStr } : prev?.editor ? { editor: prev.editor } : {}),
      ...(asString(f.eprint) ? { eprint: asString(f.eprint) } : prev?.eprint ? { eprint: prev.eprint } : {}),
      ...(asString(f.archiveprefix) ? { archivePrefix: asString(f.archiveprefix) } : prev?.archivePrefix ? { archivePrefix: prev.archivePrefix } : {}),
      ...(asString(f.issn) ? { issn: asString(f.issn) } : prev?.issn ? { issn: prev.issn } : {}),
      ...(asString(f.isbn) ? { isbn: asString(f.isbn) } : prev?.isbn ? { isbn: prev.isbn } : {}),
      ...(safeUrl ? { url: safeUrl } : prev?.url ? { url: prev.url } : {}),
      ...(doi ? { doi } : prev?.doi ? { doi: prev.doi } : {}),
      rawBibtex: entry.input.trim(),
      domains: Array.isArray(prev?.domains) ? prev.domains : [],
      takeaway: prev?.takeaway ?? '',
      ...(asString(f.abstract) ? { abstract: asString(f.abstract) } : prev?.abstract ? { abstract: prev.abstract } : {}),
      ...(prev?.pdfUrl ? { pdfUrl: prev.pdfUrl } : {}),
      ...(prev?.preprintUrl ? { preprintUrl: prev.preprintUrl } : {}),
      ...(prev?.codeUrl ? { codeUrl: prev.codeUrl } : {}),
      ...(prev?.dataUrl ? { dataUrl: prev.dataUrl } : {}),
      featured: prev?.featured ?? false,
      isSampleFixture: prev?.isSampleFixture ?? false,
    };

    const validationErrors = validateRecord(record);
    if (validationErrors.length > 0) {
      failed++;
      console.error(`[import-bibtex] SKIP ${entry.key}: ${validationErrors.join(', ')}`);
      continue;
    }

    const targetFile = existingMatch?.file ?? path.join(outDir, `${slugifyKey(entry.key, record.year)}.yaml`);
    const relTarget = path.relative(process.cwd(), targetFile);

    if (existingMatch) {
      updated++;
      console.log(`[import-bibtex] ${dryRun ? 'DRY-RUN UPDATE' : 'UPDATE'} ${relTarget} (key=${entry.key}, openAccess=${record.openAccess}, preserved domains=[${record.domains.join(', ')}], takeaway=${prev?.takeaway ? 'preserved' : 'default'})`);
    } else {
      created++;
      console.log(`[import-bibtex] ${dryRun ? 'DRY-RUN CREATE' : 'CREATE'} ${relTarget} (key=${entry.key}, openAccess=${record.openAccess}, isSampleFixture=${record.isSampleFixture})`);
    }

    if (!dryRun) {
      const yamlOut = dump(record, { lineWidth: 110, noRefs: true });
      fs.writeFileSync(targetFile, yamlOut, 'utf8');
    }
  }

  console.log(`[import-bibtex] Summary: ${created} created, ${updated} updated, ${failed} skipped (${dryRun ? 'dry-run' : 'written'}).`);
  if (failed > 0) process.exit(1);
}

main();
