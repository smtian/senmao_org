# 分阶段实施计划（`TASKS.md`）

**项目：** 个人学术研究主页（`senmao.org` — 仓库：`smtian/senmao_org`）  
**当前状态：** **Phase 0–4 已完成 — Phase 5–8 修订计划待确认**  
**排期原则：** 保留已完成的两项核心科学可视化（`/` 3D B-DNA 与 `/research` 双轨 GSAP），不再增加缺乏实际使用场景的复杂动效，聚焦 **Personal Lab、真实内容入驻、体验精修与强制发布门禁**。阶段编号与 [`ARCHITECTURE.md`](./ARCHITECTURE.md) 严格一致。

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

## Phase 5 — Personal Lab（个人独立应用与项目门户重构） *(待确认)*

*目标：取消必做蛋白质家族 Canvas2D 网络，将 `/lab` 重新定位为本人独立开发的网站、科研软件、实用工具及实验性项目的展示与访问门户。*

- [ ] **P5-01** 重构 `src/content.config.ts` 中 `lab` 集合 Schema：核心必填字段精简为 `title`、`tagline`、`category`（网站 / 科研软件 / 实用工具 / 实验性项目）、`status`（支持未部署状态如 `In Development` / `Local` / `Concept` / `Archived`）、`isSampleFixture`；其余字段（`coverImage`、`coverAlt`、`screenshots`、`launchUrl`、`repoUrl`、`docsUrl`、`runtimeType`、`version`、`lastUpdated`、`domains`、`tags`、`stack`、`license`、`paperId`、`doi`、`citation`）全部改为可选，**且 `license` 仍严禁默认 `MIT`**（允许未部署、非开源与非科研项目）。
- [ ] **P5-02** 从 `/lab` 移除必做的蛋白质家族网络（Canvas2D SSN 取消，Phase 2 占位组件 `ProteinNetFallback.astro` 同步下线或归档）；支持通过 `astro:assets` 管理项目封面与实际截图，并统一套用 `.media-seamless` 圆角羽化。
- [ ] **P5-03** 重构 `/lab` 门户页：以项目封面、真实截图预览、简介、上线状态、类别筛选及可选入口（在线地址 / 源码 / 文档）为核心；无在线地址或非开源项目优雅隐藏对应按钮并标注状态，零强制技术栈/主题耦合。
- [ ] **P5-04** 重构 `/lab/[id]` 详情页：支持多图截图画廊（`.media-seamless`）、按存在条件渲染的元信息区（版本、显式协议、技术栈、伴随论文/DOI/引用）、正文说明与可选 `<tool>.senmao.org` 子域名说明。
- [ ] **P5-05** 同步更新首页 `04 / Lab` 预览行、`tests/e2e/` 测试（覆盖未部署、无源码、无协议、非科研项目与带封面/截图项目）与 `AGENTS.md` 维护指南；保留独立子域名接入文档，不强制统一技术栈或视觉主题。

**退出条件：** `/lab` 零 Canvas2D SSN、零 WebGL、零 GSAP、零运行时 GitHub API 请求；覆盖已部署/未部署、开源/非开源、科研/非科研及带截图项目，通过 `astro check`、`tsc`、`build` 与 Playwright + axe-core WCAG 2.2 AA。

---

## Phase 6 — Real Academic Content（真实学术内容入驻与 Fixture 清零） *(待确认)*

*目标：仅基于作者提供并确认可公开的真实资料完善全站内容，彻底删除虚构示例数据，并为未填充栏目设计体面的空状态。*

- [ ] **P6-01** 更新 `src/config/site.ts` 真实身份信息（全名、职位/身份、所属机构、时区、个人简介、Email、ORCID、Google Scholar、GitHub、真实 Google Calendar Appointment URL），并将 `isSampleProfile` 设为 `false`。
- [ ] **P6-02** 入驻作者确认可公开的研究项目（`src/content/research/`）、博客文章（`src/content/blog/`）与真实 Personal Lab 项目及实际封面/截图（`src/content/lab/`、`src/assets/lab/`）。
- [ ] **P6-03** 使用 `pnpm import:bib` 从真实 Zotero / Better BibTeX `.bib` 文件导入论文至 `src/content/publications/`，逐条核对 `takeaway`、`domains`、作者角色与 `openAccess`（保持默认 `false`）。
- [ ] **P6-04** 填写真实 `src/data/cv.yaml`（严格核验后公开）并替换手动维护的 `public/cv/cv.pdf` 与更新日期。
- [ ] **P6-05** 彻底删除全部 `isSampleFixture: true` 示例文件；为尚未填充或暂时为空的栏目（如暂无博客、暂无某类项目或暂无论文）设计简洁克制的正式空状态；运行 `STRICT_NO_FIXTURES=true pnpm check:fixtures` 确认归零。

**退出条件：** 全站零虚构履历/论文/占位示例，`pnpm check:prod` 退出码为 `0`；空栏目均展示清晰友好的自然空状态，无报错或破损布局。

---

## Phase 7 — Visual & UX Refinement（视觉统一、去开发态文案与阅读体验） *(待确认)*

*目标：以最终真实内容审视全站细节，统一 Premium Scientific Minimalism 语言并彻底清除面向开发者的内部文字。*

- [ ] **P7-01** 全站视觉一致性走查：校准 Pure Space Black 留白、字号层级、分割线节奏、`.media-seamless` 圆角羽化效果、空状态样式与 `/cv` 白底打印排版。
- [ ] **P7-02** 彻底清除面向用户的页面中所有开发者技术说明、阶段编号（`Phase X`）以及测试/占位提示文字（如 `isSampleFixture`、`openAccess 默认 false`、`SAMPLE` 徽章、内部技术栈说明等）。
- [ ] **P7-03** 平衡动效与内容主体：保留 `/` 3D B-DNA 与 `/research` 双轨 GSAP 动画，优化首屏与关键板块视觉重心，突出真实个人身份、科研项目与 Personal Lab 应用入口。
- [ ] **P7-04** 精细打磨桌面端 / 平板 / 移动端响应式体验与博客阅读体验（行宽、标题间距、公式横向滚动、代码块复制按钮、图注、脚注与 ToC 导航）。

**退出条件：** 全站公开文案零开发态术语与阶段编号；桌面/平板/移动三端与深色/打印两套媒介均呈现完整一致的学术个人品牌质感。

---

## Phase 8 — Production Release（强制发布门禁与 Cloudflare 上线） *(待确认)*

*目标：建立可重复执行的正式发布质量门禁，完成真实预约、性能、SEO、安全验证并部署至 `senmao.org`。*

- [ ] **P8-01** 建立正式发布前强制质量检查脚本（如 `pnpm check:release`）并接入 CI/发布检查：串联 `astro check`、`tsc --noEmit`、`STRICT_NO_FIXTURES=true pnpm check:fixtures`、开发态文案/阶段编号泄漏扫描、静态构建与 JS/CSS 体积预算校验、以及 Playwright + `@axe-core/playwright` 全量测试。
- [ ] **P8-02** 使用真实 Google Calendar Appointment Scheduling URL 进行在线实链复测，确认点击前零请求、点击后在 `frame-src https://calendar.google.com` 下正常渲染且无 CSP 违规。
- [ ] **P8-03** 全站执行 Lighthouse 性能/无障碍/最佳实践/SEO 审计（桌面 + 移动），核验 CLS / INP / LCP 与分包隔离（Three.js 仅 `/`，GSAP 仅 `/research` 桌面端）。
- [ ] **P8-04** 校验 SEO 与安全响应头：JSON-LD（`Person`、`ScholarlyArticle`、`BlogPosting`、`SoftwareApplication`）、Highwire/OpenGraph Meta、`sitemap-index.xml`、`robots.txt`、`/rss.xml`、严格 CSP 与缓存策略。
- [ ] **P8-05** 连接 `smtian/senmao_org` 至 Cloudflare Workers Static Assets 生产构建，绑定自定义域名 `senmao.org`（及按需配置独立项目子域名 CNAME），在线核验 HTTPS、响应头、真实 HTTP `404` 页面及下载 `/cv/cv.pdf`，最后打 `v1.0.0` Tag。

**退出条件：** `pnpm check:release` 全绿，真实预约、SEO、安全与 Lighthouse 达标，`https://senmao.org` 正式稳定上线。

---

## Post-v1 可选演进（不在本轮范围内）
- 按需评估将 CV PDF 升级为 CI Typst 自动编译；
- 仅在未来确有实际研究展示需求时，以独立子域名应用形式构建交互式蛋白质家族网络或专用可视化；
- 如需可基于现有语义变量扩展浅色阅读模式。
