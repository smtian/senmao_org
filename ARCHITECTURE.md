# Technical Architecture & Evaluation (`ARCHITECTURE.md`)

**Project:** Personal Academic Research Hub (`senmao.org` — Repository: `smtian/senmao_org`)  
**Status:** Draft for Approval (Phase 0 — Pre-Implementation)  
**Target Environment:** Node.js `>=22.12`, `pnpm`, Static Output (`output: 'static'`)

---

## 1. Critical Architecture Evaluation (Requested Stack Analysis)

Every layer of the requested technical stack was evaluated for **longevity (5–10 years)**, **bundle efficiency**, **static-first purity**, **scientific capability**, and **2026 ecosystem compatibility**.

| Layer | Requested Choice | Strengths | Risks & Trade-offs | Architectural Decision |
| :--- | :--- | :--- | :--- | :--- |
| **Framework** | Astro (v6/v7 line) | Zero JS by default; Content Layer API with Zod v4 validation; native MDX & Shiki; built-in Vite pipeline; long-term Cloudflare stewardship. | Legacy tutorials reference deprecated `src/content/config.ts` and `entry.slug` (removed in v6+); adding React adds ~45 KB overhead unnecessarily. | **Use Astro v6/v7 `output: 'static'`** with Content Layer (`src/content.config.ts`, `entry.id`) and **vanilla TypeScript islands / Web Components** (no React/Vue on core site). |
| **Language** | TypeScript | Strong contracts across content schemas, visualizations, filters, and CV data; catches drift over years of edits. | Loose configs weaken guarantees. | Enable `strict: true`, run `astro check && tsc --noEmit` in CI. |
| **Styling** | Tailwind CSS | Fast layout utilities + design-token discipline. | Deprecated `@astrojs/tailwind` plugin and `tailwind.config.js` belong to Tailwind v3; careless utility bloat hurts maintainability. | **Use Tailwind CSS v4 via `@tailwindcss/vite`** and CSS-first `@theme` tokens in `src/styles/tokens.css`, plus tiny semantic utility classes for prose/editorial components. |
| **3D Graphics** | Three.js | Unmatched ecosystem for matte 3D tubes, `InstancedMesh`, custom lighting, fog, and B-DNA helical precision. | Large bundle (~140–170 KB gzipped) if eagerly loaded; multiple WebGL contexts crash mobile Safari and drain batteries. | **Hard cap: max 1 active WebGL context per page**, dedicated exclusively to the Hero 3D B-DNA helix. Lazy-load `three` post-LCP & gated on capability + reduced-motion. |
| **Scroll Motion** | GSAP + ScrollTrigger | Industry-standard scrubbed timelines and `gsap.matchMedia()` cleanup; **100% free standard license** (including plugins) since April 2025. | Heavy scroll-jacking destroys academic reading UX and breaks anchor links / mobile scroll physics. | **Use GSAP + ScrollTrigger strictly for the desktop Ecosystem-to-Genome section** inside `gsap.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)')`. Zero scroll-jacking; CSS transitions handle all UI micro-motion. |
| **Diagrams / Networks** | Hybrid (not specified) | Right rendering tier per visual cuts JS, sharpens vector lines, and guarantees clean fallbacks. | Pure WebGL for everything wastes GPU; pure SVG for 3D DNA loses rotational depth. | **Option A (Recommended): Hybrid Tiered Stack** — Three.js (Hero DNA) + Layered SVG/Canvas2D (Ecosystem-to-Genome) + DPR-scaled Canvas2D (Protein Family Network) + Inline SVG fallbacks everywhere. |
| **Blog & Math** | Markdown/MDX + KaTeX | Pure text longevity; zero runtime math parser JS; crisp vector typesetting; Git diff friendly. | KaTeX CSS + woff2 fonts (~60–90 KB) slow pages that have no equations if loaded globally. | Use `@astrojs/mdx`, `remark-math`, and `rehype-katex` at **build time**; set `hasMath: true` (or auto-detect math nodes) to load self-hosted KaTeX CSS **conditionally** only on math pages. |
| **Scheduling** | Google Calendar Appointment Scheduling | Zero backend, automatic timezone conversion, reliable calendar sync, free/Workspace-included. | Eager iframes inject third-party Google cookies/scripts, delay LCP, and clash visually with warm parchment minimalism. | **Privacy-first click-to-load iframe facade** + direct booking link fallback. Zero Google network requests on initial load. |
| **Lab Tool Hosting** | Independently deployable apps | Fault isolation, independent language/framework/WASM lifecycles, zero coupling to hub rebuilds. | Path proxying adds Cloudflare Worker routing complexity; monorepo ties dependencies together. | **Pattern A (Recommended): Subdomain Federation + Static Registry** (`<tool>.senmao.org`). See Section 1.2 for full comparison. |
| **Hosting & CI/CD** | GitHub + Cloudflare Pages | Fast global CDN, free tier, PR preview URLs, automatic Git deploys, `_headers`/`_redirects` support. | **2026 Platform Advisory**: Cloudflare now recommends **Workers with Static Assets** for new projects and removed Cloudflare Pages support from the `@astrojs/cloudflare` SSR adapter. | Keep **pure static `dist/` on Cloudflare Pages** (no SSR adapter needed, works cleanly today). Keep deployment config portable so migrating to **Cloudflare Workers Static Assets** requires only a ~10-line `wrangler.jsonc` — zero app code changes. |

### 1.1 WebGL Architecture Decision: Hybrid Tiered vs Unified Persistent Canvas

| Criterion | Option A: 1 Hero WebGL + Canvas2D/SVG Hybrid *(Recommended)* | Option B: Single Unified Persistent Full-Page WebGL Canvas |
| :--- | :--- | :--- |
| **Visual Precision** | Crisp vector typography/isolines in Ecosystem-to-Genome; sharp matte tubes in 3D DNA. | Difficult to match crisp SVG text, accessibility anchors, and line-art clarity inside a single canvas. |
| **Mobile GPU & Battery** | Releases GPU work immediately when Hero scrolls off-screen via `IntersectionObserver`. | Keeps WebGL running continuously across the entire document height. |
| **Accessibility & Fallbacks** | Clean per-section inline SVG & DOM controls; zero dependency between sections. | Single failure or context loss disables every visual on the page simultaneously. |
| **Maintenance** | Independent isolated modules (`dna-helix.ts`, `eco-journey.ts`, `protein-network.ts`). | Tightly coupled global scene graph/shader orchestration across sections. |

### 1.2 Lab Application Federation Decision

| Criterion | Pattern A: Subdomain Federation + Static Registry *(Recommended)* | Pattern B: Cloudflare Worker Path Proxy (`senmao.org/lab/<tool>/`) | Pattern C: Monorepo (`apps/*`) |
| :--- | :--- | :--- | :--- |
| **Deployment Independence** | **Complete** — each tool lives in its own Git repo & Cloudflare/GitHub Pages deploy. | Complete, but requires maintaining proxy routing rules and asset base-path rewrites per tool. | Coupled CI/repo; dependency conflicts between Rust/WASM, Python/Pyodide, Vite, and Next. |
| **Zero-Backend Purity** | **100% static** (DNS CNAME + static registry in `src/content/lab/`). | Requires a Cloudflare Worker proxy layer for routing/headers. | 100% static but heavier repo. |
| **Security & Origin Isolation** | **Best** — separate browser origins prevent a tool bug/XSS or heavy storage quota from affecting `senmao.org`. | Shared origin increases blast radius and CSP complexity. | Depends on deploy target. |
| **URL Aesthetics** | Clean scientific subdomain: `https://<tool>.senmao.org`. | Subpath URL: `https://senmao.org/lab/<tool>/`. | Either. |
| **Visual Cohesion** | Optional import of `https://senmao.org/shared/tokens.css` for consistent parchment/forest palette. | Same. | Shared workspace package. |

**Recommendation:** Adopt **Pattern A (Subdomain Federation + Static Registry)**. Each tool owns its own repo, dependencies, framework (e.g., Vite + WebAssembly, Observable/D3, React, static CLI docs), and deployment pipeline; the hub catalogs tools cleanly in `src/content/lab/*.mdx` with zero runtime GitHub API calls.

### 1.3 Cloudflare Hosting 2026 Advisory

Because this hub strictly targets `output: 'static'` without server-side endpoints or the `@astrojs/cloudflare` SSR adapter, **Cloudflare Pages** remains fully functional, simple, and free with GitHub PR previews, `public/_headers`, and `public/_redirects`.

However, following Cloudflare's 2026 consolidation recommending **Workers with Static Assets** for new projects, the repository architecture avoids any Pages-only lock-in. Switching deployment targets at any point requires only adding:

```jsonc
// Optional future wrangler.jsonc (zero Astro source changes required)
{
  "name": "senmao-org",
  "compatibility_date": "2026-12-23",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "404-page"
  }
}
```

---

## 2. High-Level System Architecture

```mermaid
flowchart TD
    Author["Researcher / GitHub Repository (smtian/senmao_org)"] --> CI["GitHub Actions CI (astro check, tsc, build, smoke checks)"]
    CI --> Content["Astro Content Layer (src/content.config.ts + Zod v4)"]
    Content --> Blog["Blog MDX + remark-math + rehype-katex + Shiki"]
    Content --> Research["Research Monographs (MDX)"]
    Content --> Pubs["Publications Data (YAML / JSON)"]
    Content --> LabReg["Lab Tool Registry (MDX)"]
    Data["Site Config & CV YAML (src/config/site.ts, src/data/cv.yaml)"] --> Build["Astro Static Build (Tailwind v4 + Self-Hosted Fonts)"]
    Blog --> Build
    Research --> Build
    Pubs --> Build
    LabReg --> Build
    Build --> Dist["Static Output Bundle (dist/ + _headers + _redirects)"]
    Dist --> CF["Cloudflare Pages Edge CDN (senmao.org)"]

    ToolRepo["Independent Tool Repos (WASM / Static SPA / Docs)"] --> ToolDeploy["Independent Deployments (<tool>.senmao.org)"]
    ToolDeploy -. "Cataloged & Linked (Zero Coupling)" .-> LabReg
    CF -. "Optional shared/tokens.css" .-> ToolDeploy

    Visitor["Visitor Browser"] --> CF
    Visitor -- "On Click Only (Click-to-Load Facade)" --> GCal["Google Calendar Appointment Scheduling"]
    Visitor -- "Launches Tool" --> ToolDeploy
```

---

## 3. Planned Directory & Module Structure

```text
senmao_org/
├── .github/
│   └── workflows/
│       └── ci.yml                 # astro check, tsc, build, link/a11y checks (optional Typst CV job)
├── public/
│   ├── _headers                   # Security (CSP, nosniff, referrer) & asset caching rules
│   ├── _redirects                 # Legacy URL redirects (if any)
│   ├── robots.txt                 # Crawler directives & sitemap reference
│   ├── favicon.svg                # Minimalist botanical/helical favicon
│   ├── cv/
│   │   └── cv.pdf                 # Versioned downloadable CV PDF
│   └── shared/
│       └── tokens.css             # Exported CSS custom properties for independent Lab tools
├── src/
│   ├── config/
│   │   └── site.ts                # Single source of truth: identity, domain, nav, profiles, booking URL
│   ├── content.config.ts          # Astro Content Layer API definitions (glob/file loaders, Zod v4)
│   ├── content/
│   │   ├── blog/                  # Markdown/MDX essays & research notes (KaTeX + Shiki)
│   │   ├── research/              # Research project monograph MDX entries
│   │   ├── publications/          # Structured YAML/JSON publication records (or single file loader)
│   │   └── lab/                   # Independent research tool registry MDX entries
│   ├── data/
│   │   ├── cv.yaml                # Structured web CV source (bio, education, experience, grants, service)
│   │   └── protein-network.json   # Pre-settled deterministic SSN/homology graph data for Home explorer
│   ├── layouts/
│   │   ├── BaseLayout.astro       # Shell, head/SEO, self-hosted fonts, skip-link, header/footer
│   │   └── ProseLayout.astro      # Editorial reading shell (optional ToC rail, conditional KaTeX CSS)
│   ├── pages/
│   │   ├── index.astro            # Home (Hero DNA, Overview, Eco-to-Genome, Protein Network, Highlights)
│   │   ├── 404.astro              # Editorial /404 page
│   │   ├── rss.xml.ts             # Static /rss.xml feed endpoint
│   │   ├── cv.astro               # Structured HTML CV + @media print + PDF download bar
│   │   ├── contact.astro          # Google Calendar facade + academic profiles + etiquette
│   │   ├── publications.astro     # Filterable bibliography + BibTeX export
│   │   ├── research/
│   │   │   ├── index.astro        # Research overview
│   │   │   └── [id].astro         # Individual research project monograph
│   │   ├── blog/
│   │   │   ├── index.astro        # Blog index + tag filter
│   │   │   └── [id].astro         # Blog post (MDX, KaTeX, Shiki, footnotes, ToC)
│   │   └── lab/
│   │       ├── index.astro        # Lab tools portal
│   │       └── [id].astro         # Tool detail / citation / launch page
│   ├── components/
│   │   ├── Header.astro           # Single-row hairline navigation + mobile drawer
│   │   ├── Footer.astro           # Quiet academic footer + motion preference toggle + links
│   │   ├── SeoHead.astro          # Canonical, OG/Twitter, JSON-LD, Highwire/Scholar meta
│   │   ├── PublicationRow.astro   # Card-free editorial publication entry + BibTeX disclosure
│   │   ├── ResearchEntry.astro    # Marginalia project entry
│   │   ├── LabToolRow.astro       # Specimen tool row with status/runtime metadata
│   │   ├── CalendarFacade.astro   # Privacy-first click-to-load Google Calendar iframe
│   │   ├── MotionToggle.astro     # Persistent Pause/Resume ambient motion control
│   │   └── svg/                   # Precision inline SVG static plates & fallbacks
│   │       ├── DnaFallback.astro
│   │       ├── EcoScalePlates.astro
│   │       └── ProteinNetFallback.astro
│   ├── visualizations/            # Lazy-loaded TypeScript canvas/WebGL/GSAP modules
│   │   ├── dna-helix.ts           # Three.js B-DNA double helix (disposable WebGL lifecycle)
│   │   ├── eco-journey.ts         # GSAP ScrollTrigger 4-scale coordinator + Canvas2D layers
│   │   └── protein-network.ts     # DPR-scaled Canvas2D SSN renderer + cluster isolation
│   ├── lib/
│   │   ├── motion.ts              # Global motion governor (reduced-motion, saveData, WebGL2 probe, toggle)
│   │   ├── bibtex.ts              # Deterministic BibTeX & plain-text citation formatter
│   │   ├── publications.ts        # Shared sorting, grouping, filtering helpers
│   │   ├── reading-time.ts        # Word-count / reading-time helper for MDX
│   │   └── seo.ts                 # JSON-LD builders (Person, ScholarlyArticle, BlogPosting, SoftwareApplication)
│   └── styles/
│       ├── tokens.css             # Tailwind CSS v4 @theme tokens & semantic variables
│       ├── global.css             # Base typography, editorial hairlines, focus rings, prose rules
│       └── print.css              # Dedicated @media print stylesheet for /cv
├── astro.config.mjs               # output: 'static', @tailwindcss/vite, @astrojs/mdx, sitemap, remark/rehype
├── tsconfig.json                  # Strict TypeScript config
├── package.json
├── PRD.md
├── DESIGN.md
├── ARCHITECTURE.md
├── ANIMATION.md
├── AGENTS.md
└── TASKS.md
```

---

## 4. Content Layer Schemas (`src/content.config.ts`)

All collections use Astro's **Content Layer API** (`glob()` / `file()` loaders) and **Zod v4** (`astro/zod`) with `entry.id` as the canonical route identifier (never deprecated `entry.slug`).

### 4.1 `blog` Collection (`glob` loader over `./src/content/blog`)
- `title`: `z.string()`
- `description`: `z.string().max(180)`
- `pubDate`: `z.coerce.date()`
- `updatedDate`: `z.coerce.date().optional()`
- `category`: `z.enum(['Research Note', 'Methods', 'Tutorial', 'Essay', 'Field Note'])`
- `tags`: `z.array(z.string()).default([])`
- `hasMath`: `z.boolean().default(false)` *(controls conditional KaTeX CSS inclusion; can also be auto-detected in remark pipeline)*
- `draft`: `z.boolean().default(false)`
- `relatedResearchIds`: `z.array(z.string()).default([])`
- `ogImage`: `z.string().optional()`

### 4.2 `research` Collection (`glob` loader over `./src/content/research`)
- `title`: `z.string()`
- `shortTitle`: `z.string().optional()`
- `summary`: `z.string()`
- `status`: `z.enum(['Active', 'Ongoing', 'Completed', 'Exploratory'])`
- `period`: `z.string()` *(e.g., `"2024–Present"`)*
- `domains`: `z.array(z.enum(['metagenomics', 'microbial-ecology', 'computational-biology', 'protein-families', 'bioinformatics'])).min(1)`
- `order`: `z.number().int().default(100)`
- `featured`: `z.boolean().default(false)`
- `collaborators`: `z.array(z.string()).default([])`
- `funding`: `z.array(z.string()).default([])`
- `repoUrl`: `z.string().url().optional()`
- `dataUrl`: `z.string().url().optional()`
- `relatedPublicationIds`: `z.array(z.string()).default([])`
- `relatedToolIds`: `z.array(z.string()).default([])`

### 4.3 `publications` Collection (`file` or `glob` loader over `./src/content/publications`)
- `title`: `z.string()` *(supports inline italic markdown markers for binomials)*
- `authors`: `z.array(z.object({ name: z.string(), isSelf: z.boolean().default(false), isCoFirst: z.boolean().default(false), isCorresponding: z.boolean().default(false) }))`
- `year`: `z.number().int().min(1990).max(2100)`
- `month`: `z.number().int().min(1).max(12).optional()`
- `venue`: `z.string()` *(journal, conference, or preprint server)*
- `type`: `z.enum(['journal', 'preprint', 'conference', 'software', 'chapter', 'thesis'])`
- `status`: `z.enum(['published', 'in-press', 'preprint', 'submitted']).default('published')`
- `openAccess`: `z.boolean().default(true)`
- `domains`: `z.array(z.string()).default([])`
- `takeaway`: `z.string()` *(1–2 sentence plain-language summary)*
- `abstract`: `z.string().optional()`
- `doi`: `z.string().optional()`
- `pdfUrl`: `z.string().url().optional()`
- `preprintUrl`: `z.string().url().optional()`
- `codeUrl`: `z.string().url().optional()`
- `dataUrl`: `z.string().url().optional()`
- `bibtex`: `z.string().optional()` *(auto-generated via `src/lib/bibtex.ts` if omitted)*
- `featured`: `z.boolean().default(false)`
- `isSampleFixture`: `z.boolean().default(false)` *(enables automated pre-launch check ensuring no sample fixtures ship silently)*

### 4.4 `lab` Collection (`glob` loader over `./src/content/lab`)
- `title`: `z.string()`
- `tagline`: `z.string()`
- `status`: `z.enum(['Active', 'Beta', 'Prototype', 'Archived'])`
- `runtimeType`: `z.enum(['Client-Side / WebAssembly', 'Static SPA', 'External Compute', 'CLI / Library'])`
- `version`: `z.string()`
- `lastUpdated`: `z.coerce.date()`
- `launchUrl`: `z.string().url()` *(e.g., `https://<tool>.senmao.org`)*
- `repoUrl`: `z.string().url()`
- `docsUrl`: `z.string().url().optional()`
- `domains`: `z.array(z.string()).min(1)`
- `license`: `z.string().default('MIT')`
- `paperId`: `z.string().optional()`
- `doi`: `z.string().optional()`
- `citation`: `z.string().optional()`
- `featured`: `z.boolean().default(false)`
- `order`: `z.number().int().default(100)`
- `isSampleFixture`: `z.boolean().default(false)`

### 4.5 `src/config/site.ts` & `src/data/cv.yaml`
- `site.ts`: Centralized configuration for `siteUrl` (`https://senmao.org`), researcher identity, navigation links, social/academic profile URLs (`orcid`, `scholar`, `github`, `email`), Google Calendar appointment URL, meeting etiquette copy, and CV PDF metadata (`lastUpdated`, `filePath`).
- `cv.yaml`: Typed YAML file driving `/cv` (and optional Typst CI compilation to `public/cv/cv.pdf`).

---

## 5. Client Hydration, Bundle & Performance Architecture

### 5.1 Route-by-Route JavaScript Budgets (Gzipped)

| Route | Critical Path JS | Lazy / On-Interaction JS | CSS Notes |
| :--- | :---: | :---: | :--- |
| `/` (Home) | `< 15 KB` (nav, motion toggle, IntersectionObserver boot) | Three.js Hero chunk (~135–160 KB) + GSAP ScrollTrigger (~35 KB) + Protein Network (~8 KB) — **loaded post-LCP & gated on capability** | Base tokens + global CSS (~12–18 KB). Zero KaTeX. |
| `/publications` | `< 6 KB` (URL-synced filters, search, BibTeX copy) | None | Zero KaTeX, zero Three.js/GSAP. |
| `/blog`, `/blog/[id]` | `< 4 KB` (copy-code button, mobile nav, ToC active state) | None | KaTeX CSS/woff2 **only** when `hasMath === true`. |
| `/research`, `/research/[id]` | `< 3 KB` (mobile nav, optional theme filter) | None | Zero KaTeX unless math flag set. |
| `/lab`, `/lab/[id]` | `< 4 KB` (filter controls, copy citation) | None | Zero KaTeX. |
| `/cv` | `< 2 KB` (print button, mobile nav) | None | `print.css` scoped to `media="print"`. |
| `/contact` | `< 3 KB` (calendar click-to-load trigger) | Google Calendar `<iframe>` loaded **only after user click** | Zero eager third-party requests. |

### 5.2 Asset Loading Strategy
- **Self-Hosted Fonts**: `@fontsource-variable/newsreader`, `@fontsource-variable/source-sans-3`, and `@fontsource/ibm-plex-mono` subsetted (`latin`) with `font-display: swap` and preloaded critical display/body woff2 files only.
- **No Blank LCP Boxes**: Every Home visualization ships a crisp inline SVG inside the initial HTML payload so LCP settles rapidly with zero layout shift (`CLS < 0.05`).
- **Build-Time Images**: Use Astro's built-in `astro:assets` optimization (`avif`/`webp`, explicit `width`/`height`, `loading="lazy"` below the fold) for any raster figures or field photography added later.

---

## 6. SEO, Academic Metadata, Security Headers & CI/CD

### 6.1 Structured Data & Scholarly Tags
- **`SeoHead.astro`** emits canonical URL, OpenGraph, Twitter summary card, robots directives, and page-specific JSON-LD graphs constructed cleanly in `src/lib/seo.ts`:
  - `Person` (Home & `/cv`, linking ORCID / Google Scholar / GitHub via `sameAs`)
  - `ScholarlyArticle` (`/publications` catalog / detail entries)
  - `BlogPosting` (`/blog/[id]`)
  - `SoftwareApplication` (`/lab/[id]`)
- **Highwire Press / Google Scholar** (`citation_*` tags) emitted on individual scholarly records or blog research notes where bibliographic metadata applies.

### 6.2 HTTP Security & Caching (`public/_headers`)

```text
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: https:; frame-src https://calendar.google.com; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'

/_astro/*
  Cache-Control: public, max-age=31536000, immutable

/cv/cv.pdf
  Cache-Control: public, max-age=3600, must-revalidate
  Content-Disposition: inline; filename="cv.pdf"

/shared/tokens.css
  Access-Control-Allow-Origin: *
  Cache-Control: public, max-age=86400
```

> *Note on `script-src` & `style-src`*: Astro build emits hashed scripts; verify during Phase 6 hardening whether Astro's inline tiny bootstrap scripts require CSP hashes (`script-src` hashes via Astro CSP support) so `'unsafe-inline'` stays off `script-src`. `style-src 'unsafe-inline'` accommodates KaTeX/dynamic sizing cleanly unless refactored to hashes.

### 6.3 CI/CD & Quality Gates (`.github/workflows/ci.yml`)
1. On every Pull Request and push to `main`:
   - Install dependencies deterministically (`pnpm install --frozen-lockfile`).
   - Run `pnpm astro check` and `pnpm tsc --noEmit`.
   - Run `pnpm build` (Zod validates all Content Layer schemas).
   - Run static smoke checks: broken internal link scan, single-`<h1>` verification, alt-text audit, and fixture warning report.
2. Deployment:
   - **Cloudflare Pages** connected to `smtian/senmao_org` builds `dist/` automatically on push to `main` and publishes isolated preview URLs on every pull request.
   - Optional CI job (if Typst CV Option 1 is selected at Phase 0) compiles `src/data/cv.yaml` → `public/cv/cv.pdf` using pinned Typst CLI prior to Astro build.

---

## 7. Implementation Phases (Aligned with `TASKS.md`)

- **Phase 0** — Architecture & Design Sign-Off *(Current Gate)*
- **Phase 1** — Foundation, Design System & Static Pipeline
- **Phase 2** — Core Academic Pages & Content Engine
- **Phase 3** — Academic Blog, MDX & KaTeX Publishing
- **Phase 4** — Lab Portal & Independent Application Federation
- **Phase 5** — Scientific Visualizations & Scroll Choreography
- **Phase 6** — Verification, Performance Hardening & Production Launch

---

## 8. Cross-References

- Product scope & NFRs: [`PRD.md`](./PRD.md)
- Visual design concepts & tokens: [`DESIGN.md`](./DESIGN.md)
- Visualization internals & fallbacks: [`ANIMATION.md`](./ANIMATION.md)
- Contributor & AI agent rules: [`AGENTS.md`](./AGENTS.md)
- Execution checklist & exit criteria: [`TASKS.md`](./TASKS.md)
