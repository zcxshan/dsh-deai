---
name: dsh-skill-hub
description: DeepSeek Harness（DSH）技能与插件总入口。用户问「我装了哪些技能/插件」「该用哪个技能」「某个插件怎么用」，或任务横跨演示文稿、视频、网页/界面设计、论文与文献、逆向工程、长期记忆、安卓手机自动化、Blender、MCP 连接、FFmpeg 媒体处理、上下文管理、专家团、插件市场、安全护栏时，先读本 skill：按路由表加载对应的细分 skill 或插件工具，再动手。也可作为多技能组合工作流的编排说明。Use when asked which skills or plugins are installed, how to use one of them, or when a task needs routing across several installed capabilities in DeepSeek Harness.
---

# DSH 技能与插件总入口（dsh-skill-hub）

这是 2026-12-31 盘点后的能力地图：**24 个已安装插件 + 3 个技能来源（内置 / `.agents/skills` 39 个（含本技能）/ 插件自带）+ 1 个本地技能（`~/.dsh/skills`）**。本 skill 不重复实现它们，只负责**先路由、再调用**，并把踩过的坑写在前面。

> 详细资料在 `references/`（都在本目录内，可单独拷贝）：
> - `references/plugins.md` —— 24 个插件逐个说明：是什么、什么时候用、怎么用、边界。
> - `references/skills.md` —— 全部技能逐个说明：分组、触发条件、用法、与其他技能的边界。
> - `references/workflows.md` —— 组合工作流（任务 → 技能链 → 工具链 → 产出）。
> - `references/cleanup-report.md` —— 2026-12-31 清理记录：删了什么、为什么、怎么还原。

## 怎么用本 skill（三步）

1. **判类**：先看下方路由表，找到最贴近的能力。**不要**在没加载细分 skill 的情况下凭印象调用插件专属工具——很多工具要加载对应 skill 后才开放。
2. **加载**：调用 `skill` 工具加载对应 skill（用户输入 `/技能名` 等价）。技能会在会话里给出完整流程与放行工具。
3. **调用工具/命令**：按该 skill 的说明用工具（`adb_*`、`video_*`、`ffmpeg_*`、`paper_*`、`ppt_*`、`blender_*`、`paper_*`、`ai4s_*` 等）或用户脚本/界面。

**边界**：技能目录只告诉你「该用谁」；该细分技能没开放的能力不要硬编参数。缺失索引、工具报错要如实说。

## 能力总览（2026-12-31 盘点）

| 来源 | 数量 | 位置 | 说明 |
|---|---|---|---|
| DSH 内置技能 | 8 | 平台自带 | **computer-use**、**office**、**dsh-doc**、**dsh-market-install-card**、**dsh-upgrade-plugin**、**diagnose-windows-sandbox-acl**、**official-plugins**、**personalized-pages** |
| 个人技能（通用） | 33 | `~/.agents/skills/` | 含本技能 `dsh-skill-hub`；firecrawl、gstack-careful 已清理（见 `references/cleanup-report.md`） |
| 个人技能（仅手动） | 6 | 同上 | `disable-model-invocation: true`，只能手动 `/name` 触发：handoff / setup-matt-pocock-skills / teach / to-spec / to-tickets / wait-what |
| 本地技能 | 1 | `~/.dsh/skills/` | **impeccable**（前端界面设计） |
| 插件自带技能 | 22 可见 + 若干内部 | `~/.dsh/profiles/desktop/node_modules/` | superpowers 15 个、ppt-master 3 个、archlens、blender-modeling、de-ai-flavor、dsh-ppt、modlens、ui-design、video-storyboard、install-dsh-paper-workbench、director-workshop 及 dsh-memory 内部技能 |
| 已安装插件 | 24 | 同上 | 其中 `@ninkch/dsh-infinite-canvas` 处于 **disabled**，其余启用；`dsh-ppt` 的数据目录 `~/.dsh/plugins/dsh-ppt` 只是项目数据不是重复插件 |

## 快速路由表（任务 → 先加载 → 再用）

| 你/用户想做什么 | 先加载的 skill | 关键工具或入口 |
|---|---|---|
| 做 PPT / 幻灯片 / 周报演示 | `ppt-master-env` → `ppt-master` 或 `dsh-ppt`（选型见下） | `ppt_*`（dsh-ppt）；`ppt_master_*`（环境） |
| 做/改/渲染视频，竖屏短视频，动画，复刻某视频 | `hyperframes`（→ `hyperframes-cli`/`hyperframes-registry`/`media-use`/`reverse-any-video`/`style-sampling`/`slideshow`/`figma`/`remotion-to-hyperframes`） | 设计成 HTML 后走 HyperFrames 渲染；也可用 `dsh-remotion` 已删，改用 hyperframes |
| 视频内容看不懂/要分镜/字幕/弹幕/定位台词 | `video-storyboard`（插件内） | `video_probe`、`video_storyboard`、`video_zoom`、`video_locate`、`video_subtitles`、`video_danmaku`、`video_index` |
| 音视频剪辑、转码、抽帧、GIF、烧字幕 | 无需 skill | `ffmpeg_*`（probe/health/cut/encode/concat/adjust/frames/extract/gif/subtitle/storyboard） |
| 网页/前端界面设计、改版、美化、设计规范 | `impeccable`（本地）或插件技能 `ui-design`（配合右侧设计工作台） | 两个都行；要右侧实时画布/标注/导出多端用 `dsh-design-studio` 的 ui-design |
| 前端动效/移动端交互 | `impeccable` | — |
| 写学术论文、文献综述、检索、翻译、精读 | `paper-search` 类工具；精读走 `paper_*`（paper-workbench）；检索走 `dsh-ai4scholar` 的 `search_papers`/`search_semantic`/`search_pubmed`/`search_google_scholar`/`search_chinese`/`search_arxiv` | `paper_search_library`（本地全库 FTS）、`paper_search_online`、`paper_translate`、`paper_explain`、`paper_notes`；AI4Scholar 工具计费看余额 `get_ai4scholar_credits` |
| Zotero 本地文献库 | 无需 skill | `ai4s_zotero_browse/search/get_items/read`（免费、只读） |
| 给论文找引文 / 自动引注 | 无需 skill | `auto_cite`（AI4Scholar，计费 20–90s）、`get_google_scholar_citation` |
| 画科学配图 / 科研示意图 | 无需 skill | `sci_draw`（AI4Scholar，计费 30–90s） |
| 逆向工程：APK/PE/Mach-O/固件/Electron/JS | `reverse-engineer-anything`（REA 技能） | REA 的 `mcp__rea__*` 工具（open_binary、inspect_*、observe_*…）；需 REA 环境（前面已安装 rea-agents） |
| 安卓/手机自动化操作 | 无专用必读（用 `adb_*` 工具族） | `adb_state`/`adb_ui` 先读文本树；`adb_do` 串动作；`adb_shot` 仅看外观；`adb_mirror` 上侧栏。来源：`dsh-mobile-use` |
| 3D 建模 / Blender 交付 | `blender-modeling` | `blender_rt_plan` 契约 op（228 个）；`blender_rt_do` / `blender_rt_see` / `blender_rt_headless` / `blender_rt_job` / `blender_rt_loop` 等 |
| 代码库架构图/依赖图/影响面/导览 | `archlens`（依赖图/Tarjan 环/分层/导览）、`graphify`（持久知识图谱 CLI）或 `archify`（图表/HTML/视频表达） | archlens 本地计算；graphify 有 `graphify-out/` 时优先读现成图；archify 走自己的独立技能流程（先读它的 SKILL.md） |
| 审查代码/PR、CI 风险、两轴审查 | `review`（gstack，diff 审查）或 `code-review`（Standards + Spec 两轴并行子代理）；PR 正文用 `pr` | — |
| 做方案规划 / 压力测试 / 复盘设计 | `plan-ceo-review`、`plan-eng-review`、`autoplan`、`grilling`、`office-hours`、`brainstorming` | — |
| 调试 bug / 写新功能 / 写计划 / 执行计划 | `systematic-debugging` → `test-driven-development` → `verification-before-completion`；计划用 `writing-plans`，执行用 `executing-plans` 或 `subagent-driven-development` | superpowers 系列 |
| 设计模块接口 / 建模领域 / 写 ADR | `codebase-design`、`domain-modeling` | — |
| 并行分派多个独立任务 | `dispatching-parallel-agents`（或本会话的 `subagent` 工具） | 最多 8 并发 |
| 管理 git 分支/worktree、收尾 PR | `using-git-worktrees`、`finishing-a-development-branch`、`gstack-ship`、`gstack-upgrade` | — |
| 写/改 skill、给 agent 写文档 | `writing-skills`、`writing-for-agents`（改本仓库 skill 时还要读仓库 `CONTRIBUTING.md` 与 `skills/README.md`） | 建 skill 用 `node scripts/new-skill.mjs` |
| 问 DSH 本身（配置/设置/插件/工具/升级/报错） | `dsh-doc`（先读，不要凭记忆） | — |
| 装/卸/搜插件、找官方插件、检查升级 | `official-plugins`、`dsh-market-install-card`、`dsh-upgrade-plugin`、`dsh-doc` | `plugin_manager`（list_plugins/list_bundles/set_plugin/install_bundle/remove_bundle）；`dsh-market` 插件界面 |
| Windows 沙箱写/读被拦 | `diagnose-windows-sandbox-acl` | 用它自带的检查/修复命令，不要手改 ACL |
| 网页/这个 app 里加页面或小工具 | `personalized-pages` | 先提案再实施；见 `propose_*` 相关流程 |
| 长期记忆 / 知识图谱 / 自我认知 / 反思 | 无需 skill（工具族） | `lingshu_cg` / `lingshu_stg` / `cg` / `stg`（dsh-memory 插件）；重要结论自动沉淀 |
| 长对话上下文压缩 / 成本控制 | 无需 skill | `compress`、`decompress`、`search_context`、`acp_status`（billion-context）；`dsh-context` 看 dashboard |
| MCP 连接器 / 找数据源 / 授权诊断 | 无需 skill | `mcp_connector_*`（status/catalog/tools/install/health_check/…） |
| 图片模型看不了 | `modlens`（插件内部技能） | `modlens_read_image`（走 `modlens` CLI 或已配 provider） |
| 去掉 AI 味 / 改写模板化文字 | `de-ai-flavor` | `deai_scan`（DSH 插件）、离线 `lib/cli.js scan/rewrite` |
| 定时任务 | 无需 skill | `schedule_create/edit/list/view`（DSH 调度工具；仅在用户明确要求时建） |
| 召唤领域专家 | 无需 skill | `list_experts`、`summon_expert(s)`、`propose_custom_expert/team`（Agency 插件，需在设置里启用专家） |
| 桌面控制（Bash/文件/窗口） | 先读 `computer-use`（CUA API 规则） | `cua_run_code`、screen.CUA；Windows 原生与 macOS 走对应 provider |

## 三个容易选错的边界

1. **PPT：`ppt-master` vs `dsh-ppt`**
   - `dsh-ppt`：从 Markdown 大纲 / Word / Excel / PDF / HTML 直接做**可编辑 PPTX + 离线放映网页**；24 套主题、逐页编辑、旧 PPTX 翻新、公司母版、LaTeX/Beamer 导入、引用与数据表；工具 `ppt_create`/`ppt_render`/`ppt_check`/`ppt_import`/`ppt_templates`/`ppt_edit`/`ppt_absorb` 等。**要快、要可编辑、要网页放映 → dsh-ppt**。
   - `ppt-master`：先把**个人母版/模板/Brand/Style/Layout/Deck 工作区**做重（`ppt-create-template`、`ppt-master-env`），支持原生模板填写、旁白与自运行视频；Python 管道重。**要品牌体系、模板复用、旁白视频 → ppt-master**。
   - 两者都先读 `ppt-master-env`（只在使用 ppt-master 时）；不确定时先问用户偏好。
2. **网页设计：`impeccable` vs `ui-design`（dsh-design-studio）**
   - 只要设计/审查/改版 → `impeccable`（文件级，自带 DESIGN/tokens 流程）。
   - 要右侧可点可画的「设计工作台」、多端设备框、标注回传、实时预览、导出多端代码 → `ui-design` + `dsh-design-studio`。
3. **代码理解三件套**
   - `archlens`：计算式依赖图、爆炸半径、SCC 环、分层越界、导览（把图算出来）。
   - `graphify`：把任意输入建成**持久可查询**的知识图谱（`graphify-out/`，已有先读）。
   - `archify`：把需求/代码/PR 讲成**图**（架构、时序、状态机、ERD…），输出独立 HTML 与视频。

## 已删除（避免再次安装/踩坑）

- `firecrawl` 系 37 个 skill：依赖 `firecrawl` CLI 与 `FIRECRAWL_API_KEY`，本机都没有；REST API 仅 scrape/map。网搜网抓改用 DSH 自带 `web_search` / `web_fetch`，或 AI4Scholar 的检索工具。
- `gstack-careful`：与常驻 hook `cc-safety-net`（强制拦截危险命令/密钥读取）重复。
- 插件 `dsh-remotion`（React/Remotion 视频，13 技能，从未加载）→ 视频交 `hyperframes` 族。
- 小说插件 `dsh-cuigengji-plugin`（催更姬）与 `dsh-novel-forge`（写长篇）都是 disabled 且功能重叠 → 都删。
- 备份与还原见 `references/cleanup-report.md`。

## 保留的「看似重复」能力（有明确分工）

- `billion-context`（在线压缩/检索，活跃）与 `dsh-context`（上下文洞察 dashboard）：前者压缩、后者看板。
- `dsh-ai4scholar`（在线检索/40+ 原生工具/Zotero/计费）与 `dsh-paper-workbench`（本地论文库、双语精读、翻译、分类、Obsidian 同步）：一个联网找，一个本地研读。
- `gstack-review`（frontmatter name = `review`）与 `code-review`（Matt Pocock 两轴 + 并行子代理）：CLI diff 快审 vs 严格双轴，按需要选。
- `gstack-ship` 与 `finishing-a-development-branch`：前者推送/PR/上线，后者本地分支收尾（合并/清理）。
- `@ninkch/dsh-infinite-canvas` 虽 disabled 但能力独特（无限画布节点创作），保留未删；需用先在插件管理器启用。

## 维护约定

- 技能清单以 `skill` 目录的实时更新为准；本 skill 是 2026-12-31 的快照。新增/删除技能或插件后请同步更新本目录与 `references/`。
- 用户说「我装了哪些技能/插件」时，优先引用本 skill 的目录；若怀疑已变化，再查 `~/.dsh/profiles/desktop/package.json` 或 `plugin_manager list`。
