import fs from 'node:fs';
import path from 'node:path';

const srcDir = path.join(process.cwd(), 'node_modules', 'katex', 'dist');
const dstDir = path.join(process.cwd(), 'public', 'katex');

if (!fs.existsSync(srcDir)) {
  console.error('[sync-katex] node_modules/katex/dist not found.');
  process.exit(1);
}

fs.rmSync(dstDir, { recursive: true, force: true });
fs.mkdirSync(path.join(dstDir, 'fonts'), { recursive: true });
fs.copyFileSync(path.join(srcDir, 'katex.min.css'), path.join(dstDir, 'katex.min.css'));

for (const file of fs.readdirSync(path.join(srcDir, 'fonts'))) {
  if (file.endsWith('.woff2')) {
    fs.copyFileSync(path.join(srcDir, 'fonts', file), path.join(dstDir, 'fonts', file));
  }
}

console.log('[sync-katex] Synced katex.min.css and .woff2 fonts to public/katex/.');
