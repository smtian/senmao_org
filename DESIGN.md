# 视觉设计系统规范（`DESIGN.md`）

**Research** — `/research/gmgc/` Research 在 GMGC 与双轨图之间用细分隔线排列三个研究问题，移动端单栏。

**项目：** 个人学术研究主页（`senmao.org` — 仓库：`smtian/senmao_org`）  
**当前状态：** **已正式批准 — Premium Scientific Minimalism: Pure Space Black（方案二 v3）**  
**最后更新：** 2026-12-24

**Phase 7** — 首页显示最近四篇独立一作。论文页用暖琥珀细线与文字区分一作和共同一作，用冰珠青标出本人姓名。博客为空时隐藏订阅入口。CV 打印保留姓名和联系方式，精选论文另起一页。

---

## 1. 设计理念与品牌视觉 DNA

整体视觉采用 **Premium Scientific Minimalism（高级科学极简主义）**：以 Apple 式的高级中性色、精密留白与现代无衬线排版层级为基础，融合用户头像中的**半透明荧光菌丝树、有机分支网络、青玉珠光与稀疏暖琥珀孢子**，形成克制而极具个人辨识度的学术品牌。

核心设计原则：

1. **纯中性星空黑底色（0% Green Background Wash）**：页面背景与次级表面严格使用纯中性 **Apple Space Black `#08090B`** 与 **Titanium Graphite `#111216`**，绝不叠加绿色雾气或青色底洗。
2. **现代无衬线光学层级**：使用自托管 **`Manrope`** + **`Inter`** + **`JetBrains Mono`**，通过字号、字重（`300 / 400 / 500 / 600`）、紧字距（`-0.04em`）与充足留白建立秩序，彻底告别复古衬线排版。
3. **头像同源的克制生物色彩**：仅在 **3D B-DNA 双螺旋、菌丝分枝、孢子微粒与极少数交互强调点**中引入头像采样色（青玉珠光 `#DCECE5` / `#9CB5AB`、烟青玻璃 `#6F7F74`、冰珠青 `#A6D8DC` 与暖琥珀 `#E2B970` / `#DEC088`）。
4. **全站图像统一圆角无痕融合（`.media-seamless`）**：头像、研究图版、博客插图及 Personal Lab 项目封面/截图一律大圆角裁剪并通过平滑径向/四边羽化渐隐融入 `#08090B`，消除锐利矩形硬边与背景色差。
5. **以细线和空间组织信息，而非盒子**：采用 `1px rgba(255,255,255,0.08)` 极细中性分割线，避免泛滥的 SaaS 卡片与玻璃拟态弹窗。

---

## 2. 视觉演进与决策记录

| 阶段 / 方案 | 核心风格 | 评审结论 |
| :--- | :--- | :--- |
| v1 *Naturalist Monograph* | 暖黄复古纸底 `#F8F6F1` + 衬线 `Newsreader` + 森林绿 `#1B4332` | 已否决：过于复古博物学，缺乏现代感与个人头像特征融合 |
| v2 方案一 *Cryo-Glass Specimen* | 光学瓷白 `#FBFBFD` + 磨砂玻璃 DNA | 备选未采纳：通透干净，但沉浸感与头像暗林气质契合度弱于方案二 |
| v2 方案三 *Living Canopy & Mineral* | 冷矿石白 `#F3F4F0` + 深植物灰带 `#131B19` | 备选未采纳：双极性节奏独特，但用户更倾向深色沉浸方向 |
| **v2→v3 方案二 *Pure Space Black*（已批准）** | **纯中性 `#08090B` + Starlight `#F5F5F7` + 头像同源青玉/琥珀 DNA + 全站 `.media-seamless` 圆角无痕图像** | **正式采纳**：去除初代深色版过重背景绿雾，DNA 色板贴近头像本体，全站图像平滑圆角融合 |

---

## 3. 明确禁止的反模式清单

- **禁止绿色/青色背景雾气**：禁止在全局背景、容器或 Canvas 外围光晕铺设绿色或深青渐变。
- **禁止赛博朋克与紫色霓虹**：无紫/品红发光、无强烈 Bloom 过曝、无扫描线与廉价炫彩渐变。
- **禁止复古纸张与衬线专著风**：禁止恢复米黄纸底或 `Newsreader` 衬线标题。
- **禁止锐利直角与硬边图片**：头像、项目封面/截图与所有配图禁止无圆角硬框贴图（须使用 `.media-seamless`）。
- **禁止泛滥卡片与 SaaS 仪表盘**：无多层嵌套卡片、无无意义 KPI 瓦片、无闪烁药丸徽章。
- **禁止直接暴露未封装第三方日历 iframe**：始终使用暗色圆角 click-to-load 门面。
- **禁止在正式对外页面遗留开发态文案**：Phase 7 起清除阶段编号（`Phase X`）、内部架构说明与测试占位文字。

---

## 4. 规范 Design Tokens（Tailwind CSS v4 `@theme`）

### 4.1 核心界面色彩与已验证 WCAG 2.2 对比度

对比度已按 sRGB 相对亮度公式精确验证：

| Token 名称 | HEX / 值 | 用途 | 对比 `#08090B` | 对比 `#111216` | WCAG 等级 |
| :--- | :--- | :--- | :---: | :---: | :---: |
| `--color-bg` | `#08090B` | 全局主背景（Apple Space Black） | — | — | 底色 |
| `--color-surface` | `#111216` | 次级表面（代码块、展开区、日历门面、面板） | — | — | 表面 |
| `--color-rule` | `rgba(255, 255, 255, 0.08)` | `1px` 极细中性分割线 | 装饰性 | 装饰性 | 细线 |
| `--color-ink` | `#F5F5F7` | 主文字、标题、Starlight 主按钮底色 | **18.29:1** | **17.19:1** | **AAA** |
| `--color-ink-secondary` | `#A1A1A6` | 次级正文、摘要、导航默认态 | **7.74:1** | **7.28:1** | **AAA** |
| `--color-ink-muted` | `#7D7E84` | 元数据、日期、图注、页脚 | **4.92:1** | *Surface 上请改用 Secondary* | **AA** |
| `--color-accent` | `#A6D8DC` | 克制的冰珠青链接、高亮、`:focus-visible` 焦点环 | **12.78:1** | — | **AAA** |
| `--color-amber` | `#DEC088` | 暖孢子金微点缀（计算轨道标、关键状态徽记） | **11.38:1** | — | **AAA** |
| `--color-on-starlight` | `#08090B` | Starlight 白主按钮上文字 | **18.29:1**（对 `#F5F5F7`） | — | **AAA** |

### 4.2 头像采样生物色板（仅用于 B-DNA、菌丝、孢子与科学图版）

直接采样自真实上传的头像 `src/assets/avatar.jpg`：

| Token 名称 | HEX | 对应头像视觉元素 / 科学视觉用途 |
| :--- | :--- | :--- |
| `--color-bio-crown` | `#DCECE5` | 顶冠半透明青玉珠光高光、主骨架核心、菌丝发光末梢 |
| `--color-bio-opal` | `#9CB5AB` | 半透明菌盖中调、B-DNA 主骨架与碱基对 |
| `--color-bio-stem` | `#6F7F74` | 烟青半透明茎秆、反向骨架与分枝主干 |
| `--color-bio-amber` | `#E2B970` | 暖琥珀荧光孢子微粒、少量 G–C 碱基对高光 |
| `--color-bio-ochre` | `#B0966D` | 低饱和琥珀副调（氢键分段配对） |
| `--color-bio-mint` | `#9ADCD5` | 极稀疏的冷薄荷星点 |

### 4.3 字体系统（全部 `@fontsource-variable` 自托管）

| 角色 | 字体族 | 锁定包名 | 用途 |
| :--- | :--- | :--- | :--- |
| **Display / 标题** | `Manrope Variable` | `@fontsource-variable/manrope` | 轻盈现代几何无衬线（`300–600`，`-0.035em`–`-0.04em` 紧字距） |
| **正文 / UI** | `Inter Variable` | `@fontsource-variable/inter` | 极高屏幕可读性人文/中性无衬线，中文回退 `PingFang SC` / `Hiragino Sans GB` |
| **科学 / 等宽** | `JetBrains Mono Variable` | `@fontsource-variable/jetbrains-mono` | DOI、版本号、比例尺、代码、元数据，`tabular-nums` |

---

## 5. 全站通用圆角无痕图像规范（`.media-seamless`）

实测上传头像原图四周偏暗橄榄绿（`RGB 17–22, 18–25, 9–17`），为消除与 `#08090B` 的色差与矩形硬边，所有头像与配图必须采用以下标准：

1. **统一大圆角裁剪**：
   - `About Me` 主头像：`border-radius: 36px`（Squircle 柔和大圆角）
   - 常规内容/研究/博客配图与 Personal Lab 封面/截图：`border-radius: 24px`–`32px`
   - Hero 微章头像：`border-radius: 9999px`（圆形羽化）
2. **多层平滑羽化融合（CSS 类 `.media-seamless`）**：
   - 多段椭圆径向 `mask-image`，令边缘透明度平滑降至 `0`；
   - 伪元素 `::after` 叠加与 `--color-bg` 精确一致的**径向 + 四边渐隐遮罩**，彻底杜绝接缝；
   - 头像叠加轻度 `.avatar-grade`（`filter: saturate(0.76) brightness(0.92) contrast(1.06)`），在不损失中心荧光生命感的前提下中和边缘暗绿偏色。
   - **独立项目截图例外提醒**：真实软件/网站截图可在保持 `border-radius: 24px` 的前提下适当减弱中心遮罩范围，确保界面文字与细节清晰锐利。

---

## 6. 核心组件与页面排版规范

1. **导航栏（`Header.astro`）**：纯中性半透明毛玻璃顶部条（`rgba(8,9,11,0.78)` + `blur(20px)` + `1px` `rgba(255,255,255,0.08)` 底边）；左置星光圆点 + `Senmao Tian`，右置 `About`、`Research`、`Publications`、`Blog`、`Lab`、`CV`、`Contact`；`< 768px` 收敛为可键盘 Escape 关闭的移动端抽屉菜单。
2. **精简首页 Hero（`/`）**：左 6 列依次展示圆形微章头像、身份/所属机构、大号轻盈 `Manrope` 全名 `<h1>`、简短个人介绍、研究方向标签、Starlight 白色胶囊主按钮（`Explore Research`）及 `About Me` / `CV · Calendar ↗` 次级链；右 6 列放置固定尺寸的 **头像同源色 B-DNA 双螺旋与伴生菌丝/孢子容器**（SSR 即输出 SVG，Phase 3 已上线 Three.js WebGL）与 `Pause motion` 控件。
3. **独立 `About Me` 板块（`/#about`）**：左置 `.media-seamless.media-seamless-avatar` 真实头像，右置研究理念、个人简介及 `Affiliation / Academic Profiles / Timezone` 细线元信息栏。
4. **Research 双轨图板（`/research`）**：严格用虚线分隔「**物理空间尺度（`m → Å`）**」与「**计算生物学分析流程（无米制单位）**」，配粘性双轨 HUD（Phase 4 已完成桌面端 GSAP 同步）与圆角无痕图版。
5. **Personal Lab 门户与项目详情（`/lab`, `/lab/[id]`）**：取消原 Canvas2D SSN 面板；采用克制的极细分割线 / 宽松两列展示布局，突出**圆角 `.media-seamless` 项目封面与真实截图**、简介、状态（含 `In Development` / `Local` / `Concept`）、类别筛选及按存在条件显示的入口（在线地址 / 源码 / 文档）；独立项目本身**不强制使用 Space Black 视觉主题**。
6. **学术博客（`/blog/[id]`）**：`68ch` 正文行宽、粘性桌面端 ToC、暗色 `#111216` 圆角 `github-dark-default` Shiki 代码块（含一键复制）、暗底高对比且键盘可聚焦滚动的 KaTeX 公式。
7. **Google Calendar 门面（`/contact`）**：左侧会议类型、时长、时区与学术链接；右侧 `#111216` 圆角 `rounded-[28px]` 定高容器（`min-h-[420px]`），含隐私说明、`Load Calendar Scheduler` Starlight 按钮与外部直链降级。
8. **CV 网页与反转打印（`/cv`）**：网页版延续星空黑极简排版并顶部提供手动 PDF 下载按钮（显示自动读取的大小与更新时间）；`@media print` **强制反转为 `#FFFFFF` 白底 `#000000` 黑字**，隐藏导航/按钮/动效控件。
9. **空状态与正式文案精修（Phase 6–7）**：暂无内容的栏目使用与全站一致的细线留白与简洁中性提示（禁止出现警告色占位条）；Phase 7 彻底清除阶段编号、开发者技术说明与测试文案，统一对外学术与个人作品叙事语气。

---

## 7. 响应式、无障碍与焦点规范

- **断点**：`sm 640px`、`md 768px`、`lg 1024px`、`xl 1280px`。
- **触摸热区**：所有交互按钮、导航与筛选控件保证 `min-height: 44px`。
- **键盘焦点（`:focus-visible`）**：清晰统一的 `2px solid #A6D8DC` 外框，`outline-offset: 3px`。
- **减弱动效**：严格遵循 `prefers-reduced-motion: reduce`，归零过渡与持续动画。

---

## 8. 交叉引用

- 产品需求与内容清单：[`PRD.md`](./PRD.md)
- 技术架构、版本锁定与构建配置：[`ARCHITECTURE.md`](./ARCHITECTURE.md)
- 头像同源色 B-DNA 与 `/research` 双轨叙事动效规范：[`ANIMATION.md`](./ANIMATION.md)
- 开发约束与维护手册：[`AGENTS.md`](./AGENTS.md)
- Phase 0–8 分阶段任务与当前进度：[`TASKS.md`](./TASKS.md)

## Phase 8 发布约定

分享图 `public/og/default.png` 为 1200 × 630，沿用黑底、首页 DNA 静态图形和本地字体。更新身份或图形后执行 `pnpm build`、`pnpm generate:og`，检查裁剪和文字后重新构建。OG 和 Twitter 大图共用此资源，不加入页面首屏。 详见[发布手册](./DEPLOYMENT.md)。
