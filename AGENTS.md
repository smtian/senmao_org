# AI Agent 与维护者开发指南（`AGENTS.md`）

**Research** — `/research/gmgc/` GMGC 不标注版本号，基础模型仅作为探索兴趣。

**项目：** 个人学术研究主页（`senmao.org` — 仓库：`smtian/senmao_org`）  
**当前阶段：** Phase 0–7 已完成，Phase 8 进行中

**Phase 7** — 英文站点。论文 domains 只填 CS、BIO 或 Other。保留 shortVenue、oral 与 isCoFirst，首页仅展示独立一作，CV 含共同一作。预约使用外链。CV 的 projects、awards、volunteering 仅记录年份和公开内容。

---

## 1. 不可违反的项目不变量（Blocking Invariants）

1. **纯静态优先，零后端/数据库**：`astro.config.mjs` 保持 `output: 'static'`，使用 **Cloudflare Workers Static Assets**（`wrangler.jsonc`），禁止引入 `@astrojs/cloudflare` SSR 适配器、数据库、鉴权或后端表单 API。
2. **精简首页与动效职责隔离**：
   - `/` 首页**仅保留头像同源色 3D B-DNA 双螺旋与伴生菌丝/孢子**作为主视觉动画（**全站最多 1 个活跃 WebGL 上下文**，Phase 3 已完成），并包含清晰的身份首屏与独立 `About Me` 板块；禁止在首页引入 GSAP。
   - `/research` 承接 **Ecosystem-to-Genome 双轨叙事**（必须严格区分物理空间尺度 `m → Å` 与计算分析流程无米制单位，Phase 4 已完成）。
   - `/lab` 重新定位为 **Personal Lab**（个人独立网站、科研软件、实用工具与实验性项目展示门户）；**取消必做 Canvas2D 蛋白质家族网络（SSN）**，保持零 WebGL / 零 GSAP / 零动画库开销。
3. **锁定环境与依赖版本**：严格遵循 [`ARCHITECTURE.md`](./ARCHITECTURE.md) 第 2 节锁定基线：`node >=22.23.4 <23`、`pnpm@12.21.0`（在 `pnpm-workspace.yaml` 配置 `allowBuilds`）、`astro@7.5.3`、`typescript@6.0.3`（**严禁升至 7.x**，因 `@astrojs/check@0.9.12` peer 不兼容）、`@tailwindcss/vite@4.3.5`。
4. **Approved Visual System — Pure Space Black**：遵守 [`DESIGN.md`](./DESIGN.md) 的 **Premium Scientific Minimalism（纯中性 `#08090B` 黑底 + `#F5F5F7` 星光白 + `#A6D8DC` 冰珠青 + `#DEC088` 暖琥珀微点缀）**。**严禁绿色背景雾气、紫/霓虹赛博朋克、复古泛黄纸张、衬线专著风或多余卡片堆叠。**
5. **全站统一圆角无痕图像（`.media-seamless`）**：头像、项目封面/截图及全站任意配图均须使用圆角裁剪（`36px` / `24px–32px` / 圆形）并经 `.media-seamless` 平滑羽化融入 `#08090B`；禁止锐利直角贴图。
6. **严谨的数据默认值、弹性门户与 Fixture 门禁**：
   - **`isSampleFixture: z.boolean().default(false)` 必须存在于全部 4 个内容集合**（`blog`、`research`、`publications`、`lab`）及 `cv.yaml`（`site.ts` 使用 `isSampleProfile`）；严禁虚构真实感的学者履历/论文。
   - **Personal Lab 弹性字段（Phase 5）**：允许未部署、非开源和非科研项目存在，不强制填写全部元数据；**`lab.license` 改为可选，但严禁默认 `MIT`**（仅显式声明时展示）。
   - **`publications.openAccess` 默认 `false`**，严禁默认 `true`。
   - **真实内容与空状态（Phase 6–7）**：未填充栏目保持优雅空状态；正式对外页面零开发态说明、零阶段编号（`Phase X`）与零测试占位文字。
   - CV 从 `/cv` 打印预览导出 PDF，白底黑字，保留个人信息，无需上传文件。
7. **隐私与 CSP 严格兼容**：禁止首屏直接嵌入 Google Calendar iframe、禁止请求 Google Fonts CDN、禁止 Cookie 统计；`astro.config.mjs` 保持 `inlineStylesheets: 'never'` 与 `assetsInlineLimit: 0`，确保零违规通过 `script-src 'self'`。
8. **无障碍与自动化门禁**：所有动效必须服从 `src/lib/motion.ts` 并提供静态内联 SVG 兜底；合并前必须通过 Playwright E2E + `@axe-core/playwright`（WCAG 2.2 AA）检查；Phase 8 正式上线须通过 `pnpm check:release` 强制质量门禁。

---

## 2. 技术栈与编码规范

- **Astro 7.5.3**：统一使用 Content Layer API（`src/content.config.ts`、`glob()`/`file()`、`astro/zod` Zod v4）与 **`entry.id`**；禁止使用废弃的 `src/content/config.ts` 或 `entry.slug`。核心页面使用 Vanilla TypeScript Islands，未获批准不得引入 React/Vue/Svelte。
- **Tailwind CSS v4.3.5**：仅通过 `@tailwindcss/vite` 集成，Tokens 写在 `src/styles/tokens.css` 的 `@theme` 中；禁止安装已废弃的 `@astrojs/tailwind` 或创建 `tailwind.config.js`。
- **Build-time KaTeX + 暗色 Shiki**：编译期使用 `@astrojs/markdown-remark@7.4.0`（`markdown.processor: unified({ remarkPlugins, rehypePlugins })`）+ `remark-math` + `rehype-katex` + `shikiConfig.theme = 'github-dark-default'`；`prebuild` 由 `scripts/sync-katex.ts` 同步至 gitignored `public/katex/`，仅在 `hasMath === true` 页面通过 `KatexStyles.astro` 以 `<link href="/katex/katex.min.css">` 引入（避免 Vite 提升至共享 CSS，非公式页零额外 KaTeX 字节）。
- **自托管现代字体**：`@fontsource-variable/manrope`、`@fontsource-variable/inter`、`@fontsource-variable/jetbrains-mono`。
- **重型库懒加载与强制销毁**：`three`（Phase 3 已上线）与 `gsap`（Phase 4 已上线）只能动态 `import()`；`src/visualizations/*.ts` 必须导出 `.destroy()` 完成 RAF、Observer、监听器、GSAP `matchMedia().revert()` 与 Three.js `dispose()` 清理。

---

## 3. 目录职责速查

| 路径 | 职责 | 约束 |
| :--- | :--- | :--- |
| `src/assets/avatar.jpg` | 真实上传的个人头像 | 仅通过 `astro:assets` + `.media-seamless` + `.avatar-grade` 渲染 |
| `src/assets/lab/` | Personal Lab 项目封面与实际截图（Phase 5+） | 经 `astro:assets` + `.media-seamless` 优化渲染 |
| `src/config/site.ts` | 身份、域名、导航、社交链接、Google Calendar 外链 | 禁止在组件内硬编码个人 URL 或邮箱 |
| `src/styles/tokens.css` | Tailwind v4 `@theme` 色板、生物采样色、字体、缓动 Tokens | 改色必须同步更新 `DESIGN.md` 对比度表 |
| `src/content.config.ts` | 4 大集合 Content Layer 与 Zod v4 Schema | 变更字段必须同步更新内容与导入脚本 |
| `scripts/import-bibtex.ts` | Zotero / Better BibTeX 离线增量导入脚本 | 使用 `@retorquere/bibtex-parser`，保留手工字段 |
| `scripts/check-fixtures.ts` | 全集合 `isSampleFixture` + `isSampleProfile` 扫描检查 | `STRICT_NO_FIXTURES=true` 时发现残留直接失败 |
| `scripts/sync-katex.ts` | `prebuild` 拷贝 `katex.min.css` 与 `.woff2` 至 `public/katex/` | 已加入 `.gitignore`，避免 Vite 提升至 `BaseLayout.css` |
| `wrangler.jsonc` | Cloudflare Workers Static Assets 纯静态配置 | 保持 `not_found_handling: "404-page"` |
| `public/_headers` | 安全响应头（严格 CSP、缓存、shared tokens CORS） | 保留 `frame-src https://calendar.google.com` |
| `tests/e2e/` | Playwright + `@axe-core/playwright` 测试套件 | 覆盖桌面/移动、CSP、Calendar、404、降级 |

---

## 4. 内容维护手册（Authoring Playbooks）

### 4.1 通过 Zotero / BibTeX 导入论文
1. 在 Zotero（推荐 Better BibTeX）导出 `.bib` 文件。
2. 预演：`pnpm import:bib ./references.bib --dry-run`。
3. 导入：`pnpm import:bib ./references.bib`。
4. 手工核对每条新记录的 `takeaway`、`domains`、**`openAccess`（默认 `false`）**、`isSelf`、`codeUrl`/`dataUrl`，并设置 `isSampleFixture: false`。
5. 运行 `pnpm check && pnpm build` 验证 Zod Schema 与 BibTeX 导出。

### 4.2 新增博客文章（可选 KaTeX）
1. 在 `src/content/blog/<kebab-id>.mdx` 新建文件。
2. 填写 `title`、`description`、`pubDate`、`category`、`tags`、`hasMath`（含公式设 `true`）、`draft` 与 `isSampleFixture: false`。
3. 代码块标注语言（`python`、`r`、`bash`、`snakemake`、`nextflow`、`rust`、`sql`、`ts`）；配图使用 `.media-seamless` 圆角羽化。

### 4.3 新增 Personal Lab 项目
1. 若项目独立部署，可部署至任意地址或可选 `https://<tool>.senmao.org`（**不强制相同技术栈或视觉主题**，`/shared/tokens.css` 仅作可选参考）。
2. 将可选封面/实际截图存入 `src/assets/lab/`。
3. 在 `src/content/lab/<project-id>.mdx` 登记：`title`、`tagline`、`category`、`status` 与 `isSampleFixture: false`；其余元信息（`launchUrl`、`repoUrl`、`docsUrl`、`version`、`stack`、**`license` [严禁默认 `MIT`]** 等）均按实际情况可选填写。

### 4.4 更新 CV
维护 `src/data/cv.yaml`，在 `/cv` 使用 Print / Save as PDF 检查打印预览。

---

## 5. 标准验证协议

```bash
pnpm install --frozen-lockfile
pnpm check                   # astro check
pnpm typecheck               # tsc --noEmit
pnpm check:fixtures          # 生产发布使用 STRICT_NO_FIXTURES=true (pnpm check:prod)
pnpm build
pnpm cf:dev                  # 本地验证 Workers _headers 与 404 状态码
pnpm test:e2e                # Playwright + @axe-core/playwright (桌面 + 移动)
pnpm check:release           # 正式发布的综合质量门禁
```

---

## 6. 文档同步与提交纪律

- 每次变更路由、依赖锁版本、Schema 或部署配置时，同步更新六份文档：[`PRD.md`](./PRD.md)、[`DESIGN.md`](./DESIGN.md)、[`ARCHITECTURE.md`](./ARCHITECTURE.md)、[`ANIMATION.md`](./ANIMATION.md)、`AGENTS.md`、[`TASKS.md`](./TASKS.md)。
- 采用小粒度、职责清晰的提交信息；严禁提交任何密钥、API Token 或个人隐私凭据。

## Phase 8 发布约定

生产入口为 `pnpm check:release`。本地需安装 Chrome 和 Playwright Chromium。修改公开内容后检查 `pnpm check:dist`，完整克隆可在构建后执行 `pnpm check:history`。令牌仅放 GitHub production 环境。不得在 PR 暴露凭据或跳过工件校验。 详见[发布手册](./DEPLOYMENT.md)。
