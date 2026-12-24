# Scientific Visualization & Motion Specification (`ANIMATION.md`)

**Project:** Personal Academic Research Hub (`senmao.org` — Repository: `smtian/senmao_org`)  
**Status:** Draft for Approval (Phase 0 — Pre-Implementation)  
**Rendering Architecture:** Max 1 Active WebGL Context per Page (Hero 3D B-DNA) + DPR-Scaled Canvas2D + GSAP ScrollTrigger + Inline SVG Fallbacks

---

## 1. Motion Philosophy & Biological Grounding

Motion on this site serves **scientific communication and quiet vitality**, never spectacle. Every animation is anchored in a real physical or biological phenomenon from the researcher's domains:

1. **Helical Torsion (Molecular Scale)**: Calm, continuous, right-handed rotation mimicking a B-form DNA macromolecule suspended in equilibrium.
2. **Continuous Spatial Scaling (Ecosystem → Genome)**: Scrubbed vertical progression uniting macro-scale habitat gradients with microbial communities, metagenomic contigs, and conserved protein domains.
3. **Homology Clustering & Equilibrium Drift (Protein Family Scale)**: Deterministic Sequence Similarity Network (SSN) displaying subtle harmonic breathing and deliberate cluster focus upon user exploration.

### Core Restraint Rules
- **Slow & Deliberate Timing**: Ambient velocities stay serene; UI micro-interactions resolve cleanly in `180–260 ms`.
- **Zero Decorative Bounce / Glow / Jitter**: No spring-overshoot marketing effects, neon bloom post-processing, or arbitrary random particle backgrounds.
- **No Scroll-Jacking**: Visitors always retain native wheel, touch, keyboard, and anchor-link scroll control.
- **Progressive Enhancement**: Every visualization ships a publication-grade static inline SVG in the initial HTML payload so content is complete even without WebGL, JavaScript, or motion permissions.

---

## 2. Global Motion Governance & Capability Detection (`src/lib/motion.ts`)

A single lightweight utility module (`src/lib/motion.ts`, `< 1.5 KB` gzipped) governs **all** visualizations on the page. No visualization may bypass these checks.

```mermaid
flowchart LR
    Boot["Page Mount (SVG Fallback Already Visible)"] --> CheckRM{"prefers-reduced-motion: reduce?"}
    CheckRM -- "Yes" --> Static["Stay Static SVG / Accessible DOM Mode"]
    CheckRM -- "No" --> CheckUser{"User Toggle Paused (localStorage)?"}
    CheckUser -- "Yes" --> Static
    CheckUser -- "No" --> CheckData{"navigator.connection.saveData?"}
    CheckData -- "Yes" --> Static
    CheckData -- "No" --> CheckType{"Visualization Tier"}
    CheckType -- "Hero 3D DNA" --> CheckGL{"WebGL2 Supported & Hardware OK?"}
    CheckGL -- "No" --> Static
    CheckGL -- "Yes" --> LazyThree["Dynamic import three + Mount (Max 1 Context)"]
    CheckType -- "Ecosystem-to-Genome" --> CheckBP{"Viewport >= 1024px?"}
    CheckBP -- "No" --> StaticPlates["Stacked Static/Fade Narrative Plates"]
    CheckBP -- "Yes" --> LazyGSAP["Dynamic import gsap + ScrollTrigger matchMedia"]
    CheckType -- "Protein Network" --> Canvas2D["Mount DPR-Scaled Canvas2D + Live Keyboard Controls"]
    LazyThree --> Lifecycle["IntersectionObserver + visibilitychange Pause/Resume"]
    Canvas2D --> Lifecycle
    LazyThree -- "webglcontextlost" --> Static
```

### Runtime Safeguards Implemented in `src/lib/motion.ts`
- **Persistent User Toggle (WCAG 2.2.2)**: Global `MotionToggle.astro` control (`Pause motion` / `Resume motion`) synced across all mounted modules via a custom `senmao:motion-change` window event and persisted in `localStorage`.
- **Save-Data & Constrained Device Heuristics**: Automatically downgrades to static SVG when `navigator.connection?.saveData === true`, or caps DPR at `1.5` when `navigator.deviceMemory <= 4` or `hardwareConcurrency <= 4`.
- **Standard DPR Cap**: `Math.min(window.devicePixelRatio || 1, 2)` on desktop to prevent wasted fill-rate on 3×/4× displays.
- **Viewport Visibility Pause**: `IntersectionObserver` halts `requestAnimationFrame` loops immediately whenever a canvas scrolls outside the viewport (with a `100px` pre-warm margin).
- **Tab Visibility Pause**: `document.addEventListener('visibilitychange', ...)` freezes clocks while backgrounded and clamps `deltaTime <= 0.05 s` on resume so objects never jump.
- **Context-Loss Recovery**: `webglcontextlost` cancels the WebGL loop, sets `aria-hidden` state cleanly, and cross-fades back to the inline SVG elevation with zero console errors or blank regions.

---

## 3. Visualization 1 — Hero 3D B-DNA Double Helix (`src/visualizations/dna-helix.ts`)

### 3.1 Scientific Geometry & Accuracy
Instead of a naive 180° twisted ladder, the procedural geometry models canonical **right-handed B-form DNA**:
- **Pitch & Periodicity**: `10.5` base pairs per complete `360°` helical turn (`~34.3°` twist per step).
- **Major & Minor Grooves**: The two antiparallel sugar-phosphate backbones are offset by approximately **`140°`** (rather than `180°`), visually reproducing the biologically authentic asymmetric **major groove** and **minor groove**.
- **Display Span**: `28–32` base pairs (`~2.7–3.0` helical turns) angled calmly (~`18°` tilt relative to vertical axis) for balanced composition beside the Hero typography.

### 3.2 Visual Craft & Material System (Concept A — Naturalist Monograph)
- **Sugar-Phosphate Backbones**: Two smooth `TubeGeometry` curves derived from `CatmullRomCurve3`, styled with matte/satin PBR materials (`roughness: 0.72`, `metalness: 0.04`):
  - Leading strand: Deep Forest Green (`#1B4332`)
  - Antiparallel strand: Moss Green (`#2D5A43`)
- **Base-Pair Rungs & Hydrogen-Bond Split**: One **`InstancedMesh`** rendering split base pairs (subtle central seam suggesting H-bonding) plus small phosphate bead accents:
  - A–T pairs: Muted sage/limestone-green contrast tint
  - G–C pairs: Restrained Mineral Ochre (`#8A4F2B`) accent (used sparingly so < 15–20% of scene area carries warm contrast)
- **Lighting & Atmosphere**: Soft directional key light + warm parchment hemisphere ambient light + gentle `THREE.FogExp2('#F8F6F1', density)` dissolving top and bottom helix ends seamlessly into the `#F8F6F1` background canvas. No specular plastic sheen, no dark vignette, no bloom pass.

### 3.3 Motion & Subtle Interaction
- **Ambient Rotation**: Slow constant angular velocity around the helical axis (`~0.08 rad/s`, ~`78 seconds` per full revolution).
- **Pointer Parallax (Desktop Only)**: Smoothly damped subtle tilt (`±6°` max on X/Z) tracking mouse position inside the hero section; returns smoothly to neutral when pointer leaves. Ignored on coarse touch pointers.
- **No OrbitControls Drag-Hijacking**: Visitors scrolling down the Hero never accidentally spin or trap touch scrolling inside a WebGL canvas.

### 3.4 Resource Budget & Disposal Contract
- **Context Cap**: Exactly **1** `THREE.WebGLRenderer` (`antialias: true`, `alpha: true`, `powerPreference: 'default'`).
- **Geometry Budget**: `< 15` draw calls total; `< 15,000` triangles.
- **First-Frame Cross-Fade**: Inline SVG (`DnaFallback.astro`) renders immediately at frame 0 (LCP). The WebGL canvas fades from `opacity: 0` → `1` over `400 ms` **only after** its first frame successfully renders.
- **Explicit `.destroy()` Lifecycle**: Disposes all `BufferGeometry`, `Material`, `InstancedMesh`, renderer context (`renderer.dispose()`), `IntersectionObserver`, pointer listeners, resize observer, and cancels `requestAnimationFrame`.

### 3.5 Static / Reduced-Motion / No-JS Fallback
`src/components/svg/DnaFallback.astro` renders a crisp, botanical-ink **orthographic elevation of B-DNA** in `#1B4332`, `#2D5A43`, and subtle `#8A4F2B` with accurate major/minor groove proportions and depth-weighted stroke opacities. Paired with caption: `Fig. 01 — Right-handed B-DNA conformation (10.5 bp/turn; major & minor grooves)`.

---

## 4. Visualization 2 — Ecosystem-to-Genome Visual Journey (`src/visualizations/eco-journey.ts`)

### 4.1 Four Continuous Biological Scales
A signature storytelling sequence anchored by a live **logarithmic scale bar** (adapted from Concept B's precision instrumentation) spanning **14 orders of magnitude**:

| Stage | Plate & Scale | Biological Subject | Visual Composition (Ink-Engraved Aesthetic) | Narrative Link |
| :---: | :--- | :--- | :--- | :--- |
| **01** | `Plate I` · `10⁴ – 10⁰ m` | **Ecosystem & Biome** | Topographic contour isolines and subtle environmental gradient bands (elevation, moisture, temperature, pH). | Defines the ecological questions shaping community assembly. |
| **02** | `Plate II` · `10⁻⁵ – 10⁻⁶ m` | **Microbial Community** | Stylised rods, cocci, filaments, and biofilm micro-niches suspended along chemical micro-gradients. | Links habitat structure to taxonomic diversity & interactions. |
| **03** | `Plate III` · `10⁻⁸ – 10⁻⁹ m` | **Metagenomic Assembly** | Short sequencing reads converging into aligned contigs, coverage tracks, GC-ratio hints, and circular/linear MAG scaffolds. | Bridges wet-lab/environmental DNA to computational reconstruction. |
| **04** | `Plate IV` · `10⁻⁹ – 10⁻¹⁰ m` | **Protein Families & Domains** | Open reading frames (ORFs) resolving into conserved motif bars, HMM logo silhouettes, and schematic domain arcs flowing toward the Protein Family Network below. | Connects sequence data to evolutionary function & structure. |

### 4.2 Desktop vs Mobile Choreography
- **Desktop (`>= 1024px`) with motion enabled**:
  - Uses `gsap.matchMedia()` with `ScrollTrigger` (`scrub: 0.6`, smooth catch-up without scroll-jacking).
  - Left/right sticky scientific figure container (`position: sticky` inside standard document flow — avoids aggressive `pin: true` layout jumps where practical) paired with 4 calm scrolling narrative text chapters (`~70–85vh` vertical rhythm per chapter).
  - Smoothly interpolates SVG/Canvas2D layer opacity, contour reveal paths (`stroke-dashoffset`), read-to-contig alignment progress, and the logarithmic scale-bar indicator marker (`10⁴ m` → `10⁻¹⁰ m`).
- **Mobile (`< 1024px`)**:
  - **Zero scroll pinning or heavy scrubbing**.
  - Renders 4 clean, compact stacked illustrated plates directly paired with each narrative paragraph, using lightweight CSS `opacity` reveal (or fully visible statically).
- **Teardown**: Every ScrollTrigger and GSAP timeline runs inside `gsap.context()` / `gsap.matchMedia()` and cleans up via `.revert()` on destroy or motion toggle off.

### 4.3 Reduced-Motion & No-JS Fallback
`src/components/svg/EcoScalePlates.astro` ships all 4 precision SVG plates inline inside semantic `<figure>` + `<figcaption>` elements. Under `prefers-reduced-motion: reduce`, user pause, or JavaScript disabled, visitors simply read the 4 clear, vertically stacked monograph plates side-by-side with their explanatory text and scale labels.

---

## 5. Visualization 3 — Dynamic Protein Family Network (`src/visualizations/protein-network.ts`)

### 5.1 Scientific Representation
An interactive **Sequence Similarity Network (SSN) / Homology Graph** representing conceptual protein families across the researcher's work (clearly labeled as illustrative schematic data until mapped to real public families/projects).
- **Deterministic Pre-Settled Layout**: Node coordinates (`x, y` normalized to `[0, 1]`), cluster IDs, multi-domain bridge annotations, and similarity edge weights are precomputed offline and stored in `src/data/protein-network.json` — **zero slow client-side force simulation convergence on page load**.
- **Dataset Size**: `55–75` nodes across `4–5` distinct protein family clusters (`~100–135` similarity edges), including `3–5` multi-domain "bridge" nodes connecting clusters.
- **Visual Styling**:
  - Canvas background: seamless `#F8F6F1` (Paper) or `#EFECE4` (Stone) panel bounded only by top/bottom `1px solid #DDD8CC` hairlines.
  - Edges: fine `0.75px–1.5px` strokes in muted sage-rule opacity weighted by sequence similarity; highlighted edges switch to `#1B4332` / `#2D5A43`.
  - Nodes: crisp ink-outlined circles scaled gently by family size/degree; highlighted bridge nodes adopt subtle `#8A4F2B` (Mineral Ochre) fill.
  - Labels: Clean `IBM Plex Mono` / `Source Sans 3` cluster titles rendered crisply at DPR scale (zero blurry text).

### 5.2 Motion & Exploration
- **Ambient Breathing Drift**: Tiny deterministic harmonic displacement (`±2.5 px` at slow periods `8–14 s`) giving quiet organic life without tangling edges or obscuring labels.
- **Pointer Hover & Click Isolation**: Hovering or selecting a node/cluster smoothly dims unrelated clusters to `18%` opacity and illuminates homolog edges and connected domain hubs.
- **Linked Research Ledger**: An adjacent quiet HTML panel updates with the selected cluster's biological summary, representative domain motif notes, and a direct link to the matching `/research/[id]` project or `/lab/[id]` tool.

### 5.3 Keyboard & Screen-Reader Accessibility
Because `<canvas>` elements are opaque to assistive technology, the Canvas2D explorer is paired with a **real DOM cluster selector bar** (e.g., `All Families`, `Cluster A: ...`, `Cluster B: ...`, etc.):
- Full Tab / Arrow-key navigation (`aria-pressed` state on active filter button).
- Updating the selection updates an `aria-live="polite"` summary region describing the cluster's function, node count, and linked research link.
- Under `prefers-reduced-motion: reduce`, ambient drift stops (`0 px` displacement), while interactive click/keyboard cluster highlighting remains available via instant static redraws.
- Under no-JS, `src/components/svg/ProteinNetFallback.astro` renders the full static SVG topology diagram plus plain links to related research projects.

---

## 6. UI Micro-Interactions (CSS Only)

No JS animation library is used for standard UI elements. All micro-interactions use hardware-accelerated CSS properties (`transform`, `opacity`, `color`, `border-color`, `text-decoration-color`) with one refined easing token:

```css
--ease-editorial: cubic-bezier(0.22, 1, 0.36, 1);
--duration-fast: 160ms;
--duration-base: 240ms;
```

- **Link Underlines**: Subtle thickness/color shift toward `#122E22`.
- **Nav Active Indicator**: Crisp `1.5px` forest underline.
- **Disclosure Drawers (`Takeaway` / `BibTeX`)**: Instant accessible open/close with calm opacity fade (`prefers-reduced-motion` removes transition duration).
- **Clipboard Feedback (`Copy BibTeX` / `Copy Code` / `Copy Citation`)**: Inline text swap to `Copied ✓` for `2000 ms` + `aria-live="polite"` status announcement.
- **Publication / Lab Filters**: Clean row visibility update without jarring spring reflows.

---

## 7. Performance Budgets & Verification Matrix

| Visualization | Lazy Chunk Budget (gz) | Target Frame Rate | Draw Calls / Nodes | Memory / Leak Check |
| :--- | :---: | :---: | :---: | :--- |
| **Hero 3D B-DNA** (`three` + module) | `<= 165 KB` (post-LCP) | `60 fps` desktop, `>= 30 fps` mid-tier mobile | `< 15` draw calls, `< 15k` tris | `.destroy()` leaves `0` active RAF loops & releases GL context. |
| **Ecosystem-to-Genome** (`gsap` + ScrollTrigger) | `<= 40 KB` (desktop only) | `60 fps` scrub | SVG/Canvas2D composite layers | `gsap.matchMedia().revert()` removes all scroll listeners cleanly. |
| **Protein Family Network** (Canvas2D) | `<= 10 KB` (incl. JSON data) | `60 fps` ambient / instant hover | `55–75` nodes, `100–135` edges | Zero allocations inside RAF loop; clean resize observer teardown. |

### Required Visual & Behavioral Test Matrix (Phase 5 & Phase 6)

| Scenario | Expected Outcome |
| :--- | :--- |
| **Desktop Chrome / Safari / Firefox (Standard)** | SVG shows immediately (no blank box), WebGL B-DNA fades in smoothly, scroll journey interpolates scale bar, Protein Network isolates clusters on hover/click. |
| **Mid-Tier Mobile (`375–430 px`)** | Compact Hero DNA (or fast static fallback), zero scroll-pinning on Ecosystem-to-Genome, no horizontal overflow, comfortable `44×44 px` controls. |
| **`prefers-reduced-motion: reduce`** | Zero continuous rotation, zero GSAP scroll scrubbing, zero harmonic node drift; crisp static SVG/Canvas plates render cleanly with complete educational value. |
| **Manual `Pause motion` toggle ON** | All running loops stop immediately; preference persists across page reloads. |
| **WebGL Disabled / Context Lost** | Zero console crash; Hero falls back seamlessly to `DnaFallback.astro` SVG. |
| **JavaScript Disabled** | All prose, navigation, publications, blog math, CV, SVG plates, and direct Google Calendar booking link remain 100% readable and usable. |
| **Background Tab & Off-Screen Scroll** | CPU/GPU usage drops near `0%` when Hero or Network leaves the viewport or tab is hidden. |

---

## 8. Cross-References

- Design palette, typography & plate conventions: [`DESIGN.md`](./DESIGN.md)
- Bundle architecture & hydration strategy: [`ARCHITECTURE.md`](./ARCHITECTURE.md)
- Non-functional accessibility & motion requirements: [`PRD.md`](./PRD.md)
- Implementation rules for visualization modules: [`AGENTS.md`](./AGENTS.md)
- Phase 5 task checklist: [`TASKS.md`](./TASKS.md)
