# AI Agent & Contributor Guide (`AGENTS.md`)

**Project:** Personal Academic Research Hub (`senmao.org` — Repository: `smtian/senmao_org`)  
**Audience:** AI coding agents and human contributors maintaining this repository over the long term.

> **Current Phase Notice (Phase 0):** Only specification documents exist right now. Do **not** scaffold Astro, install dependencies, or write application source code until the user explicitly approves the design direction and architecture documented in `DESIGN.md` and `ARCHITECTURE.md`.

---

## 1. Non-Negotiable Project Invariants

Violating any rule below is a blocking regression:

1. **Static-First, Zero Backend/DB**: `astro.config.mjs` must keep `output: 'static'`. Never add server adapters, databases, auth layers, runtime CMS clients, or dynamic contact-form backends.
2. **Editorial Minimalism — Zero SaaS Clichés**: Follow Concept A (*Naturalist Monograph*) in [`DESIGN.md`](./DESIGN.md). No dashboard KPI tiles, excessive gradients, glassmorphism, nested card boxes, pulsing pills, or purple-on-dark aesthetics.
3. **Max 1 Active WebGL Context per Page**: Only the Home Hero 3D B-DNA double helix uses WebGL (`three`). Use layered SVG and DPR-scaled Canvas2D for all other scientific graphics.
4. **First-Class Reduced-Motion & Static Fallbacks**: Every visualization must render a meaningful inline SVG fallback in SSR HTML, honor `prefers-reduced-motion: reduce`, obey the global `MotionToggle` (`src/lib/motion.ts`), and degrade cleanly if WebGL or JS is unavailable.
5. **Privacy-First Third-Party Embeds**: Never embed Google Calendar iframes eagerly, never load Google Fonts from a CDN, and never add cookie-based analytics. Always keep the Google Calendar click-to-load facade and direct link fallback.
6. **Zero Fabricated Scholarly Records**: Never invent realistic-looking personal affiliations, grants, co-authors, DOIs, or publications presented as real. Use explicitly flagged sample fixtures (`isSampleFixture: true`) during development until the owner provides authentic data.
7. **WCAG 2.2 AA Minimum**: Maintain verified contrast ratios (≥ 4.5:1 normal text, ≥ 3:1 large text), visible `:focus-visible` outlines, semantic landmarks, single `<h1>` per page, and full keyboard operability.

---

## 2. Environment & Stack Conventions

- **Runtime & Package Manager**: Node.js `>=22.12`, **`pnpm`** (do not mix `npm` or `yarn` lockfiles).
- **Astro (v6/v7)**:
  - Use **Content Layer API** (`src/content.config.ts`) with `glob()` / `file()` loaders and `astro/zod` (Zod v4).
  - Use **`entry.id`** everywhere — never legacy `entry.slug` or deprecated `src/content/config.ts`.
  - Keep core pages **zero-framework** (Astro components + tiny vanilla TypeScript modules / Web Components). Do **not** add React, Vue, or Svelte unless explicitly approved.
- **TypeScript**: `strict: true`. Avoid `any` and unchecked casts.
- **Tailwind CSS v4**:
  - Integrate exclusively via **`@tailwindcss/vite`** plugin in `astro.config.mjs`.
  - Configure design tokens via CSS-first `@theme` inside `src/styles/tokens.css`.
  - Never install deprecated `@astrojs/tailwind` or create `tailwind.config.js`.
- **MDX & KaTeX**:
  - Compile math at **build time** (`remark-math` + `rehype-katex`). Never load client-side KaTeX/MathJax JS parsers.
  - Include self-hosted KaTeX CSS/woff2 **conditionally** only on pages where `hasMath === true` (or math content is detected).
- **Fonts**: Self-hosted via `@fontsource-variable/newsreader`, `@fontsource-variable/source-sans-3`, and `@fontsource/ibm-plex-mono`. Zero runtime requests to `fonts.googleapis.com`.
- **GSAP**: Use free standard package `gsap` + `gsap/ScrollTrigger` strictly inside `gsap.matchMedia()` for desktop scroll choreography.

---

## 3. Repository Map & Module Boundaries

| Path | Responsibility | Rules |
| :--- | :--- | :--- |
| `src/config/site.ts` | Single source of truth for identity, domain, nav, profiles, Google Calendar URL, CV PDF path. | Never hardcode personal URLs or emails inside components. |
| `src/styles/tokens.css` | Tailwind v4 `@theme` colors, typography, spacing, easing tokens. | Update contrast table in `DESIGN.md` if any color changes. |
| `src/styles/global.css` | Base editorial typography, hairlines, focus rings, prose/KaTeX overflow rules. | Keep lean; no page-specific hacks. |
| `src/styles/print.css` | `@media print` stylesheet for `/cv`. | Hide nav/footer/controls; ensure black-on-white print clarity. |
| `src/content.config.ts` | Content Layer collections (`blog`, `research`, `publications`, `lab`) & Zod schemas. | Every breaking field change updates all fixtures and docs. |
| `src/content/{blog,research,publications,lab}/` | Git-backed scholarly content files. | Validate with `pnpm astro check && pnpm build`. |
| `src/data/` | `cv.yaml` and pre-settled `protein-network.json`. | Deterministic static data; zero runtime network fetches. |
| `src/components/svg/` | Precision inline SVG plates & fallbacks (`DnaFallback`, `EcoScalePlates`, `ProteinNetFallback`). | Must render meaningfully with zero JS. |
| `src/visualizations/` | Lazy-loaded `dna-helix.ts`, `eco-journey.ts`, `protein-network.ts`. | Must obey `src/lib/motion.ts` and export clean `.destroy()` teardown. |
| `src/lib/` | Pure helpers (`motion.ts`, `bibtex.ts`, `publications.ts`, `reading-time.ts`, `seo.ts`). | Zero framework coupling; keep unit-testable where non-trivial. |
| `public/shared/tokens.css` | Public token stylesheet optionally imported by standalone Lab subdomains. | Mirror core Concept A custom properties cleanly. |
| `public/_headers` & `_redirects` | Cloudflare Pages security headers (CSP, caching, CORS for shared tokens). | Verify `frame-src https://calendar.google.com` stays intact. |

---

## 4. Engineering & Visualization Rules

1. **Lazy Imports Only for Heavy Libraries**: Never import `three`, `gsap`, or `ScrollTrigger` at the top level of `BaseLayout.astro`, `global.css`, or shared utility modules. Always dynamically `import()` them inside client scripts gated by `src/lib/motion.ts` and viewport visibility.
2. **Mandatory Lifecycle Cleanup**: Every module in `src/visualizations/` must expose a `.destroy()` method that cancels `requestAnimationFrame`, disconnects `IntersectionObserver` / `ResizeObserver`, removes DOM event listeners, calls `gsap.context().revert()` / `mm.revert()`, and disposes Three.js geometries, materials, textures, and `WebGLRenderer`.
3. **Semantic Tokens Only**: Reference `var(--color-paper)`, `var(--color-ink)`, `var(--color-forest)`, etc., instead of raw hex literals inside `.astro` components.
4. **Scientific Typography**: Apply `tabular-nums` to years, versions, coordinates, and scale bars; wrap long KaTeX display formulas in `overflow-x: auto`; italicize Latin genus/species binomials properly.
5. **Independent Lab Separation**: Never bundle external research tool apps into this repository or call the GitHub REST API from the browser at runtime. Catalog tools strictly through `src/content/lab/*.mdx`.
6. **Pre-Launch Fixture Guard**: Keep `isSampleFixture: true` on any placeholder publication, project, or Lab tool so CI can clearly flag remaining sample data before production cutover.

---

## 5. Content Authoring Playbooks

### Add a Publication
1. Add or append an entry under `src/content/publications/` matching the schema in `src/content.config.ts` (`title`, `authors` with `isSelf: true`, `year`, `venue`, `type`, `status`, `takeaway`, `doi`, links, optional raw `bibtex`).
2. Set `isSampleFixture: false`.
3. Run `pnpm astro check && pnpm build` to verify Zod validation, BibTeX generation, and `/publications` + `/cv` sync.

### Add a Blog Post (with optional KaTeX)
1. Create `src/content/blog/<kebab-id>.mdx`.
2. Fill frontmatter: `title`, `description`, `pubDate`, `category`, `tags`, `hasMath: true` (if the post uses `$...$` or `$$...$$`), `draft: false` when ready.
3. Use fenced code blocks with language identifiers (`python`, `r`, `bash`, `snakemake`, `nextflow`, `rust`, `ts`).
4. Run `pnpm build` and inspect `/blog/<kebab-id>` and `/rss.xml`.

### Add a Research Project
1. Create `src/content/research/<kebab-id>.mdx`.
2. Specify `status`, `period`, `domains`, `summary`, `relatedPublicationIds`, and `relatedToolIds`.
3. Write structured prose covering the biological question, computational approach, and key outputs.

### Register an Independently Deployed Lab Tool
1. Deploy the tool independently from its own repository (recommended: `https://<tool>.senmao.org` via Cloudflare Pages/Workers + CNAME record).
2. *(Optional)* Import `https://senmao.org/shared/tokens.css` inside the tool for palette continuity.
3. Create `src/content/lab/<tool-id>.mdx` with `status`, `runtimeType`, `version`, `lastUpdated`, `launchUrl`, `repoUrl`, `domains`, `license`, and optional `paperId` / `doi` / `citation`.
4. Run `pnpm build` to update `/lab`, `/lab/<tool-id>`, and `/cv` software listings.

---

## 6. Verification Protocol (Once Phase 1+ Implementation Begins)

Run these checks before merging changes or deploying:

```bash
pnpm install --frozen-lockfile
pnpm astro check
pnpm tsc --noEmit
pnpm build
```

Additional mandatory checks for UI/visualization changes (Phases 5–6):
- Verify bundle sizes against route budgets in [`ARCHITECTURE.md`](./ARCHITECTURE.md#51-route-by-route-javascript-budgets-gzipped) (confirm `three` and `gsap` do **not** appear in non-Home bundles and KaTeX CSS does **not** load on non-math routes).
- Test with **`prefers-reduced-motion: reduce`** enabled and with the **Pause motion** toggle active.
- Test with **WebGL disabled** (verify clean inline SVG Hero fallback with zero uncaught errors).
- Test keyboard navigation (`Tab`, `Enter`, `Escape`, Arrow keys), single `<h1>`, color contrast, and Lighthouse Mobile/Desktop targets from [`PRD.md`](./PRD.md).
- Inspect `public/_headers` CSP against `/contact` calendar click-to-load iframe and inline Astro scripts.

---

## 7. Documentation Sync & Scope Discipline

- Keep `PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, `ANIMATION.md`, `AGENTS.md`, and `TASKS.md` consistent whenever routes, tokens, schemas, or deployment targets change.
- Make minimal, scoped commits with clear messages once authorized. Never commit secrets, API tokens, or personal credentials.
