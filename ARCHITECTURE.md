# 技术架构、版本锁定与原型验证（`ARCHITECTURE.md`）

**Research** — `/research/gmgc/` 原版本化地址由静态 _redirects 永久跳转至 GMGC 详情页。

**项目：** 个人学术研究主页（`senmao.org` — 仓库：`smtian/senmao_org`）  
**当前状态：** Phase 0–7 已完成，Phase 8 进行中
**部署目标：** **Cloudflare Workers Static Assets**（纯静态 `output: 'static'`，零后端脚本）

**Phase 7** — 论文按年份、作者身份、月份和题名排序，身份判断集中在 src/lib/publications.ts。shortVenue 与 oral 是可选人工字段，导入时保留。CV 数据新增 projects、awards 和 volunteering 数组，含 period、title、description。Google Scholar 个人链接进入 Person.sameAs。

---

## 1. 架构评估与核心技术决策

| 层级 | 选型与策略 | 核心优势 | 风险与权衡 | 最终决策 |
| :--- | :--- | :--- | :--- | :--- |
| **前端框架** | **Astro 7.5.3**（`output: 'static'`） | 零默认 JS；Content Layer API（Zod v4）；原生 MDX 与 Shiki；由 Cloudflare 长期支持 | 旧教程仍用废弃 `src/content/config.ts` 与 `entry.slug`；引入 React 会白增 ~45 KB | 全站纯静态 + **Vanilla TypeScript Islands**，核心页面不引入 React/Vue/Svelte |
| **类型系统** | **TypeScript 6.0.3**（`strict: true`） | 强约束内容 Schema、引用生成与可视化清理 | `@astrojs/check@0.9.12` 当前仅兼容 TS `^5.0.0 \|\| ^6.0.0`，**禁止拉取 TS 7.x** | 精确锁定 `6.0.3`，CI 强制 `astro check && tsc --noEmit` |
| **样式方案** | **Tailwind CSS v4.3.5**（`@tailwindcss/vite`） | CSS-first `@theme` Tokens；构建速度极快 | 旧插件 `@astrojs/tailwind` 与 `tailwind.config.js` 已废弃 | 仅使用 `@tailwindcss/vite`，Tokens 集中于 `src/styles/tokens.css`（纯中性 `#08090B` + `.media-seamless`） |
| **视觉字体** | **自托管现代无衬线 + 等宽** | 零 Google Fonts CDN 请求；隐私合规且无字体闪烁 | 须确保 variable font 中文回退顺滑 | `@fontsource-variable/manrope@5.3.2`、`@fontsource-variable/inter@5.3.2`、`@fontsource-variable/jetbrains-mono@5.3.1` |
| **3D 渲染** | **Three.js 0.188.0**（Phase 3 已上线，仅 `/` 首页） | 精准表达头像同源色半透明 B-DNA、菌丝与孢子 | 懒加载包 `137.42 KB gz`；多 WebGL 上下文易崩溃 | **全站最多 1 个 WebGL 上下文**，仅服务于首页 Hero 3D B-DNA，首帧前以 SVG 占位 |
| **滚动叙事** | **GSAP 3.15.1 + ScrollTrigger**（Phase 4 已上线，仅 `/research`） | 2025 年起标准许可免费；`matchMedia()` 易清理 | 劫持滚动破坏阅读体验 | 仅在 `/research` 桌面端（`>= 1024px`）懒加载，禁止 scroll-jacking |
| **Personal Lab 门户** | **Astro `astro:assets` 图片优化 + `.media-seamless`**（Phase 5 重构） | 零动画库/Canvas 开销，聚焦真实封面、截图与状态展示 | 需合理适配不同比例截图 | **取消必做 Canvas2D 蛋白质家族网络**；支持未部署、非开源及非科研项目 |
| **博客与数学** | **MDX + Build-time KaTeX + Shiki 暗色主题** | 编译期静态输出 HTML/MathML，零运行时公式 JS | Vite 会将组件内 CSS import 提升至共享 `BaseLayout.css` | `@astrojs/markdown-remark@7.4.0`（`markdown.processor: unified(...)`）+ `remark-math` + `rehype-katex`；`prebuild` 运行 `scripts/sync-katex.ts` 将 `katex.min.css` 与 `.woff2` 拷贝至 gitignored `public/katex/`，**`KatexStyles.astro` 仅在 `hasMath: true` 页面通过 `<link>` 引入**；Shiki 采用 `github-dark-default` |
| **文献管理** | **Zotero / BibTeX 离线 CLI 导入** | 复用学术工作流，纯静态零后端 | 需保护手工补充字段 | `scripts/import-bibtex.ts` 基于 `@retorquere/bibtex-parser` 增量合并并经 Zod 校验 |
| **日程预约** | **Google Calendar 预约外链** | 自动时区转换、零后端 | 直接嵌入 iframe 会带来 Cookie 与首屏拖累 | 点击前网络请求严格为 `0`；点击后在 CSP `frame-src https://calendar.google.com` 下挂载 |
| **独立项目接入** | **可选子域名联邦 + 弹性静态注册表** | 故障与依赖完全隔离，支持任意技术栈与视觉主题 | 需按需在 Cloudflare DNS 配置 `<tool>` CNAME | 独立部署可绑定 `https://<tool>.senmao.org`，**不强制使用相同技术栈或主题**（`/shared/tokens.css` 仅作可选） |
| **静态托管** | **Cloudflare Workers Static Assets** | 2026 Cloudflare 官方新项目首选；原生支持 `_headers`/`_redirects` 与 `404-page` | 需维护 `wrangler.jsonc` | **主选 Workers Static Assets**（`assets.directory: "./dist"`，无 SSR 适配器） |
| **CV PDF** | 浏览器打印预览 | 自动同步网页资料 | 导出时选择保存为 PDF |
| **自动化验证** | **Playwright 1.66.1 + `@axe-core/playwright` 4.14.1** | 实测 CSP、降级、404、无障碍与双端视口 | 需 CI 安装/复用 Chromium | Phase 1 起接入；Phase 8 汇入强制发布门禁 `pnpm check:release` |

---

## 2. 锁定依赖版本基线（2026-12-23 已查询验证）

`package.json` 精确锁定版本号，并在 `pnpm-workspace.yaml` 配置 `allowBuilds`：

| 依赖 / 运行时 | 锁定版本 | 兼容与阶段说明 |
| :--- | :---: | :--- |
| **Node.js** | `22.23.5`（约束 `>=22.23.4 <23`） | `astro@7.5.3` 强制 `>=22.23.4`；**Node 22 原生支持直接运行 `.ts` CLI 脚本** |
| **pnpm** | `12.21.0`（`packageManager`） | 须在 `pnpm-workspace.yaml` 用 `allowBuilds` 放行 `esbuild`、`sharp`、`workerd` |
| `astro` | `7.5.3` | 核心静态站点框架（Content Layer API，Zod v4 须用 `z.url()` 而非废弃的 `z.string().url()`） |
| `@astrojs/markdown-remark` | `7.4.0` | Astro 7 默认改用 Sätteri；启用 `remark-math`/`rehype-katex` 须显式配置 `markdown.processor: unified(...)` |
| `@astrojs/check` | `0.9.12` | peerDependencies 要求 `typescript ^5.0.0 \|\| ^6.0.0` |
| `typescript` | **`6.0.3`** | **禁止升至 7.x**（peer 冲突） |
| `tailwindcss` / `@tailwindcss/vite` | `4.3.5` / `4.3.5` | CSS-first `@theme` |
| `@astrojs/mdx` / `sitemap` / `rss` | `8.2.1` / `3.7.8` / `4.0.20` | `@astrojs/mdx@8.2.1` 要求 `astro ^7.5.0` |
| `remark-math` / `rehype-katex` / `katex` | `6.0.0` / `7.0.1` / `0.19.1` | Build-time 数学公式；经 `scripts/sync-katex.ts` 按需外链 |
| `@fontsource-variable/manrope` | `5.3.2` | 自托管现代几何无衬线标题字体 |
| `@fontsource-variable/inter` | `5.3.2` | 自托管正文字体 |
| `@fontsource-variable/jetbrains-mono` | `5.3.1` | 自托管等宽数据/代码字体 |
| `@retorquere/bibtex-parser` | `16.0.1` | Zotero / Better BibTeX 离线 CLI 解析（须通过 `import.meta.resolve('.../bibtex_parser_bg.wasm')` + `initSync` 初始化 WASM） |
| `js-yaml` / `@types/js-yaml` / `@types/node` | `5.6.1` / `4.0.9` / `22.20.8` | YAML 解析（`js-yaml` v5 无默认导出，须用 `import { load } from 'js-yaml'`）与脚本类型 |
| `wrangler` | `4.177.0` | Workers Static Assets 本地仿真与部署 |
| `@playwright/test` / `@axe-core/playwright` | `1.66.1` / `4.14.1` | E2E 与 WCAG 2.2 AA 自动化验证 |
| `three` / `@types/three` | `0.188.0` / `0.188.0` | *Phase 3 按需安装引入（仅 `/` 首页）* |
| `gsap` | `3.15.1` | *Phase 4 按需安装引入（仅 `/research` 桌面端）* |

> **pnpm 12 必需配置（`pnpm-workspace.yaml`）**：
> ```yaml
> packages:
>   - .
> allowBuilds:
>   esbuild: true
>   sharp: true
>   workerd: true
> ```

---

## 3. Phase 0C 关键技术原型（Spike）实测基准

已在仓库外隔离沙箱验证 `astro@7.5.3` + `tailwindcss@4.3.5` + `typescript@6.0.3` + `three@0.188.0` + `wrangler@4.177.0` + Playwright + axe-core：

- **`pnpm install`**：329 个包零 peer 错误（确认 `pnpm 12` 必须使用 `allowBuilds`）。
- **`astro check` + `tsc --noEmit`**：`0 errors / 0 warnings / 0 hints`。
- **`astro build` 分包实测（1.44 s）**：首页入口 JS **`1.64 KB gz`**；`/contact` 门面 JS **`0.30 KB gz`**；全局 CSS **`3.58 KB gz`**；懒加载 Three.js chunk **`135.34 KB gz`**（隔离于非首页）。
- **CSP 与零内联脚本**：设置 `build.inlineStylesheets: 'never'` 与 `vite.build.assetsInlineLimit: 0` 后，产出纯外部脚本/样式，严格 `script-src 'self'` 下 **0 违规**。
- **Workers Static Assets**：`wrangler dev` 实测 `/` 返回 `200 OK`、未知路径返回真实 **`HTTP 404`** 与自定义 `404.html`，完整携带安全响应头。
- **Playwright + axe-core**：桌面 `1440px` + 移动 `390px` **`10 / 10` 通过**（SVG 兜底、WCAG 2.2 AA、Pause 持久化、`prefers-reduced-motion`、Calendar 零预请求 + 挂载 `iframe`、HTTP 404、`--disable-webgl` 降级）。*(真实 Google Calendar URL 将于 Phase 8 在线复测。)*

---

## 4. 系统架构总览

```mermaid
flowchart TD
    Zotero["Zotero / Better BibTeX (.bib)"] --> ImportCLI["离线 CLI: scripts/import-bibtex.ts"]
    ImportCLI --> Pubs["src/content/publications"]

    Author["研究者 / Git 仓库 (smtian/senmao_org)"] --> CI["GitHub Actions CI / Phase 8 check:release 门禁"]
    Pubs --> Content["Astro Content Layer (src/content.config.ts + Zod v4)"]
    Content --> Blog["Blog MDX (Build-time KaTeX + Shiki Dark)"]
    Content --> Research["Research 专论 (MDX)"]
    Content --> LabReg["Personal Lab 项目注册表 (MDX，含可选封面/截图)"]
    Assets["src/assets/{avatar.jpg,lab/*} (astro:assets 优化)"] --> Build["Astro 7.5.3 Static Build (Tailwind v4 + Manrope/Inter/JetBrains Mono)"]
    CVData["src/data/cv.yaml"] --> Build
    Blog --> Build
    Research --> Build
    LabReg --> Build
    Build --> Dist["纯静态产物 dist/ (_headers + _redirects + 404.html)"]
    Dist --> Workers["Cloudflare Workers Static Assets (wrangler.jsonc)"]

    ExtApp["独立项目仓库 (任意技术栈与视觉主题，或未部署/私有)"] --> ExtDeploy["可选独立部署 (https://<tool>.senmao.org 等)"]
    ExtDeploy -. "可选静态链接 (零运行时 Coupling)" .-> LabReg
    Workers -. "可选参考 public/shared/tokens.css" .-> ExtDeploy

    Visitor["访问者浏览器"] --> Workers
    Visitor -- "点击打开新标签页" --> GCal["Google Calendar Appointment Scheduling"]
    Visitor -- "按需跳转" --> ExtDeploy
```

### `wrangler.jsonc` 核心配置
```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "senmao-org",
  "compatibility_date": "2026-12-23",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "404-page"
  }
}
```

---

## 5. 目录结构规划

```text
senmao_org/
├── .github/workflows/ci.yml       # check, tsc, check:fixtures, build, wrangler + Playwright E2E
├── scripts/
│   ├── import-bibtex.ts           # Phase 2: Zotero/Better BibTeX (.bib) 增量导入脚本
│   ├── check-fixtures.ts          # 全集合 isSampleFixture + site.ts isSampleProfile 检查
│   └── sync-katex.ts              # prebuild 拷贝 KaTeX CSS 与 .woff2 至 public/katex/
├── public/
│   ├── _headers                   # 安全响应头（严格 CSP、缓存策略、shared tokens CORS）
│   ├── _redirects
│   ├── robots.txt
│   ├── favicon.svg                # 星空黑极简发光节点图标
│   ├── katex/                     # (gitignored) prebuild 生成，仅 hasMath 页面按需外链
│   └── shared/tokens.css          # 供独立项目按需参考的 Space Black 变量（非强制）
├── tests/e2e/                     # Playwright + @axe-core/playwright 测试套件
├── src/
│   ├── assets/
│   │   ├── avatar.jpg             # 用户真实上传的半透明荧光菌丝树头像（astro:assets 处理）
│   │   └── lab/                   # Phase 5+: Personal Lab 真实项目封面与截图
│   ├── config/site.ts             # 唯一真实来源：域名、身份、导航、学术链接、日历 URL、CV 信息
│   ├── content.config.ts          # Content Layer API（glob loader + Zod v4 + entry.id）
│   ├── content/{blog,research,publications,lab}/
│   ├── data/cv.yaml               # CV 数据（已取消必做 protein-network.json）
│   ├── layouts/{BaseLayout.astro,ProseLayout.astro}
│   ├── pages/
│   │   ├── index.astro            # 精简首页（Hero B-DNA + 独立 About Me + 精选导览）
│   │   ├── 404.astro
│   │   ├── rss.xml.ts             # Phase 2: 静态 /rss.xml
│   │   ├── cv.astro               # 网页 CV + 白底打印 + 手动 PDF 下载
│   │   ├── contact.astro          # Google Calendar 预约外链
│   │   ├── publications.astro     # Phase 2: 多维筛选 + BibTeX 复制
│   │   ├── research/{index.astro,[id].astro}   # Phase 2/4: 双轨叙事
│   │   ├── blog/{index.astro,[id].astro}       # Phase 2: MDX + KaTeX + Shiki Dark
│   │   └── lab/{index.astro,[id].astro}        # Phase 5: Personal Lab 独立项目展示门户
│   ├── components/
│   │   ├── svg/{DnaFallback,EcoScalePlates}.astro  # ProteinNetFallback.astro 于 Phase 5 下线/归档
│   │   └── {Header,Footer,SeoHead,MotionToggle,KatexStyles}.astro
│   ├── visualizations/            # 仅 dna-helix.ts (Phase 3) 与 eco-journey.ts (Phase 4)
│   ├── lib/{motion,seo,bibtex,publications,reading-time,cv}.ts
│   └── styles/{tokens,global,print}.css
├── astro.config.mjs               # output: 'static', inlineStylesheets: 'never', @tailwindcss/vite
├── wrangler.jsonc
├── pnpm-workspace.yaml            # allowBuilds: esbuild, sharp, workerd
├── .nvmrc                         # 22.23.5
├── tsconfig.json
├── package.json
└── {PRD,DESIGN,ARCHITECTURE,ANIMATION,AGENTS,TASKS}.md
```

---

## 6. Content Layer Schema（`src/content.config.ts`）

所有集合均使用 **`entry.id`**（禁止废弃 `entry.slug`），并统一包含 **`isSampleFixture: z.boolean().default(false)`**：

- **`blog`**：`title`、`description` (`max(180)`)、`pubDate`、`updatedDate?`、`category`、`tags[]`、`hasMath` (`default(false)`)、`draft` (`default(false)`)、`relatedResearchIds[]`、`ogImage?`、**`isSampleFixture`**
- **`research`**：`title`、`shortTitle?`、`summary`、`status`、`period`、`domains[]`、`order`、`featured`、`collaborators[]`、`funding[]`、`repoUrl?`、`dataUrl?`、`relatedPublicationIds[]`、`relatedToolIds[]`、**`isSampleFixture`**
- **`publications`**：`title`、`authors[]`（含 `name`/`family?`/`given?`/`isSelf`/`isCoFirst`/`isCorresponding`）、`year`、`month?`、`venue`、`shortVenue?`、`oral?`、`type`、`status`、**`openAccess: z.boolean().default(false)`**、完整结构化 BibTeX 字段（`citationKey?`、`bibtexType?`、`volume?`、`issue?`、`pages?`、`publisher?`、`booktitle?`、`editor?`、`eprint?`、`archivePrefix?`、`issn?`、`isbn?`、`url?`、`doi?`、`rawBibtex?`）、`domains[]`、`takeaway`、`abstract?`、`pdfUrl?`、`preprintUrl?`、`codeUrl?`、`dataUrl?`、`featured`、**`isSampleFixture`**
- **`lab`（Phase 5 弹性 Schema，已生效）**：
  - 核心必填：`title`、`tagline`、`category`（`'Website' | 'Scientific Software' | 'Utility' | 'Experiment'`）、`status`（`'Live' | 'Beta' | 'In Development' | 'Local' | 'Concept' | 'Archived'`）、**`isSampleFixture`**
  - 全部可选：`coverImage?`、`coverAlt?`、`screenshots?`（含 `src`/`alt`/`caption?`）、`launchUrl?`、`repoUrl?`、`docsUrl?`、`runtimeType?`、`version?`、`lastUpdated?`、`domains[]`、`tags[]`、`stack[]`、**`license?`（可选，但严禁默认 `MIT`，仅显式填写时展示）**、`paperId?`、`doi?`、`citation?`、`featured`、`order`

### `public/_headers`（严格 CSP）
```text
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: https:; frame-src https://calendar.google.com; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'

/_astro/*
  Cache-Control: public, max-age=31536000, immutable


/shared/tokens.css
  Access-Control-Allow-Origin: *
  Cache-Control: public, max-age=86400
```

---

## 7. 实施阶段概览（与 `TASKS.md` 严格对齐）

- **Phase 0** *(已完成)* — 规格修订（0A）、视觉设计稿确认（0B，方案二 v3 已批准）与技术原型验证（0C）
- **Phase 1** *(已完成)* — 核心骨架、Space Black 设计系统与 Workers Static Assets 基础设施
- **Phase 2** *(已完成)* — 完整纯静态学术 MVP（精简首页 + 全页面 + Zotero 导入 + Playwright E2E）
- **Phase 3** *(已完成)* — 首页主视觉：头像同源色 3D B-DNA 双螺旋动画（Three.js）
- **Phase 4** *(已完成)* — `/research` 页面：Ecosystem-to-Genome 双轨视觉叙事（GSAP）
- **Phase 5** *(已完成)* — **Personal Lab**：重构为个人独立网站、科研软件、实用工具与实验性项目门户（封面/截图、弹性元数据、取消必做 Canvas2D SSN）
- **Phase 6** *(已完成)* — **Real Academic Content**：完善真实个人资料、论文、CV、学术账号、Calendar 配置，删除虚构示例并支持优雅空状态
- **Phase 7** *(已完成)* — **Visual & UX Refinement**：统一视觉语言、清除开发态文案/阶段编号/占位字样、完善响应式与博客阅读体验
- **Phase 8** *(进行中)* — **Production Release**：建立强制发布质量检查门禁，完成真实预约、性能、SEO、安全验收并部署至 Cloudflare `senmao.org`

---

## 8. 交叉引用

- 产品需求与内容清单：[`PRD.md`](./PRD.md)
- 视觉规范与 `.media-seamless` 图像标准：[`DESIGN.md`](./DESIGN.md)
- 可视化细节与降级矩阵：[`ANIMATION.md`](./ANIMATION.md)
- 工程约束与操作手册：[`AGENTS.md`](./AGENTS.md)
- Phase 0–8 任务清单：[`TASKS.md`](./TASKS.md)

## Phase 8 发布约定

CI 锁定 Node 22.23.5、pnpm 12.21.0，产物检查使用 parse5 8.1.1 和 es-module-lexer 3.0.6，Lighthouse 13.0.1 使用兼容的 OpenTelemetry API 1.9.0。verify 在本地 Worker 上运行 E2E 和性能检查。仅 main 可将 dist 与 wrangler.jsonc 归档，deploy 核验 SHA-256 与 main HEAD 后直接发布。workers_dev 与 preview_urls 关闭，域名在控制台管理。 详见[发布手册](./DEPLOYMENT.md)。
