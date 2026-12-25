import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, lstatSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { parse } from 'parse5';
import { init, parse as imports } from 'es-module-lexer';
import { siteConfig } from '../src/config/site.ts';

const origin = siteConfig.siteUrl;
const errors = [];
const check = (ok, message) => { if (!ok) errors.push(message); };
const read = path => readFileSync('dist/' + path);
const files = new Set(readdirSync('dist', {recursive:true}).filter(path => {
  const stat = lstatSync('dist/' + path);
  assert(!stat.isSymbolicLink(), 'Unexpected symlink ' + path);
  return stat.isFile();
}));
const sensitive = /(^|\/)(\.env(?:\..*)?|\.dev\.vars.*|\.git|.*\.(?:sw[op]|pem|key|p12|pdf|bak|log)|.*~)$/i;
const secret = /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|(?:gh[pousr]_|github_pat_)[a-zA-Z0-9_]{30,}|(?:CLOUDFLARE_API_TOKEN|api[_-]?key|password)\s*[:=]\s*["']?[\w-]{20,}/i;
const git = (...args) => execFileSync('git',args,{maxBuffer:32*1024*1024});
for (const path of git('ls-files','--cached','--others','--exclude-standard','-z').toString().split('\0').filter(Boolean)) {
  check(!sensitive.test(path) || path === '.env.example', 'Tracked private file: ' + path);
  if (/\.(?:js|mjs|ts|astro|mdx?|css|ya?ml|jsonc?|toml|env)$/i.test(path)) {
    check(!secret.test(readFileSync(path,'utf8')), 'Possible credential in ' + path);
  }
}
if (process.argv.includes('--history')) {
  const seen = new Set();
  for (const line of git('rev-list','--objects','--all').toString().split('\n')) {
    const [oid, ...parts] = line.split(' ');
    if (!parts.length || seen.has(oid)) continue;
    seen.add(oid);
    if (git('cat-file','-t',oid).toString().trim() !== 'blob') continue;
    const path = parts.join(' ');
    if (sensitive.test(path)) console.warn('Historical private filename (review):',path,oid.slice(0,8));
    check(!secret.test(git('cat-file','blob',oid).toString()), 'Historical secret candidate: ' + oid.slice(0,8));
  }
}
const urls = new Map();
const references = [];
const toPath = url => decodeURIComponent(url.pathname.slice(1)) + (url.pathname.endsWith('/') ? 'index.html' : '');
const size = file => gzipSync(read(file)).length;
function* elements(node) {
  if (node.tagName) yield node;
  for (const child of node.childNodes ?? []) yield* elements(child);
}
function initialJs(file, seen) {
  if (seen.has(file)) return;
  seen.add(file);
  for (const imp of imports(read(file).toString())[0]) {
    if (!imp.specifier) continue;
    const path = toPath(new URL(imp.specifier, origin + '/' + file));
    check(files.has(path), 'Missing JS dependency: ' + path);
    if (imp.type === 'static' && files.has(path)) initialJs(path, seen);
  }
}
await init();
// Avoid silently ignoring transitive dependencies after lexer upgrades.
const probe = imports("import './a.js'; import('./b.js')")[0];
assert.deepEqual(probe.map(i => [i.specifier,i.type]), [['./a.js','static'],['./b.js','dynamic']]);
const sitemap = read('sitemap-0.xml').toString();
const locations = new Set([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]));
assert(read('robots.txt').toString().includes('Sitemap: ' + origin + '/sitemap-index.xml'));
assert(read('sitemap-index.xml').toString().includes(origin + '/sitemap-0.xml'));
assert(read('rss.xml').toString().includes('<rss'));
for (const file of ['_headers','_redirects','404.html']) assert(files.has(file), 'Missing ' + file);
const headers = read('_headers').toString();
assert(headers.includes("script-src 'self';") && headers.includes("frame-src https://calendar.google.com;"));
assert(/\/_astro\/\*\s+Cache-Control: public, max-age=31536000, immutable/.test(headers));
const cover = read('og/default.png');
assert(cover.readUInt32BE(16) === 1200 && cover.readUInt32BE(20) === 630);
for (const file of files) {
  check(!sensitive.test(file) && !/(^|\/)\.|\.map$|(^|\/)sample-/.test(file), 'Unexpected asset: ' + file);
  if (/\.(?:html|js|xml|json|txt|css|svg)$/.test(file)) {
    check(!secret.test(read(file).toString()), 'Possible credential in ' + file);
  }
  if (!file.endsWith('.html')) continue;
  const html = read(file).toString();
  const route = '/' + file.replace(/index\.html$/, '');
  const url = origin + route;
  const tree = [...elements(parse(html))];
  const attrs = tree.map(el => Object.fromEntries(el.attrs.map(a => [a.name,a.value])));
  urls.set(file, new Set(attrs.map(a => a.id).filter(Boolean)));
  const meta = key => attrs.find(a => a.name === key || a.property === key)?.content;
  const canonical = attrs.filter(a => a.rel === 'canonical');
  const notFound = file === '404.html';
  const noindex = notFound || (route === '/blog/' && !attrs.some(a => 'data-blog-item' in a));
  check(noindex === Boolean(meta('robots')?.includes('noindex')), route + ' incorrect index policy');
  check(notFound ? !canonical.length : canonical.length === 1 && canonical[0].href === url && meta('og:url') === url, route + ' canonical mismatch');
  check(locations.delete(url) === !noindex, route + ' sitemap mismatch');
  check(tree.filter(el => el.tagName === 'h1').length === 1 && tree.some(el => el.tagName === 'title') &&
    meta('description') && meta('og:title') && meta('og:image') === origin + '/og/default.png' &&
    meta('twitter:image') === meta('og:image'), route + ' missing metadata');
  check(!/sample-|SAMPLE_PLACEHOLDER|isSample(?:Profile|Fixture)|\[Pending review\]|Phase [0-9]|localhost:\d|127\.0\.0\.1:|@institution\.example|GPA:|IELTS:/i.test(html), route + ' placeholder or private text');
  const scripts = new Set();
  const types = new Set();
  for (const [i,el] of tree.entries()) {
    const a = attrs[i];
    if (el.tagName === 'script' && a.type === 'application/ld+json') {
      const data = JSON.parse(el.childNodes[0].value);
      for (const entry of [data].flat()) {
        types.add(entry['@type']);
        if (route === '/publications/' && entry['@type'] === 'ItemList') {
          const articles = attrs.filter(a => 'data-pub-item' in a);
          check(entry.itemListElement.length === articles.length, 'Publication JSON-LD count mismatch');
          for (const {item} of entry.itemListElement) {
            check(item['@type'] === 'ScholarlyArticle' && item.headline &&
              item.author.some(author => author['@id'] === origin + '/#person'),
              'Invalid publication metadata: ' + item.headline);
          }
        }
        if (entry['@type'] === 'Person') check(entry['@id'] === origin + '/#person', 'Incorrect Person ID');
      }
    }
    if (el.tagName === 'script' && !a.src) check(a.type === 'application/ld+json', route + ' inline script');
    for (const target of [a.href, a.src, ...(a.srcset?.split(',').map(t => t.trim().split(/\s+/)[0]) ?? [])]) {
      if (!target) continue;
      const dest = new URL(target,url);
      if (dest.origin !== origin) {
        check((el.tagName === 'a' && ['https:', 'mailto:'].includes(dest.protocol)) ||
          (el.tagName === 'img' && dest.protocol === 'https:'), route + ' unexpected external resource: ' + dest.host);
        continue;
      }
      const path = toPath(dest);
      references.push({file,path,hash:decodeURIComponent(dest.hash.slice(1))});
      if (el.tagName === 'script' || a.rel === 'modulepreload') initialJs(path,scripts);
    }
  }
  const required = route === '/' ? 'Person' : route === '/publications/' ? 'ItemList' :
    /^\/blog\/.+/.test(route) ? 'BlogPosting' : /^\/lab\/.+/.test(route) ? 'SoftwareApplication' : 'BreadcrumbList';
  check(notFound || types.has(required), route + ' missing JSON-LD ' + required);
  const js = [...scripts].reduce((total,path) => total + size(path),0);
  check(js < (route === '/' ? 15000 : 6000), route + ' initial JS exceeds budget');
  console.log(route, js, 'bytes initial JS gzip');
}
check(!locations.size, 'Unexpected sitemap URLs: ' + [...locations].join(', '));
for (const {file,path,hash} of references) {
  check(files.has(path) && (!hash || urls.get(path)?.has(hash)), 'Broken link from ' + file + ' to ' + path + '#' + hash);
}
for (const [pattern, limit] of [[/\/dna-helix\..*js$/,150], [/\/eco-journey\..*js$/,50], [/\/BaseLayout\..*css$/,12]]) {
  const matches = [...files].filter(file => pattern.test(file));
  const bytes = matches.reduce((sum,file) => sum + size(file),0);
  console.log(pattern,bytes,'bytes gzip');
  check(matches.length && bytes < limit*1024, 'Missing or oversized bundle: ' + pattern);
}
if (errors.length) throw Error(errors.join('\n'));
console.log('Checked',urls.size,'pages and',files.size,'assets');
