# 分阶段实施计划（`TASKS.md`）

**项目：** 个人学术研究主页（`senmao.org` — 仓库：`smtian/senmao_org`）  
**当前状态：** **Phase 0–4 已全部完成，待确认启动 Phase 5（`/lab` Canvas2D 蛋白质家族网络与子域名共享 Tokens）**  
**排期原则：** **MVP 优先** — 先交付结构完整、可部署、经过 Playwright 验证的纯静态站点，再逐步叠加三大科学可视化。阶段编号与 [`ARCHITECTURE.md`](./ARCHITECTURE.md) 严格一致。

---

## Phase 0 — 规格修订、视觉确认与技术原型验证 *(已完成)*

- [x] **P0-01 (0A)** 完成六份中文规划文档同步修订（`PRD.md`、`DESIGN.md`、`ARCHITECTURE.md`、`ANIMATION.md`、`AGENTS.md`、`TASKS.md`）。
- [x] **P0-02 (0C)** 精确查询并锁定 Node.js `22.23.5`（`>=22.23.4 <23`）、pnpm `12.21.0`、Astro `7.5.3`、TypeScript `6.0.3`、Tailwind `4.3.5`、Wrangler `4.177.0`、Playwright `1.66.1` 等版本基线。
- [x] **P0-03 (0C)** 在隔离沙箱跑通技术原型 Spike：`pnpm install`（确认 pnpm 12 `allowBuilds`）、`astro check`、`tsc --noEmit`、`astro build`、`wrangler dev`（验证 `_headers` CSP 与真实 HTTP `404`）、Google Calendar 点击前零请求 + CSP 合规挂载、WebGL 禁用 SVG 降级、`10/10` Playwright + `@axe-core/playwright` 通过。
- [x] **P0-04 (0B)** 用户正式批准 **方案二 v3 — Premium Scientific Minimalism: Pure Space Black**（纯中性 `#08090B` 黑底 + 头像同源青玉/烟青/琥珀 B-DNA + 全站 `.media-seamless` 平滑圆角无痕图像融合 + `Manrope` / `Inter` / `JetBrains Mono`）。
- [x] **P0-05 (0B)** 同步更新六份文档并正式启动 Phase 1 开发（示例阶段先以明确标记 `isSampleFixture: true` / `isSampleProfile: true` 的占位数据推进）。

---

## Phase 1 — 核心骨架、设计系统与可部署 MVP 基础设施 *(已完成)*

*目标：建立锁定版本、纯中性星空黑视觉基线、含真实头像 `About Me` 且可通过 Workers Static Assets + Playwright 自动化验证的工程骨架。*

- [x] **P1-01** 初始化 `package.json`（精确锁版本，含 `@astrojs/markdown-remark@7.4.0`）、`pnpm-workspace.yaml`（`allowBuilds`）、`.nvmrc`、`.gitignore`（含 `public/katex/`）、`tsconfig.json`、`astro.config.mjs`（`output: 'static'`、`markdown.processor: unified(...)`、`inlineStylesheets: 'never'`、`assetsInlineLimit: 0`、`@tailwindcss/vite`、`github-dark-default` Shiki）。
- [x] **P1-02** 导入真实头像至 `src/assets/avatar.jpg`；配置自托管字体（`@fontsource-variable/manrope`、`@fontsource-variable/inter`、`@fontsource-variable/jetbrains-mono`）、`scripts/sync-katex.ts`（`prebuild` 按需外链至 `public/katex/`）、`src/styles/{tokens,global,print}.css`（含 `.media-seamless` 与 `/cv` 白底打印反转）及 `public/shared/tokens.css`。
- [x] **P1-03** 建立 `src/config/site.ts`（`isSampleProfile: true`）、`src/content.config.ts`（4 大集合统一 `isSampleFixture`，Zod v4 `z.url()`，`lab.license` 必填，`publications.openAccess` 默认 `false`，完整结构化 BibTeX 字段）与最小 `src/data/cv.yaml`。
- [x] **P1-04** 建立 `wrangler.jsonc`（Workers Static Assets + `not_found_handling: "404-page"`）、`public/_headers`、`public/_redirects`、`public/robots.txt`、`public/favicon.svg` 与 `@astrojs/sitemap`。
- [x] **P1-05** 构建 `BaseLayout.astro`、`ProseLayout.astro`、`Header.astro`、`Footer.astro`、`SeoHead.astro`、`MotionToggle.astro`、`CalendarFacade.astro`、`KatexStyles.astro`、`svg/DnaFallback.astro`（头像同源色）、`src/lib/{motion,seo}.ts` 及全套骨架路由（含 Home 首屏个人介绍 + 独立 `About Me` + `404.astro`）。
- [x] **P1-06** 编写 `scripts/check-fixtures.ts`、`.github/workflows/ci.yml` 与 Playwright + `@axe-core/playwright` 烟雾测试（`tests/e2e/smoke.spec.ts`），并在本地 `wrangler dev` 下完成全量实测通过（`21 passed, 1 skipped`）。

**退出条件（已满足）：** `pnpm check`（`0 errors / 0 warnings / 0 hints`）、`pnpm typecheck`、`pnpm check:fixtures`、`pnpm build`（`2.60s`，共享 CSS 无 KaTeX 库注入）与 `wrangler dev` + Playwright/axe-core 桌面/移动测试全绿（`21 passed, 1 skipped`）；`STRICT_NO_FIXTURES=true pnpm check:fixtures` 按预期阻断占位数据；零内联可执行脚本与 CSP 违规。

---

## Phase 2 — 完整纯静态学术 MVP（不含重型动效） *(已完成)*

*目标：一次性交付所有核心学术页面（配高质量静态圆角 SVG 图版）、Zotero/BibTeX 导入脚本与端到端测试。*

- [x] **P2-01** 制作清晰标记 `isSampleFixture: true` 的示例数据（4 大集合共 13 条 + `src/data/cv.yaml` + `src/lib/cv.ts`，含 `draft: true` 草稿与省略 `openAccess` 验证默认 `false`）。
- [x] **P2-02** 实现静态 SVG 图版组件：`EcoScalePlates.astro`（**严格双轨分离物理尺度与计算流程**）与 `ProteinNetFallback.astro`，统一包裹 `.media-seamless`。
- [x] **P2-03** 完善首页精选导览行（Research 双轨概要、Selected Publications、Lab 工具、Blog 笔记与 RSS 入口，保持纯中性 `#08090B` 细线排版）。
- [x] **P2-04** 完成 `/research` 与 `/research/[id]`（静态双轨图板 + 跨集合论文/工具关联）。
- [x] **P2-05** 完成 `src/lib/bibtex.ts`、`src/lib/publications.ts`、`scripts/import-bibtex.ts`（基于 `@retorquere/bibtex-parser` WASM `initSync` 增量合并并已实测 `--dry-run`）及 `/publications`（零后端筛选、URL Query 同步、展开 `Takeaway`/`Abstract`/`BibTeX`、一键复制 BibTeX/Citation、仅 `openAccess: true` 标示）。
- [x] **P2-06** 完成学术博客（`hasMath` 条件外链 KaTeX、可键盘聚焦滚动公式 `tabindex="0"`、Shiki 暗色代码块一键复制、GFM 脚注、粘性 ToC、`/blog` 标签筛选、`/blog/[id]`、`/rss.xml` 剔除草稿）。
- [x] **P2-07** 完成 `/lab` 与 `/lab/[id]`（静态 `ProteinNetFallback` + 键盘可达集群隔离按钮、工具筛选、显式开源协议、`SoftwareApplication` JSON-LD、一键复制引用）。
- [x] **P2-08** 完善 `/cv`（同步 `publications`/`lab`、白底 `@media print` 反转实测 `rgb(255,255,255)` / `rgb(0,0,0)`、读取手动维护 `public/cv/cv.pdf` 字节数与更新日期）。
- [x] **P2-09** 补充 MVP Playwright E2E 与 `@axe-core/playwright` 测试（`tests/e2e/mvp.spec.ts`），连同 `smoke.spec.ts` 在桌面/移动全量实测通过（`43 passed, 1 skipped`）。

**退出条件（已满足）：** 完整学术站点在**零动画库（无 Three.js、无 GSAP）**状态下构建 16 页（`3.53s`），全站单页 JS `< 2 KB gz`，全路由通过 `wrangler dev` + Playwright + `@axe-core/playwright` WCAG 2.2 AA 测试（`43 passed, 1 skipped`）。

---

## Phase 3 — 首页主视觉：头像同源色 3D B-DNA 双螺旋（Three.js） *(已完成)*

*目标：安装 `three@0.188.0` / `@types/three@0.188.0`，仅在 `/` 首页渐进增强唯一的 WebGL 主视觉。*

- [x] **P3-01** 实现 `src/visualizations/dna-helix.ts`（`10.5 bp/turn`、`~140°` 沟偏移、青玉珠光 `#DCECE5`/`#9CB5AB` + 烟青玻璃 `#6F7F74` + 暖琥珀 `#E2B970` 分段碱基对与伴生菌丝/孢子、`FogExp2('#08090B')` 零绿雾、`webglcontextlost` 回退与 `.destroy()`）。
- [x] **P3-02** 核验打包体积（`dna-helix.*.js` 懒加载 chunk `137.42 KB gz`，仅由 `/` 引用；首页入口 `1.38 KB gz`；无 `gsap`）并运行 Playwright 减弱动效、暂停持久化、`--disable-webgl` 与 SwiftShader WebGL2 挂载/恢复回归测试（`51 passed, 3 skipped`）。

**退出条件（已满足）：** 全站 WebGL 上下文上限 `= 1`，仅首页按需加载 Three.js；无 JS、减弱动效、暂停状态、禁用 WebGL 与 `webglcontextlost` 均优雅回退 SVG。

---

## Phase 4 — `/research` 页面：Ecosystem-to-Genome 双轨视觉叙事（GSAP） *(已完成)*

*目标：安装 `gsap@3.15.1`，在研究页面增加桌面端克制的滚动画卷，严格分离物理尺度与计算流程。*

- [x] **P4-01** 实现 `src/visualizations/eco-journey.ts`（仅 `>= 1024px` 在 `gsap.matchMedia()` 内懒加载 GSAP + ScrollTrigger，`scrub: 0.6`，零 scroll-jacking 与文本透明衰减）及粘性双轨 HUD（`EcoScalePlates.astro`）。
- [x] **P4-02** 核验物理轨道（`10⁴ m → 10⁻¹⁰ m (Å)`）与计算轨道（无米制单位）滚动同步及移动端静态堆叠体验；`eco-journey.*.js` 懒加载 `43.46 KB gz`（`39.19 KB br`；预算已校准至 `<= 46 KB gz`），`/research` 入口 `511 B gz`；全量 Playwright 回归通过（`56 passed, 6 skipped`）。

**退出条件（已满足）：** GSAP 绝不出现在 `/`、`/lab` 或其他页面；移动端与减弱动效下无任何滚动固定、跳变或 GSAP 下载。

---

## Phase 5 — `/lab` 页面：动态蛋白质家族网络与子域名视觉契约

*目标：在工具门户引入包裹于 `.media-seamless` 的交互式序列相似性网络并输出独立工具共享 Tokens。*

- [ ] **P5-01** 准备确定性预计算图数据 `src/data/protein-network.json`（`55–75` 节点、`100–135` 边、暖琥珀多结构域桥接节点）。
- [ ] **P5-02** 实现 `src/visualizations/protein-network.ts`（DPR 缩放 Canvas2D、微幅呼吸漂移、悬停/点击集群隔离）并与键盘可访问 DOM 按钮及 `aria-live="polite"` 面板双向同步。
- [ ] **P5-03** 核验 `public/shared/tokens.css` CORS 响应头并补齐 `<tool>.senmao.org` CNAME 接入指引。

**退出条件：** Canvas2D 网络支持完整键盘操作与减弱动效静止模式；`/lab` 零 WebGL、零 GSAP、零运行时 GitHub API 请求。

---

## Phase 6 — 真实数据清零 Fixture、全面加固与生产发布

*目标：完成真实学术资料替换、在线实链复测并正式上线 `senmao.org`。*

- [ ] **P6-01** 使用 Zotero `.bib` 导入真实论文，替换所有 `isSampleFixture: true` / `isSampleProfile: true` 示例、真实开源协议与手动 `public/cv/cv.pdf`；运行 `STRICT_NO_FIXTURES=true pnpm check:fixtures` 确认归零。
- [ ] **P6-02** 使用真实 Google Calendar Appointment URL 在线复测 iframe 渲染与 CSP 兼容性。
- [ ] **P6-03** 全站执行 Lighthouse（桌面 + 移动）与全量 Playwright + `@axe-core/playwright` 回归测试。
- [ ] **P6-04** 校验 JSON-LD、Highwire/Scholar Meta、OpenGraph、`sitemap-index.xml`、`robots.txt` 与 `/rss.xml`。
- [ ] **P6-05** 连接 `smtian/senmao_org` 至 Cloudflare Workers Builds，绑定自定义域名 `senmao.org`，核验 HTTPS、响应头与 `404` 行为，并打 `v1.0.0` Tag。

---

## Post-v1 可选演进（不在本轮范围内）
- 按需评估将 CV PDF 升级为 CI Typst 自动编译；
- 视需要为独立工具子域名建立统一模板；
- 如需可基于现有语义变量扩展浅色阅读模式。
