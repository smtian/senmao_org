# 科学可视化与动效规范（`ANIMATION.md`）

**Research** — `/research/gmgc/` 研究问题使用静态文字，四阶段双轨图保持独立。

**项目：** 个人学术研究主页（`senmao.org` — 仓库：`smtian/senmao_org`）  
**当前状态：** Phase 0–4 已完成（首页 3D B-DNA Three.js 与 `/research` 桌面端 GSAP ScrollTrigger 均已验证；**Phase 5 已取消必做 `/lab` Canvas2D SSN**）  
**渲染分工：** **`/` 仅 B-DNA（唯一 WebGL，已完成）** · **`/research` 双轨叙事（GSAP，已完成）** · **`/lab` 零动画库（Personal Lab 门户）**

**Phase 7** — GMGC 位于双轨图之前。计算轨由环境元数据、宏基因组数据、基因目录和家族分布组成，不再链接 Lab。物理尺度独立，保留原有动效开关、降级与资源隔离。

---

## 1. 动效哲学与页面职责分配

站内动效仅服务于**科学表达、个人品牌辨识度与克制的生命呼吸**，严禁霓虹炫技、滚动劫持或缺乏实际使用场景的装饰性复杂可视化。全站保留并已完成两项核心可视化：

| 页面路由 | 可视化模块 | 渲染技术 | WebGL 上下文 | 静态降级 |
| :--- | :--- | :--- | :---: | :--- |
| **`/`（精简首页）** | **头像同源色半透明 3D B-DNA 双螺旋与伴生菌丝/孢子** | **Three.js 0.188.0**（Phase 3 已完成，懒加载） | **1（全站上限）** | `DnaFallback.astro` 内联 SVG |
| **`/research`** | **Ecosystem-to-Genome 双轨视觉叙事** | **GSAP 3.15.1 + ScrollTrigger**（Phase 4 已完成，仅桌面 `>= 1024px`）+ 分层 SVG | 0 | `EcoScalePlates.astro` 4 组静态图板 |
| **`/lab`** | *无必做动画*（回归 Personal Lab 封面/截图展示） | 纯静态 HTML/CSS + `astro:assets` 图片优化 | 0 | — |

> **硬性约束**：`/` 不引入 GSAP；`/research` 绝不引入 Three.js；`/lab`、`/publications`、`/blog`、`/cv`、`/contact` 保持**零动画库开销**。

---

## 2. 全局动效治理（`src/lib/motion.ts`）

所有可视化模块必须经过 `src/lib/motion.ts`（`< 1.5 KB` gz）统一门禁决策：

```mermaid
flowchart LR
    Boot["页面挂载 (静态 SVG 已立即可见)"] --> CheckRM{"prefers-reduced-motion: reduce?"}
    CheckRM -- "是" --> Static["保持静态 SVG 与无障碍 DOM"]
    CheckRM -- "否" --> CheckUser{"用户切换暂停 (localStorage)?"}
    CheckUser -- "是" --> Static
    CheckUser -- "否" --> CheckData{"navigator.connection.saveData?"}
    CheckData -- "是" --> Static
    CheckData -- "否" --> CheckType{"按页面分配可视化层级"}
    CheckType -- "首页 / B-DNA" --> CheckGL{"支持 WebGL2 且硬件达标?"}
    CheckGL -- "否" --> Static
    CheckGL -- "是" --> LazyThree["动态 import three (全站唯一 WebGL)"]
    CheckType -- "/research 双轨叙事" --> CheckBP{"视口 >= 1024px?"}
    CheckBP -- "否" --> StaticPlates["移动端堆叠静态图板 (无 Pinning)"]
    CheckBP -- "是" --> LazyGSAP["动态 import gsap + ScrollTrigger matchMedia"]
    LazyThree --> Lifecycle["IntersectionObserver + visibilitychange 启停"]
    LazyThree -- "webglcontextlost" --> Static
```

### 必备生命周期保障
- **用户手动暂停（WCAG 2.2.2）**：全局 `MotionToggle.astro` 触发 `senmao:motion-change` 事件并持久化至 `localStorage`。
- **省流与 DPR 上限**：尊重 `navigator.connection.saveData`；普通桌面端 DPR 封顶 `2`，低配设备（`deviceMemory <= 4` 或 `hardwareConcurrency <= 4`）封顶 `1.5`。
- **离屏与后台休眠**：`IntersectionObserver`（`rootMargin: '100px'`）离屏暂停 RAF；`visibilitychange` 切后台暂停并限制 `deltaTime <= 0.05 s`。
- **上下文丢失兜底**：`webglcontextlost` 取消 RAF 并透明切回 SVG，零白屏、零未捕获异常。

---

## 3. 可视化一：首页 3D B-DNA 双螺旋与菌丝/孢子（Phase 3 已完成）

- **位置**：仅限 `/` 首页 Hero 右侧。
- **科学几何准确性**：
  - 右手螺旋 B-DNA，每圈 **`10.5` 个碱基对**（`~34.3°` / bp）。
  - 两条反向平行磷酸-糖骨架采用 **`~140°` 相位偏移**，真实呈现不对称的**大沟（Major Groove）**与**小沟（Minor Groove）**。
  - 展示 `26–30` bp（约 `2.5–2.9` 圈），倾角 `~16°–26°`。
- **头像同源材质与色板（纯中性 `#08090B` 黑底，0% 绿色底雾）**：
  - **主骨架与菌丝末梢**：青玉珠光 **`#DCECE5`** / **`#9CB5AB`**（半透明缎面/微次表面质感）。
  - **反向骨架与分枝主干**：烟青半透明玻璃 **`#6F7F74`**。
  - **分段碱基对（留中央氢键微隙）**：柔灰青 `#8DA89C` / `#9CB5AB` 与克制的暖琥珀 **`#E2B970` / `#B0966D`**。
  - **漂浮孢子微粒**：稀疏暖琥珀 `#E2B970` 与冷薄荷星点 `#9ADCD5`。
  - **雾效与外围光晕**：`THREE.FogExp2('#08090B', 0.085)`，**严禁叠加绿色/青色背景雾气**，仅允许极微弱中性灰白光晕（`rgba(235, 240, 242, 0.055)`）。
- **运动与销毁**：约 `0.08 rad/s` 匀速缓转；桌面端鼠标移动带平滑微倾（`±6°`）；**禁用 OrbitControls**；WebGL 首帧绘制完成后才将 SVG 淡出、Canvas 淡入（`400 ms`）；`.destroy()` 显式释放全部几何体、材质、监听与 `renderer.dispose()`。

---

## 4. 可视化二：`/research` Ecosystem-to-Genome 双轨视觉叙事（Phase 4 已完成）

### 4.1 科学修正：严格区分物理空间尺度与计算生物学分析流程

**严禁将 `reads`、`contigs`、`MAGs`、`HMM` 等计算/信息对象标注为米制长度单位。**

| 阶段 | **轨道 1：物理空间尺度（Physical Spatial Scale，`m → Å`）** | **轨道 2：计算生物学分析流程（Computational Pipeline，无米制单位）** |
| :---: | :--- | :--- |
| **01** | **生态系统与生境（Biome & Habitat）**<br>`10⁴ m – 10⁰ m` · 地形等高线与环境梯度 | **环境采样与生态元数据建模**<br>`Samples & Metadata` · 采样点理化因子与生态位映射 |
| **02** | **微生物群落与单细胞（Community & Cell）**<br>`10⁻⁴ m – 10⁻⁶ m` · 杆/球/丝状菌及微环境生态位 | **宏基因组测序与序列组装**<br>`bp → kb → Mb`（信息长度）· `Reads → Contigs → MAGs` |
| **03** | **核酸大分子与基因组构象（Genomic Macromolecule）**<br>`10⁻⁸ m – 10⁻⁹ m` · 如 ~2 nm B-DNA 双螺旋与区段 | **基因目录构建**<br>`Predicted genes → Gene catalogue` |
| **04** | **蛋白质结构域与催化位点（Domain & Active Site）**<br>`10⁻⁹ m – 10⁻¹⁰ m` · 1–5 nm 结构域至 Å 级残基 | **基因家族分布**<br>`Gene families × Habitats` · 比较不同环境中的分布 |

### 4.2 视觉与编排
- 采用 `#08090B` / `#111216` 底面、`#A6D8DC`（物理轨道标）与 `#DEC088`（计算轨道标），所有图版容器统一套用 `.media-seamless` 圆角无痕融合。
- 桌面端（`>= 1024px` 且允许动效）：`gsap.matchMedia()` + `ScrollTrigger`（`scrub: 0.6`），零 scroll-jacking。
- 移动端（`< 1024px`）、减弱动效或无 JS：堆叠 4 组静态 `EcoScalePlates.astro` 图板。

---

## 5. 架构调整记录：取消必做 `/lab` Canvas2D 蛋白质家族网络

- 经重新规划，**`/lab` 不再强制构建 Canvas2D 蛋白质家族网络（SSN）**，也不再维护 `src/data/protein-network.json` 与 `src/visualizations/protein-network.ts`。
- Phase 5 将 `/lab` 聚焦于 **Personal Lab**（真实网站、科研软件、实用工具及实验性项目的封面、截图与访问入口）。Phase 2 阶段遗留的占位组件 `ProteinNetFallback.astro` 将在 Phase 5 下线或归档。
- 若未来出现真实的蛋白质网络研究展示需求，可在 Post-v1 以独立子域名应用形式开发并接入 Personal Lab。

---

## 6. UI 微交互（纯 CSS）

```css
--ease-editorial: cubic-bezier(0.22, 1, 0.36, 1);
--duration-fast: 160ms;
--duration-base: 240ms;
```

仅过渡 `transform`、`opacity`、`color`、`border-color`；`@media (prefers-reduced-motion: reduce)` 下将动画与过渡归零。

---

## 7. 性能预算与 Playwright 自动化验证矩阵

| 模块 | 懒加载预算 (gz) | 目标帧率 | 阶段 / 状态 | 销毁检查 |
| :--- | :---: | :---: | :---: | :--- |
| **`/` 3D B-DNA** | `<= 165 KB` | `60 fps` 桌面 / `>= 30 fps` 移动 | Phase 3 已验证 **`137.42 KB gz`**（入口 `2.64 KB gz`） | `.destroy()` 释放 GL 上下文与监听 |
| **`/research` 双轨 GSAP** | `<= 46 KB` gz（`~39.2 KB` br，仅桌面） | `60 fps` scrub | Phase 4 已验证 `gsap@3.15.1` + `ScrollTrigger` 实测 **`43.46 KB gz` / `39.19 KB br`**（移动端与其余路由 `0 B`） | `mm.revert()` 清除 ScrollTrigger |
| **`/lab` Personal Lab** | `0 B`（无动画库） | — | Phase 5 重构为轻量图片/元信息展示 | 零 WebGL / 零 GSAP / 零 Canvas 依赖 |

必备 Playwright 场景：桌面 `1440px` + 移动 `390px`、零 CSP 违规、无横向溢出、单 `<h1>`、`prefers-reduced-motion` 静止降级、手动暂停持久化、WebGL 禁用回退 SVG、`@axe-core/playwright` WCAG 2.2 AA 零违规。

---

## 8. 交叉引用

- 视觉 Tokens 与 `.media-seamless` 规范：[`DESIGN.md`](./DESIGN.md)
- 锁定版本与构建架构：[`ARCHITECTURE.md`](./ARCHITECTURE.md)
- 产品功能分配与无障碍指标：[`PRD.md`](./PRD.md)
- 开发期强制约束：[`AGENTS.md`](./AGENTS.md)
- Phase 0–8 分阶段任务清单：[`TASKS.md`](./TASKS.md)

## Phase 8 发布约定

首页初次挂载时，视口宽度 ≤640px、可用内存提示 ≤4 GB 或逻辑核数 ≤4 任一条件触发轻量模式。降低管线细分、优先低功耗 GPU、约 30 fps，轻量 DPR 上限 1.5，普通上限 2。离屏暂停，pagehide 销毁，往返缓存恢复时重新检查动效偏好。WebGL 真渲染测试单独串行执行，性能测试保留页面脚本。 详见[发布手册](./DEPLOYMENT.md)。
