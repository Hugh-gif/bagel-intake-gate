# 姜贝果 · 私教课前评估与说明 — 跨代主控执行手册（ORCHESTRATOR MANUAL）

> 工程代号：`bagel-intake-gate`  
> 文档定位：跨代工程交接、架构边界红线、动态生产基线与历史防呆铁律主控手册

---

## (A) 项目定位与物理隔离红线

1. **项目全称与定位**  
   本项目正式对外标题为 **「姜贝果 · 私教课前评估与说明」**（工程名 `bagel-intake-gate`），是一款面向高客单私人教练业务的潜客前置筛查、生理预期审计与服务边界确认单页应用（SPA）。
2. **技术栈基线**  
   `Vite` + `React 18` + `TypeScript`（strict）+ `Tailwind CSS v3` + `Vitest`。
3. **绝对物理隔离红线**  
   - 本项目与 `pt-health-app` **完全物理隔离**，禁止共享仓库目录、环境变量、账号凭证、后端接口或数据表。
   - **零后端 / 零数据库**：严禁接入 Supabase、Firebase、任何云端数据库或自建后端 API，严禁安装 `@supabase/supabase-js`、后端请求库或重量级 UI 组件库。
   - **纯浏览器内存运行（页面刷新即焚）**：全部咨询者评估输入、PAR-Q+ 筛查结果与条款勾选状态仅存在于当前页面的 React/JS 内存中，严禁持久化写入 `localStorage`、`sessionStorage`、`IndexedDB` 或 `Cookie`，确保高隐私潜客数据“用完即焚、刷新清零”。

---

## (B) 架构分层铁律

1. **`src/core/` 与 `src/ui/` 物理隔离**  
   - `src/core/` 为 **100% 纯 TypeScript 领域逻辑与算法层**，包含类型契约（`types.ts`）、双模式动态条款引擎（`clauses.ts`）、生理可行性与执行阻力审计引擎（`calculator.ts`）、PAR-Q+ 临床运动红线拦截器（`parq.ts`）及本地确定性防篡改校验摘要生成器（`digest.ts`）。
   - `src/core/` 内部 **严禁** 引用任何 React Hook、JSX、`window`、`document`、`localStorage`、`sessionStorage`、`setTimeout`、`setInterval` 或异步 Web Crypto API（`crypto.subtle`）。
   - 依赖方向严格单向：`src/ui/`（及最小壳层 `src/App.tsx`）→ `src/core/`；`src/core/` 严禁反向依赖任何展示层模块。
2. **类型安全与异常边界纪律**  
   - 全仓库严禁使用 `@ts-ignore`、`@ts-expect-error`、`as any` 及 `git commit --no-verify`。
   - 对所有外部数值与表单边界输入（年龄、身高、体重、目标体重、期望周数、睡眠时长、训练频次等），必须在 `src/core/` 中进行确定性合法性校验，遇 `NaN`、`Infinity` 或超界数值必须返回结构化校验错误对象，禁止抛出未捕获运行时异常。
3. **确定性验证门禁**  
   每一批次交付前，必须完整执行并通过以下三条二元检查命令（全部返回 Exit 0）：
   - `npx tsc --noEmit`（零 TypeScript 静态类型错误）
   - `npx vitest run`（全部单元测试 100% 通过）
   - `npm run build`（Vite 生产构建完整产出 `dist/`）

---

## (C) 动态生产基线

| 维度 | 当前基线状态 |
| :--- | :--- |
| **当前版本** | `v1.1.0-p2` |
| **当前批次** | 批次 P2 + 零 Actions 静态部署切换 — 全站与确认长图“零黑话”大白话重写 + `1.5 MB` 以内 24-bit `canvas.toBlob` 长图 + 纯静态 `gh-pages` 分支直推托管 |
| **Git 提交与分支状态** | `main` 分支：`94dd21c`（P0 基线）→ `8dd4a47`（P1 深色毛玻璃 UI 与原生 Canvas 长图）→ `9168017`（P2 去黑话与 Blob 瘦身）→ `chore(deploy)`（移除 Actions 切换纯静态 `gh-pages` 分支部署）；远端仓库：`https://github.com/Hugh-gif/bagel-intake-gate.git` |
| **已授权生产依赖** | `react@^18.3.1`、`react-dom@^18.3.1`（冻结，零新增第三方运行时依赖） |
| **已授权开发依赖** | `typescript`、`vite`、`@vitejs/plugin-react`、`tailwindcss`（v3）、`postcss`、`autoprefixer`、`vitest`、`@types/react`、`@types/react-dom` |
| **部署与门禁基线** | `vite.config.ts` 已配置 `base: './'`；已移除 `.github/workflows/deploy-pages.yml`，采用 **纯静态 `gh-pages` 分支直推托管（零 Actions 额度消耗）**，推送前在本地通过 `npx tsc --noEmit` + `npx vitest run` + `npm run build` 验证后将 `dist/`（含 `.nojekyll`）直推 `gh-pages` 分支 |

---

## (D) 历史错误防呆台账

| 编号 | 风险场景 | 根因说明 | 强制防呆规范 |
| :--- | :--- | :--- | :--- |
| **01** | **微信内置 WebView 导出长图失效** | 微信内置浏览器会拦截或静默忽略 `<a download>` 属性，导致直接触发文件下载的按钮在移动端微信内完全无响应或打开空白页。 | 后续长图导出功能严禁仅依赖 `<a download>`；必须使用原生 Canvas 生成图片并在模态弹窗中以标准 `<img>` 展示预览，配合 **「在微信里直接长按下面这张图，点『保存到手机』」** 直白引导。 |
| **02** | **协议条款“一键全选”规避知情阅读** | 若前端提供“全部同意/一键全选”或默认预勾选条款，会导致高客单服务规则、退费约定与安全提醒流于形式，失去前置筛选与知情留痕意义。 | 协议确认区严禁提供任何“一键全选”按钮，严禁默认预勾选任意条款；5 条约定初始状态必须全为 `false`，强制咨询者逐条独立勾选，并由 `areAllClausesAccepted(mode, acceptedMap)` 严格逐项校验全部为 `true` 后才可放行。 |
| **03** | **使用 `html2canvas` 截取毛玻璃 DOM 出图失真与崩白** | `html2canvas` / `dom-to-image` 对 CSS `backdrop-filter` 毛玻璃模糊、半透明渐变描边与超长移动端页面兼容性极差，在微信内置 WebView 中易产生黑块、文字截断、模糊或离屏内存溢出。 | **严禁引入或使用 `html2canvas` / `dom-to-image` 截取 DOM 生成长图**；统一采用 `src/ui/PosterCanvasRenderer.ts` 原生 Canvas 2D 自研两阶段排版绘制引擎（逻辑宽 `750px`、`scale = 2` 输出 `1500px` 高清 PNG，先精确折行测量总高再一次性绘制），保证微信 WebView 出图 100% 清晰稳定且零外部依赖。 |
| **04** | **面向普通学员展示专业缩写与工程/官腔黑话** | 网页与确认长图若出现 `TDEE`、`BMR`、`kcal`、`PAR-Q+`、`宏量营养素`、`生理可行性`、`执行阻力`、`一票否决`、`临床红线`、`服务边界`、`履约`、`校验摘要码`、`关闭即焚`、`静息`、`慢性关节劳损`、`申报` 等黑话，普通非健身从业学员看不懂且产生距离感。 | **全站所有面向咨询者可见的网页文案与 Canvas 导出长图文字，严禁出现上述专业缩写与工程/官腔词汇**；必须统一使用日常真诚的大白话表达（如“每天大约消耗热量 / 千卡”“目标时间合不合理”“日常配合难度”“运动前身体健康核对”“记录编号”），每次迭代前须执行黑话零残留正则硬扫描。 |
| **05** | **Base64 超大长图（5MB+）拖慢微信长按保存与内存占用** | 全画幅多层径向/线性渐变 + 32-bit RGBA 通道 + `toDataURL` Base64 字符串会使 `1500px` 超长图膨胀至 5MB+，在微信内置浏览器中长按保存延迟或引发低端机内存抖动。 | 长图绘制必须使用干净的实心深色琉璃色板与 `canvas.getContext('2d', { alpha: false })` 24-bit 无透明通道输出，将完整 `1500px` 宽 PNG 体积严格控制在 **`1.5 MB` 以内**；导出统一优先使用 `canvas.toBlob` + `URL.createObjectURL(blob)`（仅在不支持 `toBlob` 的环境回退 `toDataURL`），并在弹窗关闭、重绘或组件卸载时必须调用 `URL.revokeObjectURL` 及时释放内存。 |
