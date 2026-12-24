# 产品需求文档（`PRD.md`）

**项目：** 个人学术研究主页（`senmao.org` — 仓库：`smtian/senmao_org`）  
**当前状态：** Phase 0–5 已完成（方案二 v3：Pure Space Black + 3D B-DNA + `/research` 双轨 GSAP + Personal Lab 门户）— **Phase 6–8 待确认**  
**最后更新：** 2026-12-24  
**架构模式：** Static-First、零后端、长期可维护学术 Web Hub

---

## 1. 执行摘要与长期愿景

本网站定位为服务 **5–10 年** 的个人学术研究主页（Research Hub），聚焦 **Metagenomics（宏基因组学）**、**Microbial Ecology（微生物生态学）**、**Computational Biology（计算生物学）**、**Protein Families（蛋白质家族）** 与 **Bioinformatics（生物信息学）** 五大领域。

网站视觉方向已正式锁定为 **Premium Scientific Minimalism — Pure Space Black（高级科学极简主义 · 纯中性星空黑）**：

1. **清晰的个人与学术品牌**：采用纯中性星空黑（`#08090B`）、钛石墨（`#111216`）、星光白（`#F5F5F7`）与现代无衬线字体（`Manrope` / `Inter` / `JetBrains Mono`），结合用户真实头像的半透明荧光菌丝树元素，打造高辨识度且长期耐看的个人学术名片。
2. **全站一致的圆角无痕图像体验**：头像与全站任意配图（含 Personal Lab 项目封面与截图）均采用 `.media-seamless` 大圆角裁剪与平滑无痕边缘羽化过渡，消除硬边与背景色差。
3. **统一管理学术产出与个人作品**：研究项目、论文/预印本、学术博客、Personal Lab 独立项目与 CV 全部以 Git 版本控制管理，零数据库与零后端维护负担。
4. **MVP 优先、克制动效**：已完成两项核心科学可视化——**`/` 首页 3D B-DNA（Three.js）** 与 **`/research` 双轨滚动画卷（GSAP ScrollTrigger，仅桌面端）**；**取消 `/lab` 必做的蛋白质家族 Canvas2D 网络**，避免堆砌缺乏实际使用场景的复杂功能。
5. **独立项目与自由技术栈**：Personal Lab 面向本人独立开发的网站、科研软件、实用工具与实验性项目（允许未部署、非开源和非科研项目）；支持可选子域名独立部署（`<tool>.senmao.org`），不强制使用相同技术栈或视觉主题。

> **内容真实性原则：** 本规划文档不虚构任何个人任职、基金、合作者、DOI 或论文记录。Phase 6 将全部替换为作者提供并确认可公开的真实资料，未填充栏目保持优雅空状态，并在 Phase 8 发布门禁中通过 `STRICT_NO_FIXTURES=true` 强制清零遗留示例。

---

## 2. 目标受众与核心用户路径

| 受众角色 | 核心诉求 | 主要入口 | 成功标准 |
| :--- | :--- | :--- | :--- |
| **学术合作者 / PI** | 快速了解研究者身份、研究主题、代表性论文与方法，发起合作沟通 | `/`, `/#about`, `/research`, `/publications`, `/contact` | 首屏即识别研究者身份与方向；2 次点击内复制 BibTeX/DOI 或完成日程预约 |
| **招聘 / 基金 / 评审委员会** | 核验学术轨迹、论文产出、软件与项目影响力与正式 CV | `/`, `/cv`, `/publications`, `/research`, `/lab` | 直接下载最新 `cv.pdf` 或白底清晰打印 `/cv`；查验 ORCID/Scholar |
| **潜在研究生 / 博士后** | 理解核心科学问题、技术路线、阅读材料及联系礼仪 | `/`, `/#about`, `/research`, `/blog`, `/contact` | 顺畅理解双轨研究框架，阅读技术文章，明确预约前准备事项 |
| **项目访客 / 工具用户** | 浏览并访问独立开发的网站、科研软件、实用工具与实验性项目 | `/lab`, `/lab/[id]` | 通过封面/截图、状态与简介快速了解项目，直达在线地址、源码或文档 |
| **跨学科科学读者** | 理解生态、宏基因组组装与蛋白质演化的联系与数学基础 | `/research`, `/blog`, `/blog/[id]` | 无障碍浏览双轨图解与 build-time KaTeX 公式文章 |

---

## 3. 信息架构与站点地图

所有路由均由 Astro（`output: 'static'`）在构建期静态预渲染，并部署至 **Cloudflare Workers Static Assets**。

| 路由 | 页面职责 | 数据来源 | 关键交互与可视化分配 |
| :--- | :--- | :--- | :--- |
| `/` | **精简版首页**：个人品牌首屏、独立 `About Me`、各板块精选入口 | `src/config/site.ts`、`src/assets/avatar.jpg`、各集合 `featured` 条目 | **仅保留头像同源色 3D B-DNA 双螺旋与伴生菌丝/孢子作为首页唯一主视觉动画**（Phase 3 已完成，SSR SVG 兜底 + 懒加载 WebGL）；无 GSAP |
| `/research` | 研究项目总览与 **Ecosystem-to-Genome 双轨叙事** | `src/content/research/` | 承接**双轨科学视觉叙事**（显式区分物理空间尺度与计算分析流程）；Phase 4 已完成桌面端 `>= 1024px` GSAP ScrollTrigger，移动端与减弱动效为静态分步图板 |
| `/research/[id]` | 单个研究项目专论页 | `src/content/research/*.mdx` | 关联论文、Lab 项目、代码与数据仓库链接 |
| `/publications` | 完整学术论文索引 | `src/content/publications/` | 零后端多维筛选（年份、主题、类型、作者角色）、全文检索、可展开 `Takeaway`/`Abstract`、一键复制 BibTeX/引用 |
| `/blog` | 学术博客与研究笔记列表 | `src/content/blog/` | 标签筛选、RSS 订阅入口、阅读时长标注（无文章时展示优雅空状态） |
| `/blog/[id]` | 长篇 MDX 技术/科学文章 | `src/content/blog/*.mdx` | Build-time KaTeX（按需加载 CSS）、Shiki 暗色代码高亮、脚注、桌面端粘性 ToC、复制代码 |
| `/lab` | **Personal Lab**：个人独立应用与项目展示门户 | `src/content/lab/`、`src/assets/lab/` | 展示独立开发的网站、科研软件、实用工具及实验性项目（封面/截图、状态、类别筛选与可选入口）；**取消必做 Canvas2D SSN，零 WebGL、零 GSAP** |
| `/lab/[id]` | 单个 Personal Lab 项目详情页 | `src/content/lab/*.mdx` | 截图画廊、按存在条件渲染元信息（状态/在线地址/源码/文档/版本/显式协议/技术栈/伴随论文）与正文说明 |
| `/cv` | 网页版结构化 CV + 白底打印视图 | `src/data/cv.yaml` + 自动同步 `publications`/`lab` | 下载手动维护的 `cv.pdf`（构建期显示文件大小与更新时间）、浏览器 `@media print` 反转为白底黑字打印 |
| `/cv/cv.pdf` | 手动维护并提交的 PDF 简历 | `public/cv/cv.pdf` | 静态下载；v1 **暂缓 Typst CI 自动化** |
| `/contact` | 会议预约与学术联系渠道 | `src/config/site.ts` | 隐私优先的 Google Calendar Appointment Scheduling **click-to-load 门面** + 直链降级 |
| `/rss.xml` | 学术博客订阅源 | `src/content/blog/`（排除草稿） | 构建期生成静态 XML |
| `/sitemap-index.xml` | 搜索引擎站点地图 | `@astrojs/sitemap` | 构建期自动生成 |
| `/404` | 极简星空黑错误页 | `src/pages/404.astro` | Workers Static Assets `not_found_handling: "404-page"` 返回真实 HTTP `404` |

---

## 4. 功能需求明细（FR-1 至 FR-7）

### FR-1：精简版首页与独立 `About Me`（`/`）
- **Hero 首屏**：明确展示**全名、身份/职称、所属机构、核心研究方向与简短个人介绍**，搭配圆形无痕羽化头像微章、Starlight 主按钮（`Explore Research`）及次级文字链（`About Me` / `CV` / `Calendar`）；右侧配缓慢旋转的**头像同源色半透明 3D B-DNA 双螺旋与伴生菌丝/孢子**（SSR 立即呈现静态 SVG，Phase 3 已完成 WebGL 渐进增强）。
- **独立 `About Me` 板块（`/#about`）**：以大圆角无痕羽化（`.media-seamless`）方式呈现真实上传的半透明荧光菌丝树头像，配详尽个人简介及机构/ORCID/Scholar/GitHub/时区元数据行。
- **轻量精选导览**：以极细中性分割线（无多余卡片）呈现 Research、Selected Publications、Personal Lab 与 Blog 精选入口；若某集合在 Phase 6 暂为空，则简洁收起或展示克制空状态。
- **全局动效控制**：提供可持久化的 `Pause motion / Resume motion` 按钮（同步 `localStorage` 与 `prefers-reduced-motion`）。

### FR-2：研究项目与双轨叙事（`/research`, `/research/[id]`）
- **Ecosystem-to-Genome 双轨视觉叙事（位于 `/research`，Phase 4 已完成）**：科学严谨地将**物理空间尺度**与**计算生物学分析流程**拆分为两条并行轨道，**严禁将 reads、contigs、MAGs、HMM 等信息概念错误标注为物理米制单位**：
  - **轨道 1 — 物理空间尺度（Physical Spatial Scale，国际长度单位 `m` → `Å`）**：生态系统与生境（`10⁴ m – 10⁰ m`）→ 微生物群落与单细胞（`10⁻⁴ m – 10⁻⁶ m`）→ 核酸大分子构象（`10⁻⁸ m – 10⁻⁹ m`）→ 蛋白质结构域与催化位点（`10⁻⁹ m – 10⁻¹⁰ m`）。
  - **轨道 2 — 计算生物学分析流程（Computational Biology Pipeline，无米制单位）**：环境采样与生态元数据建模 → 宏基因组测序与序列组装（`Reads → Contigs → MAGs`，信息尺度 `bp → kb → Mb`）→ 基因预测与同源建模（`ORFs → Clustering → Profile HMM`，`aa → Domain → Family`）→ 蛋白质家族演化与功能推断（`SSN / Phylogeny / Niche`），并衔接至 `/lab` 独立科研软件与项目。
- **项目专论页（`/research/[id]`）**：呈现科学问题、计算方法、关键产出、合作者、资助致谢，并自动按 ID 关联论文与 Lab 项目；所有插图遵循 `.media-seamless` 圆角无痕融合标准。

### FR-3：学术论文与 Zotero/BibTeX 导入（`/publications`）
- 按年份倒序分组的无卡片出版物清单，支持 URL Query 同步筛选（年份、领域、类型、作者角色）与实时关键词搜索。
- **书目字段与默认严谨性**：
  - `openAccess` **默认 `false`**（仅显式标记为 `true` 时显示 `OPEN ACCESS`），防止误标订阅制论文。
  - 支持完整结构化 BibTeX 字段（`citationKey`、`bibtexType`、作者结构化信息、`volume`、`issue`/`number`、`pages`、`publisher`、`booktitle`、`editor`、`eprint`、`archivePrefix`、`issn`/`isbn`、`url`、`rawBibtex`）。
- **Zotero / BibTeX 本地导入支持**：提供离线 CLI 脚本 `scripts/import-bibtex.ts`（`pnpm import:bib`，基于 `@retorquere/bibtex-parser`），从 Zotero / Better BibTeX 导出的 `.bib` 文件增量合并至 `src/content/publications/`，保留手工补充的 `takeaway`、`domains`、`featured`、`openAccess`、`codeUrl`、`dataUrl`，并立即接受 Zod 校验（零运行时后端）。
- **渐进展开与一键引用**：行内可展开 `Takeaway` 与 `Abstract`，提供 DOI / PDF / Preprint / Code / Data 链接及一键复制 BibTeX / 格式化引用（附 `aria-live` 反馈）。

### FR-4：学术博客（`/blog`, `/blog/[id]`, `/rss.xml`）
- 基于 Markdown/MDX + Astro Content Layer Zod 校验，`draft: true` 自动在生产构建与 RSS 中剔除。
- **Build-time KaTeX**：编译期渲染 `$...$` 与 `$$...$$`，仅在 `hasMath: true` 页面加载自托管 KaTeX CSS/woff2（非公式页零额外字节），暗色主题适配 `#F5F5F7` 高对比度，长公式支持横向滚动且键盘可聚焦。
- **Shiki 科学代码高亮**：支持 Python、R、Bash、Snakemake、Nextflow、Rust、SQL、TypeScript，采用克制暗色主题（`github-dark-default`）并附一键复制按钮。
- 提供桌面端粘性 ToC、编号脚注、阅读时长与发布/更新日期；博客配图同样遵循 `.media-seamless` 圆角羽化规范。

### FR-5：Personal Lab — 个人独立应用与项目门户（`/lab`, `/lab/[id]`）
- **重新定位（Phase 5）**：取消必做的蛋白质家族 Canvas2D 网络（SSN），将 Lab 定位为本人独立开发的**网站、科研软件、实用工具及实验性项目**的展示与访问门户。
- **内容与媒体能力**：支持项目**封面图（`coverImage`）与实际截图画廊（`screenshots`）**（通过 `astro:assets` 优化并套用 `.media-seamless` 圆角羽化）、简介、上线状态、在线地址、源码仓库与文档链接。
- **包容性与弹性 Schema**：
  - **允许未部署、非开源（闭源/私有）及非科研类项目存在**，不强制填写所有元数据。
  - 核心必填字段：`title`、`tagline`、`category`（`Website | Scientific Software | Utility | Experiment`）、`status`（`Live | Beta | In Development | Local | Concept | Archived`）、`isSampleFixture`。
  - 可选字段：`coverImage`、`coverAlt`、`screenshots`、`launchUrl`、`repoUrl`、`docsUrl`、`runtimeType`、`version`、`lastUpdated`、`domains`、`tags`、`stack`、**`license`（可选，但严禁默认 `MIT`，仅显式填写时展示）**、`paperId`、`doi`、`citation`、`featured`、`order`。
- **独立性与主题自由**：保留独立仓库部署与可选子域名接入（`https://<tool>.senmao.org`）能力，**不强制所有项目使用相同技术栈或视觉主题**；主站 `public/shared/tokens.css` 仅作为可选参考变量。
- 禁止在浏览器端实时请求 GitHub REST API，禁止在主站仓库打包外部应用源码。

### FR-6：会议预约与联系（`/contact`）
- **Google Calendar Appointment Scheduling**：采用**隐私优先的 click-to-load iframe 门面**（暗色圆角容器），用户点击前对 `calendar.google.com` 发起的网络请求严格为 `0`，同时保留外部直链降级（`Open directly in Google Calendar ↗`）。
- 清晰展示会议类型与建议时长、研究者主时区（及 Google Calendar 自动本地时区转换提示）、预约备注建议以及 Email / ORCID / Google Scholar / GitHub 链接。

### FR-7：可下载 CV（`/cv`, `/cv/cv.pdf`）
- 网页端 `/cv` 读取 `src/data/cv.yaml` 并自动同步 `publications` 与 `lab`（按实际公开内容呈现；空栏目优雅隐藏或留白），配备 `@media print` **白底黑字反转打印样式**，确保纸质印刷与浏览器导出 PDF 清晰专业。
- **第一版 PDF 维护策略**：采用**手动维护并提交 `public/cv/cv.pdf`**（来自个人既有 LaTeX/Typst/Word 导出），构建期读取文件大小并在页面标注 `cvLastUpdated`；**暂缓 Typst CI 自动化**（列入 Post-v1 可选演进）。

---

## 5. 非功能需求（量化指标）

| 维度 | 指标要求 | 验证方式 |
| :--- | :--- | :--- |
| **性能** | 内容页 Lighthouse Performance ≥ 95；首页 ≥ 90（移动端 ≥ 85）；CLS < 0.05；INP < 100 ms；关键路径 JS `< 15 KB` gz（非首页 `< 6 KB`）；`/lab` 零动画库开销 | `astro build` 体积检查 + Lighthouse |
| **WebGL 约束** | 全站最多 **1** 个活跃 WebGL 上下文，仅限 `/` 首页 3D B-DNA | 代码审计 + Playwright |
| **无障碍（WCAG 2.2 AA）** | 文本对比度 ≥ 4.5:1（主白 `18.29:1` AAA、银灰 `7.74:1` AAA、冰珠青 `12.78:1` AAA）；单 `<h1>`；语义地标；完整键盘可达；`:focus-visible` 明确；触摸热区 `>= 44×44px` | **`@axe-core/playwright`** 自动化扫描 |
| **图像一致性** | 全站头像、项目封面/截图与任意配图采用圆角裁剪与 `.media-seamless` 无痕边缘融合，禁止直角硬边与绿色底雾接缝 | 视觉审查 + CSS 规范 + Playwright |
| **公开文案纯净度** | 正式版本（Phase 7 起）零面向开发者的内部技术说明、零阶段编号（`Phase X`）、零测试占位文字；未填充栏目展示自然空状态 | 人工走查 + Phase 8 扫描门禁 |
| **E2E 与降级保障** | 自动化覆盖：桌面/平板/移动端视口、CSP 零违规、Calendar 点击前零请求、减弱动效与暂停持久化、WebGL 禁用降级 SVG、自定义 HTTP 404 | **Playwright E2E**（CI 必跑） |
| **SEO 与学术发现** | Canonical、OpenGraph、JSON-LD（`Person`、`ScholarlyArticle`、`BlogPosting`、`SoftwareApplication`）、Highwire `citation_*`、sitemap、RSS | 构建校验与结构化检查 |
| **隐私与安全** | 自托管字体与 KaTeX；零 Cookie 统计；严格 CSP（`script-src 'self'`、`frame-src https://calendar.google.com`） | `wrangler dev` + Playwright 实测 |
| **强制发布门禁** | `isSampleFixture` 覆盖 4 大集合及 `cv.yaml`（另加 `site.ts` `isSampleProfile`）；Phase 8 `check:release` 阻断遗留 Fixture、开发态文案与构建/E2E 异常 | `scripts/check-fixtures.ts` + `check:release` |

---

## 6. 明确的非目标（Out of Scope）

- 不引入数据库、后端 API、用户认证、动态评论系统或付费无头 CMS。
- 不在主站仓库构建缺乏实际使用场景的复杂可视化（如必做的蛋白质家族 Canvas2D 网络）或重型科研计算应用。
- 不强制所有 Personal Lab 独立应用使用统一技术栈、部署方式或视觉主题。
- 不引入霓虹紫色赛博朋克、复古泛黄纸张、廉价强烈渐变、泛滥的卡片堆叠、Cookie 跟踪脚本或弹窗广告。
- 第一版不做 Typst CI 自动生成 CV PDF，不扩大范围增加非必要页面或第三方插件。

---

## 7. 正式上线前需作者提供的真实数据清单（Phase 6）

| 类别 | 需提供内容 | 未提供时处理 |
| :--- | :--- | :--- |
| 个人身份 | 确认全名、职称/身份、单位与部门、主时区、个人简介（Hero + About Me） | 仅发布作者确认内容，设为 `isSampleProfile: false` |
| 头像素材 | 已提供半透明荧光菌丝树头像（已导入 `src/assets/avatar.jpg`） | 已正式启用并应用 `.media-seamless` |
| 学术链接 | 确认域名 `senmao.org`、邮箱、ORCID、Google Scholar、GitHub | 仅渲染已提供链接 |
| 日程预约 | 真实 Google Calendar Appointment Scheduling URL 及会议时长说明 | Phase 8 进行在线实链复测 |
| 论文数据 | Zotero / Better BibTeX 导出的 `.bib` 文件（及哪些为 `openAccess: true`） | 暂空时展示优雅空状态 |
| 研究项目与博客 | 确认可公开的研究项目专论、技术文章或研究笔记 | 暂空时展示优雅空状态 |
| Personal Lab 项目 | 项目封面/实际截图、简介、状态及可选在线地址/源码/文档/协议 | 暂空时展示优雅空状态；允许未部署/非开源/非科研 |
| CV | 确认可公开的 `src/data/cv.yaml` + 手动导出的 `public/cv/cv.pdf` | 未填分节自动隐藏，无 PDF 时优雅提示 |

---

## 8. 交叉引用

- 视觉体系、Pure Space Black 对比度与圆角无痕图像规范：[`DESIGN.md`](./DESIGN.md)
- 架构决策、锁定版本、Schema 与 Workers Static Assets：[`ARCHITECTURE.md`](./ARCHITECTURE.md)
- 头像同源色 B-DNA 与 `/research` 双轨叙事动效规范：[`ANIMATION.md`](./ANIMATION.md)
- 贡献者与 AI Agent 不可违反约束：[`AGENTS.md`](./AGENTS.md)
- Phase 0–8 实施阶段与门禁清单：[`TASKS.md`](./TASKS.md)
