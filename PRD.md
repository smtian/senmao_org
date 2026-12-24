# Product Requirements Document (`PRD.md`)

**Project:** Personal Academic Research Hub (`senmao.org` — Repository: `smtian/senmao_org`)  
**Status:** Draft for Approval (Phase 0 — Pre-Implementation)  
**Last Updated:** 2026-12-23  
**Architecture Model:** Static-First, Zero-Backend, Long-Term Academic Web Hub

---

## 1. Executive Summary & Long-Term Vision

This website serves as a **5–10 year personal academic research hub** at the intersection of **metagenomics**, **microbial ecology**, **computational biology**, **protein families**, and **bioinformatics**.

Rather than functioning as an ephemeral portfolio or a generic template, the hub is designed as a durable, calm, publication-grade digital monograph that:

1. **Establishes scientific identity** immediately through restrained typography, generous whitespace, warm paper surfaces, and authentic computational-biology visuals.
2. **Unifies scholarly outputs** — research programs, peer-reviewed publications, preprints, essays, computational tools, and curriculum vitae — in a version-controlled, Git-backed repository with zero database or backend maintenance burden.
3. **Scales gracefully over a decade**: adding a new paper, essay, project, or independently deployed research web application requires editing structured Markdown/MDX/YAML/JSON files and pushing to GitHub.
4. **Balances craft and longevity**: scientifically grounded visualizations (3D B-DNA double helix, Ecosystem-to-Genome scale journey, and dynamic protein family sequence-similarity network) enhance narrative clarity without compromising accessibility, mobile battery life, reduced-motion preferences, or SEO.

> **Content Integrity Note:** This document defines schemas, routes, and behaviors without fabricating personal credentials, affiliations, grant numbers, or fake scholarly papers. Until real biographical and publication records are supplied, implementation milestones will use clearly labeled placeholder fixtures (prefixed or tagged as sample data).

---

## 2. Target Audiences & Key User Journeys

| Audience | Primary Goals | Key Entry Routes | Primary Conversion / Success Outcome |
| :--- | :--- | :--- | :--- |
| **Academic Collaborators & PIs** | Assess research focus, methods, complementary datasets/tools, and recent preprints; initiate collaboration talks. | `/`, `/research`, `/publications`, `/contact` | Locates relevant project or paper within 2 clicks, copies BibTeX/DOI, or books a meeting slot. |
| **Hiring, Grant & Fellowship Committees** | Quickly verify research trajectory, publication record, software impact, and formal academic credentials. | `/`, `/cv`, `/publications`, `/research` | Downloads up-to-date `cv.pdf` or prints `/cv` cleanly; verifies peer-reviewed output and links to ORCID/Scholar. |
| **Prospective Students & Postdocs** | Understand open scientific questions, lab culture/methodological depth, reading material, and how to reach out. | `/`, `/research/[id]`, `/blog`, `/contact` | Reads a project narrative or technical essay, reviews meeting etiquette, and prepares a focused inquiry. |
| **Bioinformatics Tool Users & OSS Contributors** | Discover, inspect, cite, and launch open-source computational tools or pipelines; report bugs or read docs. | `/lab`, `/lab/[id]` | Filters tools by architecture/status, launches an independent tool subdomain (`<tool>.senmao.org`), and copies its citation/repo URL. |
| **Interdisciplinary Science Readers** | Learn conceptual and mathematical foundations spanning microbial ecology, metagenomic assembly, and protein evolution. | `/`, `/blog`, `/blog/[id]` | Completes the Ecosystem-to-Genome visual journey or reads a KaTeX-typeset essay smoothly on desktop or mobile. |

---

## 3. Information Architecture & Sitemap

All routes are statically prerendered at build time via Astro (`output: 'static'`).

| Route | Purpose | Content Source | Key Interactive Elements |
| :--- | :--- | :--- | :--- |
| `/` | Home & personal introduction; flagship visual narrative and curated highlights. | `src/config/site.ts`, featured entries across collections, `src/data/protein-network.json` | 3D B-DNA Hero (WebGL w/ SVG fallback), ambient motion pause toggle, Ecosystem-to-Genome scroll narrative, interactive Protein Family Network explorer. |
| `/research` | Overview of research programs grouped by domain theme and status. | `src/content/research/` | Topic filter links (progressive enhancement). |
| `/research/[id]` | Deep-dive monograph for an individual research project. | `src/content/research/*.mdx` | Linked publications, companion Lab tools, code/data links. |
| `/publications` | Complete reverse-chronological scholarly bibliography. | `src/content/publications/` | Client-side instant filtering (year, topic, type, author role), live text search, expandable plain-language takeaway & abstract, one-click BibTeX/formatted citation copy. |
| `/blog` | Academic blog & research notes index. | `src/content/blog/` | Tag filter pills, RSS subscription link, reading-time metadata. |
| `/blog/[id]` | Long-form technical/scientific article (MDX + KaTeX + Shiki). | `src/content/blog/*.mdx` | Sticky desktop Table of Contents, footnote cross-links, copy-code buttons, math horizontal scroll containers. |
| `/lab` | Portal cataloging independently developed & deployed research tools. | `src/content/lab/` | Status & architecture filters, direct launch links (`<tool>.senmao.org`), quick repo/DOI actions. |
| `/lab/[id]` | Dedicated tool overview, methodology, citation block, and launch page. | `src/content/lab/*.mdx` | Copy citation/BibTeX, launch CTA, architecture specs, changelog/version metadata. |
| `/cv` | Structured, web-native HTML Curriculum Vitae with print stylesheet. | `src/data/cv.yaml` + synced `publications` | One-click download for `cv.pdf`, browser print trigger (`@media print`). |
| `/cv/cv.pdf` | Versioned downloadable PDF copy of the Curriculum Vitae. | `public/cv/cv.pdf` (manual or CI-compiled Typst artifact) | Direct static download with accurate cache headers and last-updated label on `/cv`. |
| `/contact` | Calendar-based meeting booking, etiquette guide, and academic profiles. | `src/config/site.ts` | Privacy-first Google Calendar Appointment Scheduling click-to-load iframe facade + direct booking link fallback. |
| `/rss.xml` | Syndication feed for academic blog posts. | `src/content/blog/` | Static XML feed generated at build time. |
| `/sitemap-index.xml` | Search-engine sitemap listing all canonical static routes. | `@astrojs/sitemap` | Automated build-time generation. |
| `/404` | Editorial fallback page for broken or legacy URLs. | `src/pages/404.astro` | Direct navigation back to Home, Publications, Lab, and Searchable index. |

---

## 4. Detailed Functional Requirements

### FR-1: Home & Personal Introduction (`/`)

- **Hero Section**: Researcher name, concise academic positioning statement (metagenomics, microbial ecology, computational biology, protein families, bioinformatics), primary calls to action (Explore Research, View Publications, Download CV, Book a Meeting), and the slowly rotating **3D B-DNA double helix** (with immediate inline SVG fallback).
- **Research Identity & Themes**: Editorial introduction highlighting the 3–5 core research pillars linking ecosystem-level questions to molecular/protein-family computation.
- **Ecosystem-to-Genome Visual Journey**: Four-scale progressive visual narrative (Ecosystem & Biome → Microbial Community → Metagenomic Assembly → Protein Families & Functional Domains) with logarithmic scale bar (`10⁴ m` to `10⁻¹⁰ m`).
- **Protein Family Network Explorer**: Interactive homology/sequence-similarity network (SSN) linking functional clusters to corresponding research projects and themes.
- **Selected Highlights**: Curated, minimalist rows surfacing featured publications, active research projects, notable Lab tools, and recent blog notes — each linking to its canonical archive route.
- **Global Ambient Motion Control**: Accessible toggle allowing any visitor to pause/resume ambient motion across visualizations immediately (persisted in `localStorage`).

### FR-2: Research Projects (`/research`, `/research/[id]`)

- Organize projects by thematic area (e.g., Metagenomics & Microbiome Assembly, Microbial Ecology & Biogeography, Protein Family Evolution, Bioinformatics Methods) and lifecycle state (`Active`, `Completed`, `Ongoing`, `Exploratory`).
- Each `/research/[id]` deep-dive page supports:
  - Biological question & ecological context
  - Computational approach & methodological framing
  - Key findings / outputs (with optional KaTeX formulas or static figures)
  - Cross-linked publications (resolved by ID from the `publications` collection)
  - Cross-linked Lab tools (resolved by ID from the `lab` collection)
  - Code repositories, archived datasets (Zenodo/ENA/SRA/NCBI), collaborators, and funding acknowledgments.

### FR-3: Publications (`/publications`)

- Reverse-chronological publication ledger grouped cleanly by year (no boxy cards).
- **Zero-backend instant client filtering**: filter by Year, Topic/Domain, Type (`Journal Article`, `Preprint`, `Conference / Workshop`, `Software Paper`, `Book Chapter`, `Thesis`), Author Role (`First / Co-First`, `Corresponding`, `Co-Author`), and full-text search across title, authors, venue, and keywords.
- URL query-string sync (e.g., `/publications?topic=metagenomics&year=2026`) so filtered views are shareable and bookmarkable.
- **Bibliographic Formatting**: Properly bolded self-author name, italicized species/genus binomials where marked, journal/venue styling, status badges (`Preprint`, `In Press`, `Open Access`).
- **Progressive Disclosure**: Inline expandable *Plain-Language Takeaway* and *Abstract* drawers using semantic `<details>`/`<summary>` or accessible disclosure toggles.
- **Action Links**: Direct links to DOI, Publisher PDF, Open-Access Preprint (bioRxiv/arXiv/medRxiv), Code repository, and Dataset/Zenodo archive.
- **One-Click Citation Export**: Copy raw BibTeX entry or formatted plain-text citation to clipboard with clear visual and `aria-live` confirmation.
- **Scholarly Metadata**: Optional dedicated publication pages or structured Highwire Press / Google Scholar `citation_*` metadata (see Section 5.3 and `ARCHITECTURE.md`).

### FR-4: Academic Blog (`/blog`, `/blog/[id]`, `/rss.xml`)

- Authored in standard **Markdown/MDX** files validated at build time via Astro Content Layer Zod schemas.
- **Build-Time Mathematics (`KaTeX`)**: Inline (`$...$`) and display (`$$...$$`) equations compiled to static HTML/MathML at build time — zero runtime KaTeX JS parser required; KaTeX CSS/fonts loaded **only** on pages containing math.
- **Scientific Code Highlighting**: Build-time Shiki syntax highlighting with an earthy light theme supporting Python, R, Bash, Snakemake, Nextflow, SQL, TypeScript, and Rust, plus accessible copy-code controls.
- **Academic Essay Ergonomics**: Numbered/interactive footnotes (or desktop margin notes), auto-generated sticky Table of Contents for long posts, estimated reading time, published & last-updated timestamps, citation/permalink anchor headings, and topic tags.
- **Draft & Archive Workflow**: `draft: true` entries excluded from production builds and `/rss.xml`; full post text emitted in RSS summaries/content safely.
- **Series / Literature Notes Support**: Optional `category` field (`Research Note`, `Methods`, `Tutorial`, `Essay`, `Field Note`) to distinguish short notes from long essays.

### FR-5: Lab — Independent Research Tools Portal (`/lab`, `/lab/[id]`)

- Acts as a curated directory and specification portal for research applications developed and **deployed independently** from the main website (recommended pattern: `<tool>.senmao.org` subdomains — evaluated in `ARCHITECTURE.md`).
- **Required Registry Metadata per Tool**:
  - `title`, short `tagline`, extended MDX overview
  - `status`: `Active` | `Beta` | `Prototype` | `Archived`
  - `runtimeType`: `Client-Side / WebAssembly` | `Static SPA` | `External Compute` | `CLI / Library`
  - `launchUrl` (live tool URL or package page) and `repoUrl` (GitHub/GitLab)
  - `version` (semantic version or release tag) and `lastUpdated`
  - `domains` (e.g., `metagenomics`, `protein-families`)
  - Optional `paperId` / `doi` linking to a companion publication, `license`, and `citation` snippet.
- **Graceful Separation**: Main site never embeds fragile third-party iframes for tools, never makes blocking runtime GitHub API calls (preventing rate-limit failures), and never couples tool release cycles to the hub rebuild.
- **Shared Design Continuity**: The hub exports a lightweight `public/shared/tokens.css` stylesheet that standalone web tools may optionally import for visual kinship.

### FR-6: Calendar-Based Meeting Booking & Contact (`/contact`)

- **Google Calendar Appointment Scheduling Integration**:
  - Implemented via a **privacy-first click-to-load iframe facade** to avoid eager Google cookies, third-party scripts, layout shifts, and performance regressions on initial load.
  - Provides a **direct external booking URL fallback** (`Open booking page in Google Calendar ↗`) for users with strict content blockers, mobile screen readers, or iframe restrictions.
- **Academic Scheduling Context**: Clearly presents:
  - Suggested meeting categories (e.g., Research Collaboration, Tool Support / Technical Question, Prospective Student / Postdoc Chat, Seminar / Reviewing Invitation) with typical duration (15 / 30 / 45 min).
  - Primary researcher time zone (configurable in `src/config/site.ts`, alongside note that Google Calendar auto-converts to visitor's local time).
  - Brief preparation etiquette (what to include in the booking note).
- **Direct Channels**: Obfuscated/plain academic email, ORCID, Google Scholar, GitHub, and optional Bluesky / Mastodon / LinkedIn links — driven from `src/config/site.ts`.

### FR-7: Downloadable CV (`/cv`, `/cv/cv.pdf`)

- **Web-Native HTML CV (`/cv`)**: Structured sections for Academic Bio/Appointment, Education, Research Experience, Selected/Full Publications (auto-synced with `src/content/publications/`), Software & Open-Source Tools (auto-synced with `src/content/lab/`), Talks & Teaching, Grants & Fellowships, Service/Peer Review, and Technical Skills.
- **Print-First Stylesheet**: Dedicated `@media print` CSS stripping navigation, footer chrome, interactive widgets, and ambient visuals for crisp PDF/paper printing directly from any browser.
- **Downloadable PDF (`/cv/cv.pdf`)**: Prominent download button showing **file size** and **last-updated date** (e.g., `Download CV (PDF, updated YYYY-MM, ~XX KB)`).
- **Two Supported Maintenance Modes** (to be confirmed at Phase 0 gate):
  1. *Option 1 (Recommended for long-term automation)*: Single-source-of-truth `src/data/cv.yaml` rendered to both `/cv` HTML and a CI-compiled **Typst** PDF (`public/cv/cv.pdf`) via GitHub Actions on push.
  2. *Option 2 (Zero CI tooling overhead)*: Maintain an external LaTeX/Typst/Word CV and commit the exported `public/cv/cv.pdf` manually alongside updates to `src/data/cv.yaml`.

---

## 5. Non-Functional Requirements (Quantified Targets)

### 5.1 Performance Budgets

| Metric | Content Pages (`/blog`, `/publications`, `/cv`, `/research`, `/lab`, `/contact`) | Home Page (`/`) |
| :--- | :--- | :--- |
| **Lighthouse Performance** | ≥ 95 (Desktop & Mobile) | ≥ 90 (Desktop), ≥ 85–90 (Mid-tier Mobile) |
| **Largest Contentful Paint (LCP)** | < 1.5 s | < 1.8 s (SVG fallback & text paint before lazy WebGL) |
| **Cumulative Layout Shift (CLS)** | < 0.02 | < 0.05 (reserved dimensions for Hero visual & calendar facade) |
| **Interaction to Next Paint (INP)** | < 100 ms | < 100 ms |
| **Base Critical JS (gzipped)** | < 15 KB (most pages < 5 KB) | < 15 KB critical path (WebGL/GSAP lazy-loaded post-LCP) |
| **Active WebGL Contexts** | 0 | Max 1 (Hero B-DNA Helix only) |

### 5.2 Accessibility (WCAG 2.2 Level AA)

- Color contrast ≥ **4.5:1** for body/metadata text and ≥ **3:1** for large text/UI boundaries (primary palette achieves **7.20:1–15.47:1 AAA**; see `DESIGN.md`).
- Full keyboard navigation across header, mobile drawer, publication filters, disclosure drawers, Protein Family Network cluster selector, and calendar facade (`:focus-visible` indicator with clear forest-green outline).
- Single `<h1>` per page, semantic landmarks (`<header>`, `<nav>`, `<main>`, `<article>`, `<footer>`), skip-to-content link, descriptive `alt`/`aria-label` on scientific figures.
- **Motion Accessibility (WCAG 2.3.3 & 2.2.2)**: Complete parity under `prefers-reduced-motion: reduce` (static SVG/Canvas frames, zero scroll pinning) plus a manual persistent Pause/Resume ambient motion control.
- Minimum `44 × 44 px` touch target sizes on interactive mobile controls.

### 5.3 SEO & Academic Discoverability

- **Canonical URLs**, page-specific `<title>` and `<meta name="description">`, OpenGraph and Twitter Card meta tags (with static OG image fallback per route/collection).
- **JSON-LD Structured Data**:
  - `Person` (+ `sameAs` ORCID, Google Scholar, GitHub) on Home and `/cv`
  - `ScholarlyArticle` entries on `/publications` (and optional publication detail routes)
  - `BlogPosting` on `/blog/[id]`
  - `SoftwareApplication` on `/lab/[id]`
  - `BreadcrumbList` on nested routes
- **Highwire Press / Google Scholar Meta Tags** (`citation_title`, `citation_author`, `citation_publication_date`, `citation_journal_title`, `citation_doi`, `citation_pdf_url`) on scholarly pages where applicable.
- Automated `sitemap-index.xml`, `robots.txt`, and `rss.xml`.

### 5.4 Maintainability & Longevity

- **Zero backend servers, databases, or paid CMS licenses**: 100% of site content and configuration lives in Git as plain text (Markdown, MDX, YAML, JSON, TypeScript).
- **Fast Publishing Workflow**: Adding a publication, blog post, or Lab tool takes **< 3 minutes** by editing one file and pushing; Zod validation catches missing or malformed fields before deployment.
- **Strict TypeScript** (`strict: true`) and pinned dependency lockfile (`pnpm-lock.yaml`).
- **Domain Independence**: All internal links use relative paths; site origin is parameterized in one place (`src/config/site.ts`).

### 5.5 Privacy, Security & Compliance

- Zero tracking cookies, advertising scripts, or invasive third-party analytics by default (if traffic metrics are ever desired later, Cloudflare Web Analytics is cookie-free and optional).
- Self-hosted webfonts (`@fontsource`) and self-hosted KaTeX fonts/CSS — zero third-party font CDN requests.
- Click-to-load Google Calendar iframe ensures zero Google cookies or network requests occur until the visitor explicitly chooses to open the scheduler.
- Strict HTTP security headers in `public/_headers` (CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`).

---

## 6. Explicit Non-Goals (Out of Scope)

- **No Backend / Database / Auth**: No user accounts, login walls, headless CMS SaaS lock-in, PostgreSQL/D1 databases, or server-side contact-form APIs.
- **No Dynamic Comment Server**: Academic discourse happens via email, peer review, GitHub Discussions/Issues, or scheduled calls (optional Giscus may be considered later only if explicitly requested).
- **No Heavy Compute in the Hub**: Metagenomic analysis pipelines, sequence search backends, or heavy WebAssembly bioinformatics tools live in their own repositories and subdomains — never bundled into the main site repo.
- **No SaaS Marketing or Dashboard Aesthetics**: No dark neon telemetry panels, bento-grid hype cards, cookie consent banners, chat widgets, or newsletter pop-up modals.
- **No Forced Real-Time External APIs**: No runtime fetches to GitHub, Google Scholar scraping, or Crossref on page load. (Optional build-time sync scripts can be evaluated as a separate opt-in tool later.)

---

## 7. Author Content & Configuration Inputs Needed Before Launch

Before Phase 6 production launch (and ideally before Phase 2 populates real copy), the site owner will provide:

| Category | Required Inputs | Default Until Provided |
| :--- | :--- | :--- |
| **Identity** | Full display name, academic title/role, current institution & department, city/time zone, 1–2 paragraph bio. | Clearly marked `[Author Name]` / sample bio config in `src/config/site.ts`. |
| **Academic Profiles** | Domain name (confirm `senmao.org`), email address, ORCID iD, Google Scholar URL, GitHub handle, optional Bluesky/LinkedIn/Mastodon. | Configurable placeholders in `src/config/site.ts`. |
| **Scheduling** | Google Calendar Appointment Scheduling URL(s) and preferred meeting durations/topics. | Facade configured with placeholder URL flagged in build warning until set. |
| **Publications** | BibTeX file or list of papers/preprints (DOIs, PDF links, plain-language takeaways, code/data links). | 4 clearly labeled `[Sample Fixture]` entries exercising every filter/badge state. |
| **Research Projects** | Active/completed project titles, summaries, themes, collaborators, and linked outputs. | 3 clearly labeled `[Sample Fixture]` research monographs. |
| **Lab Tools** | Existing tool names, subdomains/URLs, repos, status, runtime types, companion DOIs. | 3 clearly labeled `[Sample Fixture]` tool entries demonstrating subdomain federation. |
| **Blog Posts** | Optional launch essays or drafts (Markdown/MDX). | 2 clearly labeled `[Sample Post]` MDX essays demonstrating KaTeX, Shiki, footnotes, and ToC. |
| **Curriculum Vitae** | Structured CV fields (`src/data/cv.yaml`) and/or compiled `public/cv/cv.pdf` (plus decision on Typst CI vs manual PDF). | Structured sample CV schema + placeholder notice on PDF link. |
| **Visual Assets** | Optional portrait photo (editorial crop), field/microscopy images (with attribution), custom OG image preference. | Clean typographic/botanical SVG artwork; no stock photos or unverified portraits. |

---

## 8. Cross-References

- Visual system, design concepts, color contrast proofs, typography, and component specs: [`DESIGN.md`](./DESIGN.md)
- Technical stack evaluation, Astro Content Layer schemas, Lab federation, and deployment: [`ARCHITECTURE.md`](./ARCHITECTURE.md)
- Scientific visualization engineering, Three.js/GSAP/Canvas2D specs, and fallbacks: [`ANIMATION.md`](./ANIMATION.md)
- Contributor & AI agent rules and content authoring playbooks: [`AGENTS.md`](./AGENTS.md)
- Phased implementation checklist and approval gates: [`TASKS.md`](./TASKS.md)
