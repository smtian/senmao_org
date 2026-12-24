# Design System & Visual Direction (`DESIGN.md`)

**Project:** Personal Academic Research Hub (`senmao.org` — Repository: `smtian/senmao_org`)  
**Status:** Draft for Approval (Phase 0 — Pre-Implementation)  
**Recommended Direction:** **Concept A — "Naturalist Monograph"** (augmented with Concept B's logarithmic scale bar & tabular index precision)

---

## 1. Design Philosophy & Brand Voice

The visual language fuses **minimalist editorial publishing**, **computational biology**, and **natural ecosystems**. It should feel closer to a classic *natural history monograph*, an archival botanical plate, or a finely typeset scientific journal (*Nature* / *eLife* editorial essays, Swiss monograph typography) than to a modern tech startup landing page.

Core aesthetic principles:

1. **Paper & Ink over Chrome & Glow**: Warm off-white archival paper backgrounds (`#F8F6F1`), subtle limestone tonal shifts (`#EFECE4`), deep forest green accents (`#1B4332`), and charcoal-pine ink (`#1A1F1C`).
2. **Whitespace as Scientific Clarity**: Generous vertical breathing room and disciplined reading widths (`65–70ch`) let dense concepts (phylogenetics, metagenomic assembly, HMM profiles, equations) feel approachable and authoritative.
3. **Structure via Typography & Hairlines, Not Boxes**: Content hierarchy is built through font scale, serif/sans/mono pairing, marginalia alignment, and `1px` hairline rules — avoiding repetitive rectangular cards and nested borders.
4. **Authentic Computational Biology Imagery**: Every visual (3D B-DNA double helix, Ecosystem-to-Genome scale progression, Protein Family Sequence Similarity Network) communicates a real biological concept rather than acting as decorative background wallpaper.
5. **Timeless Restraint**: Built to look dignified and current 8 years from now with minimal aesthetic churn.

---

## 2. Explicit Anti-Patterns Watchlist

Implementation reviews MUST reject the following patterns:

- **No Generic SaaS Dashboards**: No KPI stat tile grids, metric counters with sparklines, sidebar admin shells, or dark telemetry panels.
- **No Excessive Gradients**: No multi-stop neon/rainbow meshes, linear-gradient headline text fills, or glowing radial background blobs.
- **No Glassmorphism**: No `backdrop-filter: blur()` frosted cards floating over colored shapes (exception: a subtle opaque or nearly-opaque hairline header background on scroll for legibility).
- **No Unnecessary or Nested Cards**: Never wrap every publication, project, or blog post in bordered, drop-shadowed rounded rectangles, and never nest cards inside cards.
- **No Icon-Stuffed Bento Grids**: No decorative Lucide icons beside every label or asymmetric icon-box mosaics.
- **No Pulsing Status Pills / Headline Biscuits**: No floating pill badge with a blinking dot directly above the main `<h1>`.
- **No Purple-on-Dark AI/Tech Clichés**: Strictly warm light archival ground and botanical green/ochre mineral accents.
- **No Generic Particle Meshes**: No random floating canvas dots connected by lines pretending to be science — networks must represent real homology/cluster topology.
- **No Unstyled Third-Party Embeds**: No raw white Google Calendar iframes jumping abruptly into the page layout on initial load.

---

## 3. Alternative Design Concepts (Evaluation & Proposals)

Three distinct, viable directions satisfy the user's requirements (*minimalism, warm off-white, deep forest green, generous whitespace, refined typography, computational biology × natural ecosystems*). Below is an objective comparison to inform Phase 0 approval.

### Concept A — "Naturalist Monograph" *(Recommended Foundation)*

- **Reference World**: 19th-century botanical herbarium plates and field notebooks re-interpreted through contemporary Swiss editorial typography.
- **Palette**:
  - Ground: Warm Parchment `#F8F6F1`
  - Surface: Soft Limestone `#EFECE4`
  - Hairline Rule: `#DDD8CC`
  - Ink Primary: `#1A1F1C` (**15.47:1 AAA** on `#F8F6F1`)
  - Accent Primary: Deep Forest Green `#1B4332` (**10.26:1 AAA** on `#F8F6F1`)
  - Secondary Accent: Moss `#2D5A43` (**7.32:1 AAA**)
  - Biological Highlight: Mineral Ochre `#8A4F2B` (**6.01:1 AA+**)
- **Typography**: `Newsreader` (optical-size variable serif with true italic for taxonomic binomials) + `Source Sans 3` (calm humanist UI/body) + `IBM Plex Mono` (DOIs, sequences, scale bars, code).
- **Layout Grammar**: Asymmetric 12-column desktop editorial grid with a subtle left **marginalia rail** (years, section tags, plate numbers, footnotes) paired with a spacious primary column.
- **Visual Character**: Ink-engraved topographic isolines, matte botanical-green & ochre B-DNA double helix, crisp scientific vector plates.
- **Strengths**: Effortless longevity; warm and distinctive; handles long-form writing, LaTeX math, and biological nomenclature superbly.
- **Trade-offs**: Less overtly "technical/computational" on first glance unless paired with crisp monospaced indices and precision scale markers.

### Concept B — "Field Station Cartography"

- **Reference World**: Alpine ecological survey atlas, topographic USGS maps, and Swiss modernist technical manuals.
- **Palette**:
  - Ground: Warm Chalk `#F6F5F0`
  - Surface: Sage-Stone `#E8ECE8`
  - Ink Primary: Deep Pine-Slate `#151B18`
  - Accent Primary: Deep Spruce `#143A2B` (**11.52:1 AAA** on `#F6F5F0`)
  - Secondary Accent: Pine `#2D6A4F`
  - Coordinate Marker: Terracotta Rust `#A4452F` (**5.54:1 AA** on `#F6F5F0`)
- **Typography**: `IBM Plex Sans` (headings & body) + prominent `IBM Plex Mono` (indices, coordinate labels, tables, badges). Minimal or zero serif.
- **Layout Grammar**: Strict architectural grid with thin visible structural rules, numbered ledger indices (`01 / RESEARCH`, `02 / PUBLICATIONS`, `03 / LAB`), crisp datum ticks, and precision tabular data rows.
- **Visual Character**: Technical wireframe/contour overlays, crisp metric coordinate frames, instrument-grade scale bars.
- **Strengths**: Signals computational rigor, bioinformatics precision, and reproducibility immediately.
- **Trade-offs**: Can lean slightly utilitarian/sterile on long-form academic essays compared to a serif monograph.

### Concept C — "Living Archive"

- **Reference World**: Quiet architectural exhibition catalog (Muji editorial books, serene Japanese paper printmaking).
- **Palette**:
  - Ground: Warm Alabaster / Washi `#FAF8F4`
  - Surface: Sand Wash `#F2EEE6`
  - Ink Primary: Soft Charcoal `#1F2420`
  - Accent Primary: Cypress Green `#1F3D2B` (**11.24:1 AAA** on `#FAF8F4`)
  - Secondary Accent: Eucalyptus `#6B8E78` *(large elements / accents only; never small text on light ground)*
  - Highlight: Amber-Pollen `#C28B4E` *(graphical strokes/fills only; darken for small text)*
- **Typography**: `Fraunces` or `Lora` (warm, expressive serif headings) + `DM Sans` (clean airy body) + sparing monospace only inside code blocks.
- **Layout Grammar**: Ultra-spacious single-column centered gallery pacing with expansive negative-space voids and understated horizontal hairlines.
- **Visual Character**: Soft atmospheric silhouettes, whisper-quiet fading motion, organic curves with minimal annotations.
- **Strengths**: Exceptional serenity, visual calmness, and high artistic distinction.
- **Trade-offs**: Lower information density makes scanning large publication lists (40+ papers) and technical tool matrices slower; `Eucalyptus`/`Amber-Pollen` need darker variants for WCAG AA small text.

### Concept Comparison Matrix

| Criterion | Concept A: Naturalist Monograph | Concept B: Field Station Cartography | Concept C: Living Archive |
| :--- | :---: | :---: | :---: |
| **Long-Term Academic Gravitas** | Excellent | Very Good | Good |
| **Computational Biology Signal** | Very Good | Excellent | Moderate |
| **Ecosystem / Natural Warmth** | Excellent | Good | Excellent |
| **Long-Form Blog & Math Readability** | Excellent | Very Good | Very Good |
| **High-Density Publication / Lab Scanning** | Very Good | Excellent | Moderate |
| **WCAG Contrast Headroom** | AAA across core inks | AAA/AA across core inks | Needs darkened accents for small text |
| **5–10 Year Timelessness** | Highest | High | High |

### Recommendation

Adopt **Concept A — "Naturalist Monograph"** as the primary design system, and selectively borrow two precision strengths from **Concept B**:
1. The **logarithmic scale bar & plate numbering** (`Fig. 01 — 10⁴ m` → `10⁻¹⁰ m`) in the Ecosystem-to-Genome journey.
2. Clean **tabular metadata rows** (`tabular-nums`, crisp monospaced year/DOI/status columns) in `/publications` and `/lab`.

---

## 4. Canonical Design System Tokens (Concept A — CSS `@theme` Ready)

Tailwind CSS v4 uses CSS-first configuration (`src/styles/tokens.css`). All component templates reference semantic tokens rather than raw hex codes.

### 4.1 Color Palette & Verified WCAG 2.2 Contrast Ratios

All ratios below were mathematically verified against sRGB relative luminance equations (WCAG 2.2).

| Token Name | Hex | Role / Usage | Contrast on `#F8F6F1` (Paper) | Contrast on `#EFECE4` (Stone) | WCAG Rating |
| :--- | :--- | :--- | :---: | :---: | :---: |
| `--color-paper` | `#F8F6F1` | Primary page canvas (warm parchment) | — | — | Ground |
| `--color-surface` | `#EFECE4` | Subtle tonal band, code block bg, active filter tint, print-safe offset | — | — | Surface |
| `--color-rule` | `#DDD8CC` | `1px` hairline dividers, subtle structural lines | Decorative | Decorative | Hairline |
| `--color-ink` | `#1A1F1C` | Primary body copy, display headings, core labels | **15.47:1** | **14.16:1** | **AAA** |
| `--color-ink-secondary` | `#4A554E` | Secondary prose, abstracts, captions, nav links | **7.20:1** | **6.59:1** | **AAA / AA+** |
| `--color-ink-muted` | `#5C6860` | Metadata, dates, footnotes, plate credits, placeholders | **5.39:1** | *Verify if used on Stone* | **AA** |
| `--color-forest` | `#1B4332` | Primary accent, links, active markers, primary buttons, focus rings | **10.26:1** | **9.38:1** | **AAA** |
| `--color-forest-deep` | `#122E22` | Hover/active states for forest accents and buttons | **13.51:1** | — | **AAA** |
| `--color-moss` | `#2D5A43` | Secondary botanical accent, secondary DNA strand, graph edges/nodes | **7.32:1** | — | **AAA** |
| `--color-ochre` | `#8A4F2B` | Biological highlight: G-C base-pair tint, active network node, key callout marker | **6.01:1** | — | **AA+** |
| `--color-on-forest` | `#F8F6F1` | Text placed on solid `#1B4332` primary buttons | **10.26:1** (on `#1B4332`) | — | **AAA** |

> **Rule:** Never place `--color-ink-muted` text directly on `--color-surface` without verifying ≥ 4.5:1 contrast; use `--color-ink-secondary` (6.59:1) for secondary text inside tinted bands. Reserve `--color-ochre` sparingly (< 5% of visual area) so forest green remains unmistakable.

### 4.2 Typography System

All fonts are **self-hosted** via `@fontsource` packages (zero runtime Google Fonts requests, zero CLS flash via matched fallbacks).

| Role | Font Family | Package | Notes |
| :--- | :--- | :--- | :--- |
| **Display & Headings** | `Newsreader` | `@fontsource-variable/newsreader` | Optical sizing (`opsz`), true italic for taxonomic Latin binomials (e.g., *Candidatus* Pelagibacter, *Escherichia coli*). |
| **Body & UI** | `Source Sans 3` *(alt: `Inter`)* | `@fontsource-variable/source-sans-3` | Humanist clarity, high legibility at small sizes, supports `font-variant-numeric: tabular-nums`. |
| **Scientific / Mono** | `IBM Plex Mono` | `@fontsource/ibm-plex-mono` | DOIs, sequences, genomic coordinates, version tags, scale bars, code blocks, plate numbers. |

#### Fluid Type Scale

| Style Token | CSS Size (`clamp()`) | Line Height | Tracking | Font Family & Weight |
| :--- | :--- | :---: | :---: | :--- |
| `Display / Hero H1` | `clamp(2.5rem, 5vw, 4.25rem)` | `1.06` | `-0.025em` | Newsreader 400–500 |
| `Page H1` | `clamp(2.125rem, 4vw, 3.25rem)` | `1.10` | `-0.02em` | Newsreader 400–500 |
| `Section H2` | `clamp(1.625rem, 2.8vw, 2.25rem)` | `1.18` | `-0.015em` | Newsreader 400–500 |
| `Subsection H3` | `clamp(1.25rem, 2vw, 1.5rem)` | `1.28` | `-0.01em` | Newsreader 500 |
| `Lead Prose` | `clamp(1.125rem, 1.5vw, 1.25rem)` | `1.58` | `0` | Source Sans 3 400 |
| `Body` | `1.0625rem` (`17px`) | `1.68` | `0` | Source Sans 3 400 |
| `Marginalia / Caption` | `0.875rem` (`14px`) | `1.55` | `0.005em` | Source Sans 3 400 |
| `Mono Metadata / Plate` | `0.75rem–0.8125rem` (`12–13px`) | `1.45` | `0.04em` | IBM Plex Mono 400–500 (uppercase optional for small section indices only) |

#### Scientific Typography Conventions

- **Reading Measure**: Max `65ch–70ch` on prose and blog article bodies (`max-w-[68ch]`).
- **Tabular Numerals**: `font-variant-numeric: tabular-nums` on publication years, version numbers, citation counts (if any), CV dates, and scale bars.
- **Taxonomic Italicization**: Genus/species binomials italicized in `Newsreader Italic` or `Source Sans 3 Italic` without faux-oblique synthesis.
- **Mathematical Symbols**: True Unicode minus (`−`), en-dash (`–`) for ranges (`2022–2026`), and superscript exponents (`10⁻⁶ m`) in UI labels; full KaTeX for formulas inside MDX.

### 4.3 Spacing, Grid & Hairline System

- **Outer Container**: `max-w-[78rem]` (`1248px`) centered with fluid horizontal padding (`clamp(1.25rem, 4vw, 3rem)`).
- **Desktop Editorial Grid (≥ 1024px)**: 12 columns, `2rem` column gap:
  - Columns 1–3: Marginalia rail (section indices, publication years, project periods, blog Table of Contents, scale-bar annotations).
  - Columns 4–12 (or 4–11 for prose reading width): Primary editorial content.
- **Section Vertical Rhythm**: `clamp(4.5rem, 9vw, 7.5rem)` between major sections on Home; tighter (`2.5rem–4rem`) inside archive pages.
- **Elevation & Borders**: Flat archival hierarchy. Use `1px solid var(--color-rule)` horizontal dividers for separation; avoid drop shadows completely (subtle `box-shadow` forbidden except optional keyboard focus rings). Corner radius: `2px–4px` maximum on buttons/inputs/code blocks — no pill-bloated `24px` card corners.

---

## 5. Core Component Specifications (Card-Free Editorial Patterns)

### 5.1 Site Header & Navigation
- Single-row, uncluttered hairline bar (`border-b border-[var(--color-rule)]`), opaque `#F8F6F1` (or 96% opacity with hairline on sticky scroll).
- Left: Minimalist researcher wordmark (`Newsreader`, no logo gimmick).
- Right: `Research`, `Publications`, `Blog`, `Lab`, `CV`, `Contact` (6 concise top-level items).
- Active route indicated via a crisp `1.5px` deep-forest bottom underline (`--color-forest`), never a colored button pill.
- Below `768px`: accessible mobile menu drawer with keyboard Escape close and `aria-expanded` state.

### 5.2 Hero Section (Home)
- Split asymmetric composition on desktop (`>= 1024px`):
  - Left (Cols 1–7): Disciplined researcher title/domain eyebrow (plain small-caps or mono text, **no blinking pill**), `Newsreader` Display `<h1>`, 2-sentence academic introduction, primary solid `#1B4332` action + quiet underlined secondary links (`Publications`, `Download CV`, `Book a Meeting`).
  - Right (Cols 8–12): **3D B-DNA Double Helix** container (reserved aspect ratio preventing CLS) showing a crisp inline SVG elevation instantly, cross-fading to WebGL after load. Beneath it sits a minimal plate caption (`Fig. 01 — B-form DNA, 10.5 bp/turn`) and a subtle `Pause motion` / `Play motion` button.
- Mobile (`< 1024px`): Text stacks first above a compact static/lightweight visual frame so the introduction and CTAs remain immediately visible above the fold.

### 5.3 Editorial Publication Row (`/publications` & Home Highlights)
- **Zero card wrapper**: Rows separated exclusively by `1px solid var(--color-rule)` bottom hairlines.
- Desktop layout:
  - Col 1–2 (Marginalia): Right- or left-aligned mono year/status marker (grouped with sticky year header).
  - Col 3–12: Title (`Newsreader` or strong `Source Sans 3`, clickable to expand/open DOI), author string with researcher name bolded, venue in italics + terse uppercase status label (`PREPRINT`, `OPEN ACCESS`), concise inline action links (`DOI`, `PDF`, `Code`, `Data`, `Takeaway`, `BibTeX`).
- Clicking `Takeaway` or `BibTeX` expands a soft limestone (`#EFECE4`) inline panel directly beneath the row with a `Copy BibTeX` button and `Copied` confirmation.

### 5.4 Research Project Entry (`/research` & `/research/[id]`)
- Editorial ledger entry: marginalia shows period (`2024–Present`) & status (`Active`); main column displays domain label, `Newsreader` H2/H3 title, 2–3 line biological question summary, and subtle link (`Read monograph →`).
- Detail page (`/research/[id]`) opens with a clean 2-column metadata strip (Status, Timeframe, Domains, Collaborators, Code/Data), followed by crisp narrative sections, figures, and auto-linked publications & Lab tools.

### 5.5 Lab Tool Specimen Entry (`/lab` & `/lab/[id]`)
- Restrained hairline-separated index row (or single hairline-bordered top/bottom editorial band on `/lab/[id]`) featuring:
  - Tool Name (`Newsreader` + version mono tag, e.g., `v1.4.0`)
  - Single-line functional description
  - Subtle text metadata pair for `Status` (`Active`, `Beta`, `Prototype`, `Archived`) and `Runtime` (`Client-Side / WebAssembly`, `Static SPA`, `External Compute`, `CLI / Library`) using quiet typographic tags (`1px solid var(--color-rule)`, zero glowing pills)
  - Direct actions: `Launch App ↗` (`#1B4332` underline or solid button pointing to `<tool>.senmao.org`), `Overview`, `Source`, `Paper / DOI`.

### 5.6 Academic Blog Article Layout (`/blog/[id]`)
- Centered or marginalia-aligned wide header block: category, publication/updated date, reading time, `Newsreader` H1, concise abstract/summary deck.
- Body grid: main prose (`max-w-[68ch]`) + sticky right or left desktop Table of Contents (`hidden xl:block` / `>= 1024px`).
- **KaTeX Display Equations**: Generous vertical padding (`1.5rem 0`), `overflow-x: auto` wrapper preventing mobile horizontal overflow, slightly crisp dark ink matching `#1A1F1C`.
- **Code Blocks (Shiki)**: `#EFECE4` soft limestone background, `1px solid var(--color-rule)` border, language label + subtle Copy button in top right, accessible light syntax theme (forest greens, mineral ochre, slate blues — ≥ 4.5:1 contrast).
- **Footnotes & Marginalia**: Clean horizontal divider and numbered back-links (`↩`) at article footer (optional desktop side-note styling for short MDX annotations).

### 5.7 Contact & Google Calendar Facade (`/contact`)
- Two-column editorial layout:
  - Left column: Meeting types (durations + focus), primary time zone, preparation etiquette, direct academic profile links (Email, ORCID, Google Scholar, GitHub).
  - Right column: Reserved-height limestone frame (`#EFECE4`, `1px solid var(--color-rule)`, `min-h-[420px]`) displaying a calm prompt (*"Interactive scheduler loads from Google Calendar when requested — keeping this page cookie-free until you open it."*), solid `#1B4332` `Load Calendar Scheduler` button, and a plain fallback link (`Open directly in Google Calendar ↗`). Clicking the button injects the sandboxed responsive `<iframe>`.

### 5.8 CV Web & Print Layout (`/cv`)
- Clean single-axis typographic dossier with hairline dividers between sections (Appointment, Education, Publications, Software, Grants, Teaching, Service).
- Top utility bar: `Download PDF (updated YYYY-MM, ~XX KB)` + `Print View` (`window.print()`).
- `@media print` rules: pure `#FFFFFF` ground, `#000000` ink, hides `<header>`, `<footer>`, buttons, and decorative elements, sets `break-after: avoid` on headings and `break-inside: avoid` on individual entries, appends URLs only where useful.

---

## 6. Responsive Breakpoints, Accessibility States & Theme Strategy

### 6.1 Breakpoints

| Breakpoint | Width | Key Layout Adaptations |
| :--- | :--- | :--- |
| Base (Mobile) | `< 640px` | Single-column stack; mobile nav drawer; stacked Ecosystem-to-Genome static plates; horizontally scrollable KaTeX math. |
| `sm` | `640px` | Comfortable horizontal gutters; 2-column compact metadata pairs. |
| `md` | `768px` | Full inline navigation bar; expanded filter bar on `/publications` & `/lab`; side-by-side highlight lists. |
| `lg` | `1024px` | 12-column editorial grid with marginalia rail; Hero 3D B-DNA side-by-side; Ecosystem-to-Genome sticky scroll plate (`gsap.matchMedia()`). |
| `xl` | `1280px` | Sticky blog Table of Contents rail; full `78rem` container breathing room. |

### 6.2 Interactive & Focus States

- **Links**: `#1B4332` with thin `1px` underline offset (`text-underline-offset: 0.2em`), thickening or darkening to `#122E22` on hover.
- **Keyboard Focus (`:focus-visible`)**: Unmistakable `2px solid #1B4332` outline with `3px` offset (`outline-offset: 3px`). Never suppress focus rings.
- **Touch Targets**: All buttons, nav links, disclosure triggers, filter controls, and cluster selectors enforce `min-height: 44px` on touch viewports.
- **Disabled / Empty Filter States**: Quiet italic message in `--color-ink-secondary` with an instant `Clear all filters` action.

### 6.3 Light-Mode-First Recommendation

This design system explicitly ships **Warm Paper Light Mode only for v1**. Academic papers, botanical monographs, KaTeX equations, print styles, and warm parchment + deep forest aesthetics achieve maximum craft coherence in a single tuned light polarity. All colors live inside semantic CSS custom properties (`--color-paper`, `--color-ink`, `--color-forest`, etc.), keeping the codebase cleanly prepared if an optional archival dark theme (e.g., deep botanical slate `#121814`) is ever requested later.

---

## 7. Cross-References

- Product scope, routes & WCAG/performance targets: [`PRD.md`](./PRD.md)
- Technical stack, Tailwind CSS v4 tokens setup & deployment: [`ARCHITECTURE.md`](./ARCHITECTURE.md)
- Scientific visualization engineering & motion restraint: [`ANIMATION.md`](./ANIMATION.md)
- Contributor & AI agent rules for visual consistency: [`AGENTS.md`](./AGENTS.md)
- Phase 0 design approval gate & implementation checklist: [`TASKS.md`](./TASKS.md)
