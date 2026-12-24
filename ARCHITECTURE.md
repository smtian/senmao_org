# 技术架构、版本锁定与原型验证（`ARCHITECTURE.md`）

**项目：** 个人学术研究主页（`senmao.org` — 仓库：`smtian/senmao_org`）  
**当前状态：** Phase 0–4 已全部通过 — **待确认启动 Phase 5（`/lab` Canvas2D 蛋白质家族网络与子域名共享 Tokens）**  
**部署目标：** **Cloudflare Workers Static Assets**（纯静态 `output: 'static'`，零后端脚本）

---

## 1. 架构评估与核心技术决策

| 层级 | 选型与策略 | 核心优势 | 风险与权衡 | 最终决策 |
| :--- | :--- | :--- | :--- | :--- |
| **前端框架** | **Astro 7.5.3**（`output: 'static'`） | 零默认 JS；Content Layer API（Zod v4）；原生 MDX 与 Shiki；由 Cloudflare 长期支持 | 旧教程仍用废弃 `src/content/config.ts` 与 `entry.slug`；引入 React 会白增 ~45 KB | 全站纯静态 + **Vanilla TypeScript Islands**，核心页面不引入 React/Vue/Svelte |
| **类型系统** | **TypeScript 6.0.3**（`strict: true`） | 强约束内容 Schema、引用生成与可视化清理 | `@astrojs/check@0.9.12` 当前仅兼容 TS `^5.0.0 \|\| ^6.0.0`，**禁止拉取 TS 7.x** | 精确锁定 `6.0.3`，CI 强制 `astro check && tsc --noEmit` |
| **样式方案** | **Tailwind CSS v4.3.5**（`@tailwindcss/vite`） | CSS-first `@theme` Tokens；构建速度极快 | 旧插件 `@astrojs/tailwind` 与 `tailwind.config.js` 已废弃 | 仅使用 `@tailwindcss/vite`，Tokens 集中于 `src/styles/tokens.css`（纯中性 `#08090B` + `.media-seamless`） |
| **视觉字体** | **自托管现代无衬线 + 等宽** | 零 Google Fonts CDN 请求；隐私合规且无字体闪烁 | 须确保 variable font 中文回退顺滑 | `@fontsource-variable/manrope@5.3.2`、`@fontsource-variable/inter@5.3.2`、`@fontsource-variable/jetbrains-mono@5.3.1` |
| **3D 渲染** | **Three.js 0.188.0**（Phase 3 仅 `/` 首页安装引入） | 精准表达头像同源色半透明 B-DNA、菌丝与孢子 | 懒加载包约 `135 KB` gz；多 WebGL 上下文易崩溃 | **全站最多 1 个 WebGL 上下文**，仅服务于首页 Hero 3D B-DNA，首帧前以 SVG 占位 |
| **滚动叙事** | **GSAP 3.15.1 + ScrollTrigger**（Phase 4 仅 `/research` 引入） | 2025 年起标准许可免费；`matchMedia()` 易清理 | 劫持滚动破坏阅读体验 | 仅在 `/research` 桌面端（`>= 1024px`）懒加载，禁止 scroll-jacking |
| **网络可视化** | **DPR 缩放 Canvas2D + SVG**（Phase 5 仅 `/lab` 引入） | 线条锐利，零额外 3D 依赖，易配 DOM 键盘按钮 | 纯 `<canvas>` 对读屏不透明 | 在 `/lab` 以 `.media-seamless` 圆角面板包裹 Canvas2D SSN，旁配 DOM 筛选按钮 |
| **博客与数学** | **MDX + Build-time KaTeX + Shiki 暗色主题** | 编译期静态输出 HTML/MathML，零运行时公式 JS | Vite 会将组件内 CSS import 提升至共享 `BaseLayout.css` | `@astrojs/markdown-remark@7.4.0`（`markdown.processor: unified(...)`）+ `remark-math` + `rehype-katex`；`prebuild` 运行 `scripts/sync-katex.ts` 将 `katex.min.css` 与 `.woff2` 拷贝至 gitignored `public/katex/`，**`KatexStyles.astro` 仅在 `hasMath: true` 页面通过 `<link>` 引入**；Shiki 采用 `github-dark-default` |
| **文献管理** | **Zotero / BibTeX 离线 CLI 导入** | 复用学术工作流，纯静态零后端 | 需保护手工补充字段 | `scripts/import-bibtex.ts` 基于 `@retorquere/bibtex-parser` 增量合并并经 Zod 校验 |
| **日程预约** | **Google Calendar click-to-load 门面** | 自动时区转换、零后端 | 直接嵌入 iframe 会带来 Cookie 与首屏拖累 | 点击前网络请求严格为 `0`；点击后在 CSP `frame-src https://calendar.google.com` 下挂载 |
| **Lab 工具联邦** | **子域名联邦 + 静态注册表** | 完全隔离故障与依赖，支持 WASM/SPA/CLI 独立演进 | 需在 Cloudflare DNS 配置 `<tool>` CNAME | 独立仓库部署于 `https://<tool>.senmao.org`，主站提供 `public/shared/tokens.css` |
| **静态托管** | **Cloudflare Workers Static Assets** | 2026 Cloudflare 官方新项目首选；原生支持 `_headers`/`_redirects` 与 `404-page` | 需维护 `wrangler.jsonc` | **主选 Workers Static Assets**（`assets.directory: "./dist"`，无 SSR 适配器） |
| **CV PDF** | **手动维护 `public/cv/cv.pdf`（v1）** | 零额外 CI 构建风险，兼容既有 LaTeX/Typst/Word 简历 | 需同步更新 `cv.yaml` 日期 | 第一版手动维护，构建期读大小；`/cv` `@media print` 强制白底黑字反转 |
| **自动化验证** | **Playwright 1.66.1 + `@axe-core/playwright` 4.14.1** | 实测 CSP、降级、404、无障碍与双端视口 | 需 CI 安装/复用 Chromium | Phase 1 起接入 GitHub Actions，所有 PR 必跑 E2E 与 WCAG 2.2 AA 扫描 |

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
- **Playwright + axe-core**：桌面 `1440px` + 移动 `390px` **`10 / 10` 通过**（SVG 兜底、WCAG 2.2 AA、Pause 持久化、`prefers-reduced-motion`、Calendar 零预请求 + 挂载 `iframe`、HTTP 404、`--disable-webgl` 降级）。*(真实 Google Calendar URL 将于 Phase 6 在线复测。)*

---

## 4. 系统架构总览

```mermaid
flowchart TD
    Zotero["Zotero / Better BibTeX (.bib)"] --> ImportCLI["离线 CLI: scripts/import-bibtex.ts"]
    ImportCLI --> Pubs["src/content/publications"]

    Author["研究者 / Git 仓库 (smtian/senmao_org)"] --> CI["GitHub Actions CI (check, tsc, fixtures, build, Playwright)"]
    Pubs --> Content["Astro Content Layer (src/content.config.ts + Zod v4)"]
    Content --> Blog["Blog MDX (Build-time KaTeX + Shiki Dark)"]
    Content --> Research["Research 专论 (MDX)"]
    Content --> LabReg["Lab 工具注册表 (MDX)"]
    Avatar["src/assets/avatar.jpg (astro:assets 优化)"] --> Build["Astro 7.5.3 Static Build (Tailwind v4 + Manrope/Inter/JetBrains Mono)"]
    CVData["src/data/cv.yaml + 手动 public/cv/cv.pdf"] --> Build
    Blog --> Build
    Research --> Build
    LabReg --> Build
    Build --> Dist["纯静态产物 dist/ (_headers + _redirects + 404.html)"]
    Dist --> Workers["Cloudflare Workers Static Assets (wrangler.jsonc)"]

    ToolRepo["独立科研工具仓库 (WASM / SPA / CLI)"] --> ToolDeploy["独立部署 (https://<tool>.senmao.org)"]
    ToolDeploy -. "静态登记外链 (零运行时 Coupling)" .-> LabReg
    Workers -. "可选共享 public/shared/tokens.css" .-> ToolDeploy

    Visitor["访问者浏览器"] --> Workers
    Visitor -- "点击门面后按需加载 (frame-src)" --> GCal["Google Calendar Appointment Scheduling"]
    Visitor -- "独立跳转" --> ToolDeploy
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
│   ├── cv/cv.pdf                  # 手动维护并提交的 PDF 简历（v1）
│   └── shared/tokens.css          # 供独立 Lab 子域名导入的 Space Black 变量
├── tests/e2e/                     # Playwright + @axe-core/playwright 测试套件
├── src/
│   ├── assets/avatar.jpg          # 用户真实上传的半透明荧光菌丝树头像（astro:assets 处理）
│   ├── config/site.ts             # 唯一真实来源：域名、身份、导航、学术链接、日历 URL、CV 信息
│   ├── content.config.ts          # Content Layer API（glob loader + Zod v4 + entry.id）
│   ├── content/{blog,research,publications,lab}/
│   ├── data/{cv.yaml,protein-network.json}
│   ├── layouts/{BaseLayout.astro,ProseLayout.astro}
│   ├── pages/
│   │   ├── index.astro            # 精简首页（Hero B-DNA + 独立 About Me + 精选导览）
│   │   ├── 404.astro
│   │   ├── rss.xml.ts             # Phase 2: 静态 /rss.xml
│   │   ├── cv.astro               # 网页 CV + 白底打印 + 手动 PDF 下载
│   │   ├── contact.astro          # Google Calendar click-to-load 门面
│   │   ├── publications.astro     # Phase 2: 多维筛选 + BibTeX 复制
│   │   ├── research/{index.astro,[id].astro}   # Phase 2/4: 双轨叙事
│   │   ├── blog/{index.astro,[id].astro}       # Phase 2: MDX + KaTeX + Shiki Dark
│   │   └── lab/{index.astro,[id].astro}        # Phase 2/5: 蛋白质家族 SSN 网络
│   ├── components/
│   │   ├── svg/{DnaFallback,EcoScalePlates,ProteinNetFallback}.astro
│   │   └── {Header,Footer,SeoHead,MotionToggle,CalendarFacade,KatexStyles}.astro
│   ├── visualizations/            # Phase 3–5 懒加载可视化模块
│   ├── lib/{motion,seo,bibtex,publications,reading-time}.ts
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
- **`publications`**：`title`、`authors[]`（含 `name`/`family?`/`given?`/`isSelf`/`isCoFirst`/`isCorresponding`）、`year`、`month?`、`venue`、`type`、`status`、**`openAccess: z.boolean().default(false)`**、完整结构化 BibTeX 字段（`citationKey?`、`bibtexType?`、`volume?`、`issue?`、`pages?`、`publisher?`、`booktitle?`、`editor?`、`eprint?`、`archivePrefix?`、`issn?`、`isbn?`、`url?`、`doi?`、`rawBibtex?`）、`domains[]`、`takeaway`、`abstract?`、`pdfUrl?`、`preprintUrl?`、`codeUrl?`、`dataUrl?`、`featured`、**`isSampleFixture`**
- **`lab`**：`title`、`tagline`、`status`、`runtimeType`、`version`、`lastUpdated`、`launchUrl`、`repoUrl`、`docsUrl?`、`domains[]`、**`license: z.string().min(1)`（必填，严禁默认 `MIT`）**、`paperId?`、`doi?`、`citation?`、`featured`、`order`、**`isSampleFixture`**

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

/cv/cv.pdf
  Cache-Control: public, max-age=3600, must-revalidate
  Content-Disposition: inline; filename="cv.pdf"

/shared/tokens.css
  Access-Control-Allow-Origin: *
  Cache-Control: public, max-age=86400
```

---

## 7. 实施阶段概览（与 `TASKS.md` 严格对齐）

- **Phase 0** — 规格修订（0A）、视觉设计稿确认（0B，方案二 v3 已批准）与技术原型验证（0C）
- **Phase 1** — 核心骨架、Space Black 设计系统与 Workers Static Assets 基础设施
- **Phase 2** — 完整纯静态学术 MVP（精简首页 + 全页面 + Zotero 导入 + Playwright E2E）
- **Phase 3** — 首页主视觉：头像同源色 3D B-DNA 双螺旋动画（Three.js）
- **Phase 4** — `/research` 页面：Ecosystem-to-Genome 双轨视觉叙事（GSAP）
- **Phase 5** — `/lab` 页面：动态蛋白质家族网络（Canvas2D）与子域名共享 Tokens
- **Phase 6** — 真实数据清零 Fixture、全面加固与生产上线

---

## 8. 交叉引用

- 产品需求与非功能指标：[`PRD.md`](./PRD.md)
- 视觉规范与 `.media-seamless` 图像标准：[`DESIGN.md`](./DESIGN.md)
- 可视化细节与降级矩阵：[`ANIMATION.md`](./ANIMATION.md)
- 工程约束与操作手册：[`AGENTS.md`](./AGENTS.md)
- MVP 优先任务清单：[`TASKS.md`](./TASKS.md)
