import fs from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';

const root = process.cwd();
const strict = process.env.STRICT_NO_FIXTURES === 'true';

interface Finding {
  file: string;
  reason: string;
}

const findings: Finding[] = [];

function checkYamlObject(relPath: string, data: unknown): void {
  if (Array.isArray(data)) return data.forEach(item => checkYamlObject(relPath, item));
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const obj = data as Record<string, unknown>;
    if (obj.isSampleFixture === true) {
      findings.push({ file: relPath, reason: 'isSampleFixture: true' });
    }
  }
}

function scanContentDir(collection: string): void {
  const dir = path.join(root, 'src', 'content', collection);
  if (!fs.existsSync(dir)) return;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true, recursive: true })) {
    if (!entry.isFile()) continue;
    const full = path.join(entry.parentPath, entry.name);
    const rel = path.relative(root, full);
    const ext = path.extname(entry.name).toLowerCase();
    const raw = fs.readFileSync(full, 'utf8');

    if (ext === '.md' || ext === '.mdx') {
      const match = raw.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---/);
      if (match?.[1]) {
        checkYamlObject(rel, load(match[1]));
      }
    } else if (ext === '.yaml' || ext === '.yml') {
      checkYamlObject(rel, load(raw));
    } else if (ext === '.json') {
      checkYamlObject(rel, JSON.parse(raw));
    }
  }
}

for (const collection of ['blog', 'research', 'publications', 'lab']) {
  scanContentDir(collection);
}

const cvPath = path.join(root, 'src', 'data', 'cv.yaml');
if (fs.existsSync(cvPath)) {
  checkYamlObject('src/data/cv.yaml', load(fs.readFileSync(cvPath, 'utf8')));
}

const siteConfigPath = path.join(root, 'src', 'config', 'site.ts');
if (fs.existsSync(siteConfigPath)) {
  const raw = fs.readFileSync(siteConfigPath, 'utf8');
  if (/isSampleProfile\s*:\s*true/.test(raw)) {
    findings.push({ file: 'src/config/site.ts', reason: 'isSampleProfile: true' });
  }
}

if (findings.length === 0) {
  console.log('[check-fixtures] OK: 0 sample fixtures remaining.');
  process.exit(0);
}

console.log(`[check-fixtures] Found ${findings.length} sample fixture marker(s):`);
for (const item of findings) {
  console.log(`  - ${item.file} (${item.reason})`);
}

if (strict) {
  console.error('[check-fixtures] FAILED: STRICT_NO_FIXTURES=true blocks production release with sample fixtures.');
  process.exit(1);
}

console.log('[check-fixtures] Non-strict mode: warnings only (use STRICT_NO_FIXTURES=true before production launch).');
