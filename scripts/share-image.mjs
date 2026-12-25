// Render the existing inline helix and local variable fonts. Run after pnpm build.
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { siteConfig } from '../src/config/site.ts';

const svg = readFileSync('dist/index.html', 'utf8').match(/<svg[^>]*id="dna-fallback-svg"[\s\S]*?<\/svg>/)?.[0];
if (!svg) throw new Error('Build the homepage with the DNA fallback before generating the cover.');
function font(family) {
  const file = readdirSync('dist/_astro').find(name => name.startsWith(family + '-latin-wght-normal.') && name.endsWith('.woff2'));
  const data = readFileSync('dist/_astro/' + file).toString('base64');
  return `@font-face{font-family:${family};src:url(data:font/woff2;base64,${data});font-weight:100 900}`;
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage({viewport:{width:1200,height:630}});
  await page.setContent(`<style>
    ${font('manrope')} ${font('inter')} ${font('jetbrains-mono')}
    body{margin:0;background:#08090B;color:#F5F5F7;font:26px inter}
    main{position:absolute;left:76px;top:69px}
    header,footer{font:21px jetbrains-mono;color:#A6D8DC;letter-spacing:.05em}
    header:before{content:"";display:inline-block;border-radius:50%;background:#DEC088;width:11px;height:11px;margin-right:16px}
    h1{font:500 94px/1.1 manrope;letter-spacing:-5px;margin:108px 0 22px}
    p{font:400 36px/1.3 manrope;letter-spacing:-1px;color:#A6D8DC;margin:0 0 62px}
    footer{color:#F5F5F7;font-size:18px;letter-spacing:0;line-height:1.7}
    svg{position:absolute;right:-8px;width:566px;top:16px;filter:brightness(1.3)}
  </style>${svg}<main><header></header><h1></h1>
    <p>Microbial Genomics<br>&amp; Computational Biology</p>
    <footer>PhD Student · Big Data Biology Lab<br>Queensland University of Technology</footer></main>`);
  await page.evaluate(({authorName,siteUrl}) => {
    document.querySelector('header').textContent = new URL(siteUrl).host;
    document.querySelector('h1').textContent = authorName;
    return document.fonts.ready;
  }, siteConfig);
  mkdirSync('public/og', {recursive:true});
  await page.screenshot({path:'public/og/default.png'});
} finally {
  await browser.close();
}
