# Phased Implementation Plan (`TASKS.md`)

**Project:** Personal Academic Research Hub (`senmao.org` — Repository: `smtian/senmao_org`)  
**Status:** **Phase 0 — Awaiting Approval (No Code Written Yet)**  
**Phase Alignment:** Identical phases (`Phase 0`–`Phase 6`) across `ARCHITECTURE.md` and `TASKS.md`.

---

## Phase 0 — Architecture & Design Sign-Off *(Current Gate)*

No Astro scaffolding, `package.json`, dependencies, or application code will be created until the checklist below is approved.

- [ ] **P0-01** Review & approve all six specification documents (`PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, `ANIMATION.md`, `AGENTS.md`, `TASKS.md`).
- [ ] **P0-02** Select visual direction: **Concept A (*Naturalist Monograph* — Recommended)**, Concept B (*Field Station Cartography*), or Concept C (*Living Archive*).
- [ ] **P0-03** Confirm **Tailwind CSS v4** (`@tailwindcss/vite` + CSS-first `@theme` tokens) vs any alternative preference.
- [ ] **P0-04** Confirm **Lab Federation Pattern**: **Pattern A (Subdomain Federation `<tool>.senmao.org` — Recommended)** vs Pattern B (Worker Path Proxy) vs Pattern C (Monorepo).
- [ ] **P0-05** Confirm **Hosting Target**: **Cloudflare Pages** static `dist/` now (portable to Workers Static Assets via `wrangler.jsonc` later) vs starting directly on Workers Static Assets.
- [ ] **P0-06** Confirm **CV PDF Maintenance Mode**: Option 1 (CI-compiled **Typst** PDF from `src/data/cv.yaml`) vs Option 2 (manual LaTeX/Typst export committed to `public/cv/cv.pdf`).
- [ ] **P0-07** Confirm **Initial Content Strategy**: Start Phase 1–2 with clearly flagged typed sample fixtures (`isSampleFixture: true`) while gathering real bio/publications/tools, or provide initial real content immediately.

**Exit Criteria:** Written user approval of P0-02 through P0-07.

---

## Phase 1 — Foundation, Design System & Static Pipeline

*Goal: Stand up the minimal, zero-backend Astro + TypeScript + Tailwind v4 foundation with verified CI and security headers.*

- [ ] **P1-01** Initialize Astro (latest stable v6/v7, `output: 'static'`) with `pnpm`, strict `tsconfig.json`, and `@tailwindcss/vite` in `astro.config.mjs`. *(Depends on: Phase 0)*
- [ ] **P1-02** Install and configure self-hosted fonts (`@fontsource-variable/newsreader`, `@fontsource-variable/source-sans-3`, `@fontsource/ibm-plex-mono`) and create `src/styles/tokens.css` (Concept A `@theme` palette, type scale, easing tokens) + `src/styles/global.css`. *(Depends on: P1-01)*
- [ ] **P1-03** Create `src/config/site.ts` (centralized identity, domain, nav items, academic profiles, calendar booking URL placeholder, CV PDF metadata). *(Depends on: P1-01)*
- [ ] **P1-04** Define Astro Content Layer schemas in `src/content.config.ts` (`blog`, `research`, `publications`, `lab`) using `glob()` / `file()` loaders, Zod v4, and `entry.id`. *(Depends on: P1-01)*
- [ ] **P1-05** Build `BaseLayout.astro`, `Header.astro` (single-row hairline nav + accessible mobile drawer), `Footer.astro`, `MotionToggle.astro` shell, `SeoHead.astro`, `src/lib/seo.ts` (JSON-LD builders), and `404.astro`. *(Depends on: P1-02, P1-03)*
- [ ] **P1-06** Add `public/_headers`, `public/_redirects`, `public/robots.txt`, `public/favicon.svg`, and configure `@astrojs/sitemap`. *(Depends on: P1-01)*
- [ ] **P1-07** Set up `.github/workflows/ci.yml` (`pnpm astro check`, `pnpm tsc --noEmit`, `pnpm build`) and document Cloudflare Pages Git integration settings. *(Depends on: P1-01)*

**Exit Criteria:** Clean `pnpm astro check && pnpm tsc --noEmit && pnpm build` passing in CI; zero third-party font/script requests; placeholder shell scores Lighthouse ≥ 98.

---

## Phase 2 — Core Academic Pages & Content Engine

*Goal: Deliver complete, readable, high-contrast academic pages with static inline SVG visuals before layering WebGL or GSAP.*

- [ ] **P2-01** Create clearly labeled sample fixtures (`isSampleFixture: true`) for `publications`, `research`, and `src/data/cv.yaml` exercising every badge, domain, and edge case. *(Depends on: P1-04)*
- [ ] **P2-02** Build static inline SVG scientific plates (`src/components/svg/DnaFallback.astro`, `EcoScalePlates.astro`, `ProteinNetFallback.astro`) honoring Concept A palette and ink-engraved restraint. *(Depends on: P1-02)*
- [ ] **P2-03** Assemble Home (`/`) layout: Hero intro + `DnaFallback`, research themes overview, static 4-scale Ecosystem-to-Genome structure, static Protein Family Network container, and curated highlights rows. *(Depends on: P1-05, P2-01, P2-02)*
- [ ] **P2-04** Build `/research` and `/research/[id]` monograph templates resolving cross-linked publications and Lab tools by ID. *(Depends on: P2-01)*
- [ ] **P2-05** Build `src/lib/bibtex.ts`, `src/lib/publications.ts`, `PublicationRow.astro`, and `/publications` with instant zero-backend filters (year, domain, type, author role, text search), URL query-string sync, expandable `Takeaway`/`Abstract`, one-click BibTeX/citation copy, and Google Scholar / `ScholarlyArticle` metadata. *(Depends on: P2-01)*
- [ ] **P2-06** Build `/cv` HTML dossier (auto-synced with `publications` and `lab`), `src/styles/print.css` (`@media print`), versioned PDF download bar (date + file size), and optional Typst CI job if Option 1 selected in P0-06. *(Depends on: P2-01)*
- [ ] **P2-07** Build `CalendarFacade.astro` (privacy-first click-to-load Google Calendar iframe + direct fallback link) and `/contact` with meeting categories, timezone clarity, etiquette notes, and academic profile links. *(Depends on: P1-05)*

**Exit Criteria:** Every core academic route works cleanly with **zero JS** (except progressive enhancements like filter/copy/facade); zero broken internal links; `/cv` prints cleanly to PDF from browser.

---

## Phase 3 — Academic Blog, MDX & KaTeX Publishing

*Goal: Enable effortless long-form computational biology writing with build-time math, earthy syntax highlighting, and RSS syndication.*

- [ ] **P3-01** Install and configure `@astrojs/mdx`, `remark-math`, and `rehype-katex` in `astro.config.mjs` with build-time math compilation. *(Depends on: P1-01)*
- [ ] **P3-02** Configure self-hosted KaTeX CSS/woff2 loaded **conditionally** in `ProseLayout.astro` only when `hasMath === true` (zero KB on non-math pages), plus horizontal scroll wrappers on display equations. *(Depends on: P3-01)*
- [ ] **P3-03** Configure Shiki light earthy syntax theme (supporting Python, R, Bash, Snakemake, Nextflow, Rust, SQL, TS) and add lightweight copy-code enhancement. *(Depends on: P3-01)*
- [ ] **P3-04** Build `ProseLayout.astro`, `/blog`, `/blog/[id]` with sticky desktop Table of Contents, numbered footnote back-links, reading time helper (`src/lib/reading-time.ts`), tag filtering, and `draft: true` exclusion. *(Depends on: P3-02, P3-03)*
- [ ] **P3-05** Implement `/rss.xml` (`src/pages/rss.xml.ts`) excluding drafts and emitting clean absolute URLs. *(Depends on: P3-04)*
- [ ] **P3-06** Author 2 clearly labeled `[Sample Post]` MDX essays demonstrating inline/display KaTeX equations, scientific code blocks, footnotes, taxonomic italics, and ToC navigation. *(Depends on: P3-04)*

**Exit Criteria:** Math renders statically at build time with zero KaTeX JS; non-math routes do not reference KaTeX assets; RSS feed validates cleanly; mobile equations scroll cleanly without widening page layout.

---

## Phase 4 — Lab Portal & Independent Application Federation

*Goal: Deliver the `/lab` research software portal decoupled cleanly from independently hosted tool repositories.*

- [ ] **P4-01** Author `public/shared/tokens.css` exporting Concept A custom properties for optional import by standalone `<tool>.senmao.org` web apps. *(Depends on: P1-02)*
- [ ] **P4-02** Create clearly labeled sample Lab registry entries (`src/content/lab/*.mdx`) covering `Active`, `Beta`, `Prototype`, `Archived` statuses and `Client-Side / WebAssembly`, `Static SPA`, `External Compute`, `CLI / Library` runtime types. *(Depends on: P1-04)*
- [ ] **P4-03** Build `LabToolRow.astro`, `/lab` portal (status & runtime filters), and `/lab/[id]` specification/launch page with `SoftwareApplication` JSON-LD, companion paper link, and one-click citation copy. *(Depends on: P4-02)*
- [ ] **P4-04** Verify Home highlights and `/cv` software section automatically reflect `lab` collection entries. *(Depends on: P4-03, P2-06)*
- [ ] **P4-05** Document standalone tool onboarding & Cloudflare DNS CNAME subdomain setup playbook (`<tool>.senmao.org`) inside `/lab` maintainer docs or `AGENTS.md` appendix. *(Depends on: P4-01)*

**Exit Criteria:** `/lab` and `/lab/[id]` build with zero runtime external API calls; tool status/runtime filtering works smoothly; CORS header on `/shared/tokens.css` verified in `public/_headers`.

---

## Phase 5 — Scientific Visualizations & Scroll Choreography

*Goal: Progressively enhance the Home SVG plates with scientifically accurate, strictly budgeted, fully disposable interactive visualizations.*

- [ ] **P5-01** Implement `src/lib/motion.ts` global motion governor (`prefers-reduced-motion`, `localStorage` user pause toggle, `saveData`, DPR cap, WebGL2 probe, `IntersectionObserver`, `visibilitychange`) and wire up `MotionToggle.astro`. *(Depends on: P2-03)*
- [ ] **P5-02** Build `src/visualizations/dna-helix.ts` (lazy-loaded Three.js B-DNA double helix: `10.5 bp/turn`, `~140°` groove offset, matte `TubeGeometry` backbones, `InstancedMesh` base pairs, fog fading into `#F8F6F1`, damped subtle pointer tilt, context-loss fallback, explicit `.destroy()`). Verify **max 1 WebGL context**. *(Depends on: P5-01)*
- [ ] **P5-03** Build `src/visualizations/eco-journey.ts` (lazy-loaded GSAP + ScrollTrigger inside `gsap.matchMedia()` for `>= 1024px` driving 4-scale transitions and live logarithmic scale bar `10⁴ m` → `10⁻¹⁰ m`; stacked static plates on mobile). *(Depends on: P5-01, P2-02)*
- [ ] **P5-04** Create deterministic `src/data/protein-network.json` (`55–75` nodes, `100–135` edges, bridge nodes) and build `src/visualizations/protein-network.ts` (DPR-scaled Canvas2D, gentle ambient drift, hover/click cluster isolation) synchronized with accessible DOM cluster buttons and `aria-live="polite"` description panel. *(Depends on: P5-01, P2-02)*
- [ ] **P5-05** Audit bundle split confirming `three` and `gsap` load **only** dynamically on `/` post-LCP and are absent from all other routes. *(Depends on: P5-02, P5-03, P5-04)*

**Exit Criteria:** Full visual & behavioral matrix from `ANIMATION.md` §7 passes (standard desktop, mobile, reduced-motion, manual pause, WebGL-disabled, no-JS, background tab pause, teardown leak check).

---

## Phase 6 — Verification, Performance Hardening & Production Launch

*Goal: Validate accessibility, SEO, security headers, real content readiness, and deploy cleanly to production.*

- [ ] **P6-01** Replace all `isSampleFixture: true` entries, placeholder URLs, bio, email, Google Calendar link, and `public/cv/cv.pdf` with owner-supplied production content (verified by CI fixture check returning `0` remaining fixtures). *(Depends on: Author inputs from `PRD.md` §7)*
- [ ] **P6-02** Run Lighthouse CI (Desktop & Mobile) across `/`, `/publications`, `/blog/[id]`, `/lab`, `/cv`, `/contact`; verify targets in `PRD.md` §5.1 (Performance ≥ 95 content / ≥ 90 Home, Accessibility = 100 or ≥ 98, SEO ≥ 95, Best Practices ≥ 95, CLS < 0.05). *(Depends on: Phase 5, P6-01)*
- [ ] **P6-03** Run WCAG 2.2 AA & keyboard-only audit (NVDA/VoiceOver spot check, focus-visible order, touch targets ≥ 44px, contrast re-check, reduced-motion parity). *(Depends on: Phase 5)*
- [ ] **P6-04** Validate JSON-LD graphs (`Person`, `ScholarlyArticle`, `BlogPosting`, `SoftwareApplication`), OpenGraph cards, Highwire/Scholar tags, sitemap, `robots.txt`, and `rss.xml`. *(Depends on: P6-01)*
- [ ] **P6-05** Verify `public/_headers` CSP (confirm Google Calendar iframe loads cleanly **only** after click, zero console CSP violations on all routes, tighten `script-src` hashes if inline scripts exist). *(Depends on: P2-07, Phase 5)*
- [ ] **P6-06** Connect `smtian/senmao_org` to Cloudflare Pages, attach custom domain (`senmao.org`), verify HTTPS/redirects/404 page, and confirm PR preview workflow. *(Depends on: P6-02–P6-05)*
- [ ] **P6-07** Tag `v1.0.0` release in GitHub. *(Depends on: P6-06)*

**Exit Criteria:** Live production site passing all PRD NFRs, zero remaining sample fixtures, clean CI/CD pipeline, and documented maintenance cadence.

---

## Ongoing Maintenance Cadence (Post-Launch)

- **Monthly / As Needed**: Add new papers, preprints, essays, or Lab tools directly via Git PRs (CI validates schemas and previews before merge).
- **Quarterly**: Update dependencies (`pnpm update --interactive`), check link rot (external DOIs, repos, tool subdomains), review Lighthouse score.
- **Semi-Annual / Annual**: Refresh `src/data/cv.yaml` & `public/cv/cv.pdf`, archive completed projects or legacy tools cleanly (`status: 'Archived'`), review Cloudflare Pages vs Workers Static Assets advisory if requirements evolve.
