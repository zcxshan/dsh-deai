# 技能逐个说明（2026-12-31 盘点：64 个模型可见（含本技能 `dsh-skill-hub`）+ 6 个仅手动 + 插件内部技能）

**怎么调用**：默认由 agent 根据任务自动匹配 `skill` 工具加载；用户也可输入 `/名称` 直接调用。`disable-model-invocation: true` 的技能只能手动 `/名称`，不会进入模型可见目录。技能是否可见以每次会话的可用技能目录为准，本文件是写时快照。

> 目录名 ≠ 技能名的情况：`~/.agents/skills/gstack-*` 目录对应技能名 `autoplan` / `captain` / `freeze` / `office-hours` / `plan-ceo-review` / `plan-eng-review` / `review` / `gstack-ship` / `unfreeze` / `gstack-upgrade`。

---

## 一、DSH 内置技能（8）

| 技能 | 作用 | 怎么用 / 边界 |
|---|---|---|
| `computer-use` | 桌面控制（CUA）的规则手册与 API 参考 | 任何 `cua_run_code` 调用前**必须先加载**。提供 provider、屏幕/窗口、点击、拖拽、等待等 API 与安全规则；不提供 Bash 文件工具（那些是另一套） |
| `office` | 创建、读取、编辑、校验 Word / PowerPoint / Excel，渲染 Office 与 PDF，转换/重算 | **先加载它**才开放 `document_render`、`document_convert`、`document_recalculate`。通用 Office 文档用 office；专业做 PPT 用 ppt-master/dsh-ppt |
| `dsh-doc` | 关于 DSH 自身的事实：功能、设置、插件、agent preset、工具、Cordis API、插件/技能开发、升级与排障 | 设计/审查/构建/安装/调试 DSH 插件、bundle、MCP、预设、图标、工具、技能或升级前先读；加载它不授予改文件权限 |
| `dsh-upgrade-plugin` | DSH 升级后已装插件不加载时，定位、修复、重启用、检查兼容 | 升级后插件消失/报错时用；只做兼容性判断与修复 |
| `diagnose-windows-sandbox-acl` | Windows 上 DSH 沙箱意外拒绝访问（工作区写入/列举失败、本该可读的路径读不到） | 用自带命令检查该路径及所有祖先并修复被证实的 ACL 问题；预期内的限制不需要修 ACL |
| `official-plugins` | 查 DSH 官方内置/插件能力：某能力是否已有、输入法/思考显示/标题/终端/worktree/桌面控制/自动化/权限/徽章/签名/插件源；飞书/企业微信/钉钉/腾讯会议/Notion/腾讯文档/Linear 等 | 用户问「这个 app 里能不能做 X / 有没有某能力」时先读；不是开发 DSH 本身 |
| `dsh-market-install-card` | 推荐 dsh-market 社区插件时在回答下方给出可点击的安装卡片 | 在已决定推荐某社区插件后调用对应卡片流程 |
| `personalized-pages` | 在本 app 里做可选页面/小工具/持久化视图的提案流程 | 用户想要「一个页面/标签/面板/要做、以后可回看可改」时先读本技能再读源码/动手 |

## 二、本地技能 `~/.dsh/skills`（1）

- **`impeccable`**（v4.13.22，Apache-2.0）：前端界面设计、重设计、批判、审计、打磨、简化、加固、动效、UX 文案、可用性与响应式；也用于生成 DESIGN.md/设计 token、把平淡 UI 做得更大胆或把喧闹 UI 调安静。**不适用于**纯后端或非 UI 任务。加载后按其流程（先诊断、后改、再验证）执行；与设计工作台 `ui-design` 的分工见 SKILL.md。

## 三、个人技能 `~/.agents/skills`（39：可见 33 + 仅手动 6）

可见的 33 个里包含**本技能 `dsh-skill-hub`**（即这份文档的宿主：技能与插件总入口，见其 `SKILL.md`）；其余 32 个如下。

### 3.1 视频与视觉叙事（HyperFrames 族 + 相关）

| 技能 | 作用 | 用法与边界 |
|---|---|---|
| `hyperframes` | **做/改/渲染任何 HyperFrames 视频的入口**（HTML→视频）：宣传片、解说、MV、图表、地图、竖屏短片、标题卡、字幕、叠加层；内含渲染契约与工作循环 | 视频任务先读它；它会引到下面这些配套技能 |
| `hyperframes-cli` | HyperFrames CLI：脚手架、检查帧、编辑时间线、预览、渲染、分享、项目历史 | 查 JSON 输出与失败恢复 |
| `hyperframes-registry` | 约 450 个现成 HyperFrames 块/组件（转场、叠加、标题、动效字、字幕、图表、地图、3D、运镜），装入即可改源码 | 先查有没有现成的具名视觉再手写；也用 `hyperframes add`/catalog |
| `media-use` | 给 HyperFrames 找/做素材：音乐、音效、图片、图标、logo、配音、头像、生成视频、转录、抠图、调色；HeyGen 或本地免费工具，并混音 | 素材来源的选择与技巧 |
| `reverse-any-video` | 把任意视频重建成可编辑 HyperFrames 项目（动效、口播、实拍、AI 素材），逐帧对照原片 | 「复刻/照着做这个视频」；带中文触发词 |
| `remotion-to-hyperframes` | 把已有视频代码迁到 HyperFrames：Remotion、Motion Canvas、Lottie、Three.js、p5.js、Canvas、HTML/CSS 动画、Manim/After Effects/Blender 产物；逐帧验证 | 迁移/复用别处做的动态内容 |
| `style-sampling` | 按一个成功视频风格做新一集：拼贴解说、财经解说、科学动画解说、3D 品牌解说、3D 真实犯罪 | 「在这个风格里做一集」；要复制一个具体视频用 `reverse-any-video` |
| `slideshow` | 做 HyperFrames 现场演示：幻灯片、逐级揭示、分支热点、演讲者模式与备注，用 `hyperframes present` 播放；或把现有页面变演示 | 现场演示≠渲染视频 |
| `figma` | 把 Figma 搬进 HyperFrames：渲染资源、品牌 token、组件、分镜帧（当作状态而非幻灯片）、shader、连接器辅助运镜 | 用户提 Figma 设计/logo/品牌或直接给 figma.com 链接时用 |
| `agent-wrapped` | 用本地 agent 历史/记忆/笔记做「年度回顾 Wrapped」视频（Claude Wrapped、Codex Wrapped、ChatGPT Wrapped、可编辑 HyperFrames）；Claude 用橙色 3D 胶片 | 不含 Spotify 收听史 |

### 3.2 架构表达与代码理解

| 技能 | 作用 | 用法与边界 |
|---|---|---|
| `archify` | 把需求、Mermaid 或代码画成架构/工作流/时序/数据流/生命周期/状态/ERD/类图/树/时间线/瀑布图，完整行为+角色+guard/失败+结局；独立 HTML，可导出图片/SVG/WebM 与讲解视频；「代码分析」模式用仓库证据画图 | 默认先简要提示可做讲解视频；**不是**仪表盘工具 |
| `archify-pr` | 解释 git 分支变更、diff、GitHub PR、GitLab MR：架构/流程/时序/ERD/生命周期图解，可选图表提示 | 默认本地包；发布需授权；依赖 `archify` 核心技能 |
| `archlens` | 依赖图（TS/JS/Python/Go/Rust）、N 跳重构爆炸半径（调用方、HTTP 路由、DB 表、覆盖测试、风险分）、Tarjan 环、分层越界、God module、死导出、5 步新人导览 | 改共享文件前、审计架构时用；100% 本地；来自插件 `dsh-archlens` |
| `graphify` | 把任意输入（代码、文档、论文、图片、视频）转成持久知识图谱：god 节点、社区发现、查询/路径/解释工具；有 `graphify-out/` 时优先查现成图 | 问代码库架构/关系/内容时用；不能把图结果当读源码的替代 |
| `codebase-design` | 深模块设计的共享词汇：设计/改进模块接口、找深化机会、决定 seam 位置、让代码更可测/AI 可导航 | 与其他技能共享词汇；需要时会引到 domain-modeling |

### 3.3 软件工程流程（Matt Pocock 系 + gstack 系）

| 技能 | 作用 | 用法与边界 |
|---|---|---|
| `code-review` | 审查自某固定点（commit/branch/tag/merge-base）以来的改动，两个轴：Standards（是否符合仓库规范）与 Spec（是否满足来源 issue/规格），并行子代理审查后并列报告 | 用户要审分支/PR/WIP 或「审一下」时用；与 `review` 分工见 SKILL.md |
| `codebase-design`、`domain-modeling` | 模块设计词汇；领域建模/GLOSSARY.md/ADR | 需要时先读 |
| `grilling` | 就计划/决策反复追问用户，压测其想法（或用户用了 grill 触发词） | 适合决策前的对抗式提问 |
| `gstack-autoplan` | 一次计划一次批准：CEO、设计、工程、DX 视角一起过，再让另一模型读一遍；「autoplan」「review plan」「帮我拿主意」「/review」 | PR diff 审查请用 `review`；包含语音触发别名（auto plan 等） |
| `gstack-captain` | （/crew）由 Captain 带一队编码 agent：日花费上限、每个 worker 各自落地改动；「run the crew」「run agents in parallel」等 | 多代理并行的团队模式 |
| `gstack-freeze` | 把编辑限制在一个目录（阻断目录外的 Edit/Write/NotebookEdit）；「freeze」「restrict edits」 | 调试时防误改；解除用 `unfreeze` |
| `gstack-office-hours` | YC Office Hours：Startup 模式（产品/需求验证：六个逼问）与 Builder 模式（从点子到设计文档）；「我有个想法」「值得做吗」 | 不适合窄范围代码/模式问答 |
| `gstack-plan-ceo-review` | CEO/创始人视角审计划：重想问题、找 10 星产品、挑战前提、按需扩/缩范围；四种模式 SCOPE EXPANSION / SELECTIVE EXPANSION / HOLD SCOPE / SCOPE REDUCTION | 「想大一点」「战略评审」「够不够野心」 |
| `gstack-plan-eng-review` | 工程视角审计划：对着代码检查遗漏（已有数据、并行运行、半失败步骤）并改进计划 | 「tech review」「帮我看计划」 |
| `gstack-review`（技能名 `review`） | 落地前审 diff：本地改动、分支或 PR，找过 CI 但会在生产炸的 bug；「review 这个 PR」「看下我的 diff」「pre-landing review」 | 更偏 gstack 流水线式 CLI review；与 `code-review` 二选一或互补 |
| `gstack-ship` | 交付：开/更新 PR，需要时合并、上线并十分钟后再看线上；「ship」「push to main」「create a PR」 | 代码就绪想推送/开 PR 时应主动用；已开的 PR 落地用 /land-and-deploy |
| `gstack-upgrade` | 升级 gstack 到最新版，检测全局或 vendored 安装，升级并展示新特性；「upgrade gstack」「升级工具」 | 与 `unfreeze` 不同，不要混淆 |
| `gstack-unfreeze`（技能名 `unfreeze`） | 解除 `/freeze` 设的编辑边界 | — |
| `pr` | 写 PR 描述 | 只写正文，不做审查/提交 |
| `prototype` | 做一次性原型回答设计问题：状态模型/逻辑手感、UI 长什么样 | 明确是丢弃型探索 |
| `research` | 针对高可信一手来源调研，并把发现写成仓库里的 Markdown；用于调查、收集文档/API 事实、把资料阅读交给后台代理 | 引用要可追溯 |
| `writing-for-agents` | 给 agent 写文档：创建/编辑技能，修改 AGENTS.md 或 CLAUDE.md | 写作规范 |
| 仅手动：`handoff` | `/handoff`：把当前会话压成交接文档给另一个 agent 接手，存到系统临时目录（Windows `%TEMP%`），不存工作区 | `disable-model-invocation`，只手动 |
| 仅手动：`setup-matt-pocock-skills` | `/setup-matt-pocock-skills`：首次使用前配置仓库的 issue tracker、triage 标签词表、领域文档布局 | 只手动；用其他 Matt Pocock 工程技能前跑一次 |
| 仅手动：`teach` | `/teach`：在工作区里教用户一个新技能/概念，跨多次会话的持续学习 | 只手动 |
| 仅手动：`to-spec` | `/to-spec`：把当前对话与代码理解综合成 spec 发到项目 issue tracker，不做访谈 | 只手动 |
| 仅手动：`to-tickets` | `/to-tickets`：把计划/spec/当前对话拆成「示踪子弹」式工单，声明阻塞边并发布到 tracker（本地每票一文件、真实 tracker 用原生阻塞链接） | 只手动；依赖已配置 tracker |
| 仅手动：`wait-what` | `/wait-what`：上一条没讲明白时，要求用 ASD-STE100 简化技术英语、结合 GLOSSARY.md 重讲 | 只手动 |

### 3.4 逆向工程与安全

| 技能 | 作用 | 用法与边界 |
|---|---|---|
| `reverse-engineer-anything` | 用 REA 逆向原生、托管、Electron/JS、固件、浏览器目标；为 Web 应用从实时实例/抓包构建 AgentEnv bundle，以及 Linux 桌面应用的请求任务包；用出厂产物或请求的运行期证据解释特性、比较版本、反编译、指导重建 | 普通源码仓库架构分析不要用 REA；工具是 `mcp__rea__*` |
| `reverse-any-video` | 见 3.1（视频重建，不是逆向二进制） | — |

> 安全护栏 `cc-safety-net` 是插件 hook，不是 skill（见 `references/plugins.md`）；`gstack-careful` 已删除。

## 四、插件自带技能（模型可见 22）

### 4.1 superpowers 15 个（`superpowers-dsh@0.6.0`）

| 技能 | 作用 |
|---|---|
| `using-superpowers` | 会话开始时建立如何发现与调用技能的做法：任何回应（含澄清问题）前先判断是否应调用技能 |
| `brainstorming` | 任何创造性工作前必须先做（新功能、组件、行为、规划，甚至非软件）；也覆盖压力测试与「等等」类触发场景 |
| `writing-plans` | 有了 spec/需求后、动代码前，写多步实施计划 |
| `executing-plans` | 在本会话里自己按计划实施（用户选了 inline 或没有子代理工具时） |
| `subagent-driven-development` | 计划里是独立任务、适合子代理执行时，用子代理分派实施 |
| `dispatching-parallel-agents` | 有 2+ 个互不依赖、无需共享状态/顺序依赖的任务时并行派发 |
| `systematic-debugging` | 遇到任何 bug、测试失败、意外行为时，先系统排查再提修复 |
| `test-driven-development` | 实现任何功能/修 bug 前先写测试 |
| `verification-before-completion` | 宣称完成/修好/通过/准备提交 PR 前，必须跑验证命令确认输出 |
| `requesting-code-review` | 完成任务、实现主要功能或合并前请求代码审查 |
| `receiving-code-review` | 收到审查意见时先用技术严谨性核实（含反例），不要表演式同意/盲目执行 |
| `using-git-worktrees` | 开始功能开发需要与工作区分开、或执行计划前，确保有隔离工作区（原生工具或 git worktree） |
| `finishing-a-development-branch` | 实现完成、测试通过、要决定如何合并/清理分支时 |
| `writing-skills` | 创建/编辑技能或在部署前验证技能可用 |
| `diagnosing-superpowers` | superpowers 会话出问题（重复劳动、无视计划、卡顿、结果差、技能没触发、太慢太贵）时复盘；也能为 superpowers 维护者整理当前或历史会话的 bug 报告 |

**用法**：在会话里说清触发场景或 `/技能名`。这些是流程约束，不是自动执行器；小改动不要硬套重流程。**边界**：`brainstorming` 等显式写着「MUST use」的技能在匹配场景会被要求先读。

### 4.2 演示文稿（ppt-master 3 个）

| 技能 | 作用 |
|---|---|
| `ppt-master-env` | ppt-master 解释器路由入口：任何 ppt-master 路由前**必须先读**，给出当前生效解释器与准备状态 |
| `ppt-master` | AI 驱动演示文稿工作流：生成可编辑 PPTX、重建页面视觉、建 Brand/Style/Layout/Deck 工作区、填原生 PPTX 模板、美化已完成 PPTX；也支持旁白/自运行视频 |
| `ppt-create-template` | 个人母版/模板制作入口：新建或改写个人模板时先读，给出当前解释器、`SKILL_DIR` 与要读的上游文件 |

### 4.3 其余插件技能

| 技能 | 插件 | 作用 |
|---|---|---|
| `archlens` | dsh-archlens | 见 3.2（同一个技能） |
| `blender-modeling` | dsh-blender-plugin | Blender 3.0.6 GUI 优先/无头备用：选形→流水线→白模→精修→修改器→清理→装配验收→交付；含参考图量测、无头多视拟合、装配扫描/合并/门/导出、QC、缺陷注入、worker see/watch |
| `de-ai-flavor` | dsh-deai | 去 AI 味：先诊断、再按结构→句长→用词重写、复扫对照；带离线扫描器；`deai_scan` 工具 |
| `dsh-ppt` | dsh-ppt | 演示文稿技能：加载后开放 `ppt_*` 工具；见插件说明 |

### 4.4 插件内部技能（不进模型可见目录，需手动加载 / 读源文件）

| 技能 | 插件 | 作用 |
|---|---|---|
| `modlens` | @liustack/modlens | 图片转结构化文字证据；配置/切换 provider；不能直接看图的模型遇到图片时必须先走它 |
| `ui-design` | dsh-design-studio | 右侧「设计工作台」的界面设计流程：用真实 HTML/CSS 交付完整界面，先约定设计主张再实现，支持现有工程改版 |
| `video-storyboard` | dsh-video-storyboard | 用 `video_*` MCP 工具做镜头感知分镜、放大、字幕条、弹幕，不手抽帧猜内容 |
| `install-dsh-paper-workbench` | dsh-paper-workbench | 在 DSH 桌面/网页里安装、链接、更新、验证论文工作台插件（Windows/macOS/Linux，一行安装器或本地仓库安装器） |
| `director-workshop` | dsh-infinite-canvas（disabled） | 无限画布创作工作室的导演工作流（剧本/分镜/生成/成片） |
| `lingshu-browser` / `lingshu-compiler` / `lingshu-graph` / `lingshu-net` / `lingshu-os` / `lingshu-pylang` / `designer-perspective` 等 | dsh-memory | 灵枢记忆系统的内部操作单元与设计视角；由 `cg`/`stg` 工具与自动流程驱动，不要当普通技能直接照做 |

---

## 五、一眼索引

- **缺网搜/网抓？** 用 DSH 自带 `web_search`/`web_fetch`（firecrawl 已删）。
- **要审代码**：快速 diff → `review`；双轴并行 → `code-review`。
- **要写计划**：`writing-plans`；要压力测试计划 → `grilling` / `plan-ceo-review` / `plan-eng-review` / `autoplan`。
- **要做视频**：`hyperframes` 为总入口；`video-storyboard` 看视频，`ffmpeg_*` 剪视频，`slideshow` 做演示，`media-use` 找素材。
- **要画图/讲架构**：`archlens` 算依赖、`graphify` 建图谱、`archify` 出图，三者别混。
- **要写文档/PPT**：Office 文档 → `office`；PPT → `dsh-ppt`（快、可编辑）或 `ppt-master`（模板体系、旁白）。
- **要设计界面**：`impeccable` 或 `ui-design`（设计工作台）。
- **要 3D**：`blender-modeling`。
- **要论文**：AI4Scholar 工具（联网）+ `paper_*`（本地精读）。
- **要动手做手机操作**：`adb_*` 工具族（`dsh-mobile-use`），先 `adb_device`→`adb_state`→`adb_ui`，文本树优先。
- **要记住东西**：`cg`/`stg`（dsh-memory）；要找回长上下文：`search_context`/`decompress`/`compress`（billion-context）。
- **要专家**：`list_experts`/`summon_expert`（先确认已启用）。
- **要装/升级/查 DSH 插件**：`official-plugins`/`dsh-doc`/`dsh-upgrade-plugin` + `plugin_manager`。
- **要新 skill**：`writing-skills`。
