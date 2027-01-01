# 精选技能清单（人工整理）

本文件是对当前本机技能目录的人工分级与取舍建议，和覆盖面更全的逐个说明（`skills.md`）互补：`skills.md` 回答「每个技能是什么」，本文件回答「先看哪个、哪些重叠、哪些不要抱太高期待」。

整理范围（2027-01-02）：

- **78 个可移植技能**（装在 `~/.agents/skills`，共 78 个目录、77 个模型可自动加载 + 6 个仅手动；其中 8 个 `gstack-*` 目录的 `name` 与目录名不同）
- **28 个宿主附带技能**（15 个工程方法技能 + 13 个宿主/插件内置，随宿主或插件安装，不进入本仓库路由表）
- 合计 **106 个技能**。Firecrawl 技能版本来自 `firecrawl-cli 1.32.0`。

分级只看四件事：触发是否清楚、内容是否可执行、有没有验证/验收闭环、与已有技能的重叠与加载成本。**分级代表建议，不代表官方质量结论**；上游维护活跃度没有逐个核实。

## 一、核心精选（优先记住这 12 个）

| 技能 | 领域 | 选它的理由 | 边界 / 注意 |
|---|---|---|---|
| `xcskill-hub` | 总入口 | 先读规则再加载，避免一次塞入过多无关技能；支持问答、任务路由与清单查询 | 规则是关键词匹配，命中不理想时看第二名或手动选 |
| `de-ai-flavor` | 中文写作 | 零依赖、可离线复扫；先诊断再改写，避免同义词替换 | 只改文风，不替你核实事实 |
| `writing-for-agents` | 技能与代理文档 | 聚焦「给智能体读的文本」：触发条件、措辞、AGENTS.md/技能文档结构 | 新建可测试的技能时配合宿主附带的 `writing-skills` |
| `grilling` | 决策压力测试 | 一轮轮追问把计划、预算、边界的模糊点逼出来 | 适合已有方案；从零发散先用 `brainstorming`（宿主附带） |
| `graphify` | 代码库理解 | 把代码、文档、论文、视频做成持久知识图谱；发现「god 节点」、社区与问答路径 | 首建图较慢；一次性简单搜索可先 grep/read，架构图用 `archify` |
| `archify` | 架构/流程可视化 | 独立 HTML 产物，带证据卡、导出与 guided video | 装饰性插画、数据看板不归它 |
| `code-review` | 代码评审 | 固定两个轴：Standards（是否守规范）+ Spec（是否实现需求），并行子审查 | 评的是「改动自某固定点以来」；上线前找 bug 用 `review` |
| `impeccable` | 前端界面 | 覆盖设计、重设计、评审、打磨、动效、UX 文案、无障碍与响应式，产出可留档的设计规范 | 偏成品界面；从零做视觉体系可配合 `firecrawl-website-design-clone` 提取参考站 |
| `hyperframes` | HTML 视频 | 把视频当代码：脚手架、逐帧检查、渲染、分享的完整契约 | 简单剪辑/合成不必用它；先读 `hyperframes` 再进子技能 |
| `hyperframes-registry` | 视频素材库 | 约 450 个现成可编辑区块/组件，先找现成再手搓 | 按需挑，别整库读入上下文 |
| `media-use` | 素材获取 | 音乐、音效、图片、图标、logo、旁白、生成视频、转写、抠图、调色，一套素材工作流 | 第三方生成服务可能需要密钥/额度 |
| `reverse-engineer-anything` | 二进制逆向 | REA 的完整方法论：产物证据优先、区分观察/推导/未知、覆盖原生/托管/固件/Electron/浏览器 | 体量很大（39K）；普通源码仓库分析别用它；执行类操作要确认范围与授权 |

## 二、推荐（场景命中时优先）

### 规划、决策与设计

| 技能 | 分级 | 什么时候用 | 提醒 |
|---|---|---|---|
| `autoplan` | ★★ | 一个计划想一次过完 CEO/设计/工程/DX 四视角并拍板 | 产出是决策材料，不替你写代码 |
| `plan-ceo-review` | ★★ | 想把范围放大/收紧、挑战前提、找 10 星产品 | 与 `plan-eng-review` 视角不同，可串联 |
| `plan-eng-review` | ★★ | 计划要落地：找遗漏的现有数据、并行、半失败步骤 | 审「实现计划」不是审代码 |
| `office-hours` | ★★ | 产品/副业点子验证、从想法到设计文档 | 不接窄的代码/架构问答 |
| `prototype` | ★★ | 用一次性原型回答一个设计问题 | 原型是要丢的；结论留下、代码别当产品 |
| `freeze` / `unfreeze` | ★★ | 调试时把编辑锁在某个目录；放开边界 | 只作用于能读该设置的编辑工具 |
| `captain` | ★★ | 多个代理分工、每日预算、各自落自己的改动 | 依赖宿主能派子代理；单机多任务可看 `dispatching-parallel-agents` |

### 架构、领域与交付

| 技能 | 分级 | 什么时候用 | 提醒 |
|---|---|---|---|
| `codebase-design` | ★★ | 讨论模块接口、深模块、测试接缝、信息隐藏 | 只提供词汇和设计判断，不替代 `graphify` 的图谱 |
| `domain-modeling` | ★★ | 统一术语、写 GLOSSARY.md / ADR | 不负责画图；图用 `archify` |
| `archify-pr` | ★★ | 把分支/MR 改动讲成图，可生成故事或静态图 | 发布故事/图要先获授权；依赖 `archify` |
| `review` | ★★★ | 合并前找「过得了 CI、到线上才炸」的 bug（gstack 的 /review） | 目录名 `gstack-review`；与 `code-review` 两轴审查互补，不要为了同一改动同时开两条重流程 |
| `gstack-ship` | ★★ | 开/更新 PR，获授权后合并、上线并回看 | 名为 `gstack-ship`，会直接触碰发布链路，先确认授权 |
| `gstack-upgrade` | ★ | 仅维护 gstack 自身版本 | 与日常任务无关，很少需要 |
| `pr` | ★★ | 写 PR 正文（结构、测试说明、风险） | 只写文案；提交、开 PR、合并交给 `gstack-ship` 或用户 |

### 视频、演示与设计

| 技能 | 分级 | 什么时候用 | 提醒 |
|---|---|---|---|
| `hyperframes-cli` | ★★ | 搭脚手架、查帧、预览、渲染、查项目历史 | 先读 `hyperframes` 主契约；纯操作细节再进 CLI |
| `slideshow` | ★★ | 现场演示/交互式幻灯片（热点、逐段揭示、演讲者备注） | 要 `.pptx`/可编辑母版改用宿主附带 `ppt-master` |
| `reverse-any-video` | ★★ | 拿一支已有视频反向重建为可编辑工程，逐帧对照 | 需要源视频可获取；不是简单剪辑 |
| `style-sampling` | ★★ | 按已验证的视频风格做新一集（解说、拼贴、3D 等） | 需要风格样例；做原创风格先用 `hyperframes` |
| `remotion-to-hyperframes` | ★★ | 把 Remotion/Motion Canvas/Lottie/Three/p5/Manim/AE 产物迁到 HyperFrames | 只迁已有代码/素材，不是创作入口 |
| `figma` | ★★ | 把 Figma 设计稿、品牌 token、组件搬进视频 | 需要 Figma 通路；纯平面设计稿不进视频则不必 |
| `agent-wrapped` | ★★ | 用本地代理历史/记忆/笔记做年度 Wrapped 视频 | 隐私数据留在本地；可配 `hyperframes` 渲染 |

### 研究与文本

| 技能 | 分级 | 什么时候用 | 提醒 |
|---|---|---|---|
| `research` | ★★ | 拿一手来源做调研并落成 Markdown 文件 | 偏本地仓库资料与高可信一手来源；需要实时网页搜索/抓取时配 `firecrawl-search`/`firecrawl-scrape` |
| `de-ai-flavor`（再次强调） | ★★★ | 中文稿子去模板腔、复扫验证 | 在改写后一定复扫，数字与结论别动 |

### Firecrawl 系列（37 个）

优先记住入口 `firecrawl`：它负责「先选对子技能」；多数网页任务最终落到下面这些高频技能。

| 技能 | 分级 | 什么时候用 | 提醒 |
|---|---|---|---|
| `firecrawl` | ★★★ | 实时网页任务的通用入口，决定用哪个 Firecrawl 子能力 | 已知工具时直接进子技能更快 |
| `firecrawl-search` | ★★★ | 带摘录的网页搜索、找来源 | 需要全文再配 `firecrawl-scrape` |
| `firecrawl-scrape` | ★★★ | 读已知 URL/单页正文、结构化结果 | JS 重页面或要点击再配 `firecrawl-interact` |
| `firecrawl-map` | ★★★ | 先列出站点所有 URL/结构 | 只要 URL 清单，不抓内容 |
| `firecrawl-crawl` | ★★★ | 批量抓同一站点/文档站多页 | 成本随页数涨；先 `firecrawl-map` 圈范围 |
| `firecrawl-parse` | ★★★ | 本地 PDF/DOCX/XLSX 转 Markdown 或问答 | 输入是文件路径而非 URL |
| `firecrawl-download` | ★★ | 把站点或栏目保存为本地 Markdown/截图 | 离线副本，注意体积与授权 |
| `firecrawl-interact` | ★★ | 页面要点击、填表、登录、无限滚动 | 有账号操作时先确认 |
| `firecrawl-monitor` | ★★ | 定时监控网页变化、价格变动、变动通知 | 用 webhook/邮件前确认凭据与频率 |
| `firecrawl-developer-index` | ★★★ | 查库/框架/API 的最新文档、版本说明、报错 | 不要凭训练知识猜版本；优先查它 |
| `firecrawl-research-index` | ★★★ | 找论文/语义检索/相关论文扩展 | 生命科学与 arXiv 为主 |
| `firecrawl-research-papers` | ★★★ | 文献综述、系统综述、论文总结 | 与 `firecrawl-research-index` 的区别：这里要综合成文 |
| `firecrawl-deep-research` | ★★ | 要一份多角度、带引用、有反方观点的正式深度报告 | 重、慢、贵；轻量事实核对别用 |
| `firecrawl-agent` | ★★ | 跨页面自主浏览、需要导航后提取结构化数据 | 交互复杂时配合 `firecrawl-interact` |
| `firecrawl-alexandria` | ★★ | 找现成工作流/API/数据源/索引 | 是「发现现成能力」，不下载数据本身 |
| `firecrawl-workflows` | ★★ | 想跑打包好的聚焦工作流，不想逐个子技能拼 | 选一条工作流，不要全量加载 |
| `firecrawl-build` | ★★ | 在产品代码里接 Firecrawl（搜索/抓取/交互/结构化提取） | 拆到 `firecrawl-build-search`、`firecrawl-build-scrape`、`firecrawl-build-interact`、`firecrawl-build-onboarding` 使用 |
| `firecrawl-build-search` | ★★ | 产品代码集成 `/search` | 先读 `firecrawl-build` 总览 |
| `firecrawl-build-scrape` | ★★ | 产品代码集成 `/scrape` | 同上 |
| `firecrawl-build-interact` | ★★ | 产品代码集成 `/interact`（点击、表单、多步交互） | 同上 |
| `firecrawl-build-onboarding` | ★★ | 配 `FIRECRAWL_API_KEY`、SDK 与 `.env` | 凭据只给用户自己填，别写进仓库 |
| `firecrawl-market-research` | ★★ | 市场规模、增长、行业格局、财报数字 | 需要实时引用；与 `research` 的分工是「网络当前数据 vs 一手资料成文」 |
| `firecrawl-competitive-intel` | ★★ | 竞品定价/功能/更新持续监控 | 周期性任务要确认通知方式 |
| `firecrawl-lead-gen` | ★★ | 按画像找潜客/决策人，输出名单或 CSV | 涉个人信息与合规，遵守来源网站条款 |
| `firecrawl-lead-research` | ★★ | 给已有人员/公司补背景、职位、行业、会前简报 | 只查公开信息并保留来源 |
| `firecrawl-business-contacts` | ★ | 从公司官网找公开商务联系邮箱/电话/表单 | 只取公开商务联络方式，别用于群发骚扰 |
| `firecrawl-company-directories` | ★★ | 从 YC/投资组合/榜单页抽公司名单 | 名单须回源核对 |
| `firecrawl-job-postings` | ★★ | 查在招职位、招聘页 | 时效强，需标注检索日期 |
| `firecrawl-knowledge-base` | ★★ | 把网页内容组织成 RAG/微调语料 | 语料来源与许可要记录 |
| `firecrawl-knowledge-ingest` | ★★ | 把文档站/帮助中心导出为本地 Markdown/JSON | 与 `firecrawl-download` 相比偏文档门户 |
| `firecrawl-dashboard-reporting` | ★★ | 读公开或已登录的 dashboards/KPI/状态页 | 需登录态时先确认用户授权 |
| `firecrawl-demo-walkthrough` | ★★ | 走查注册/上手/定价/核心流程，产出 UX 报告 | 是产品体验走查，不是自动化测试 `firecrawl-qa` |
| `firecrawl-qa` | ★★ | 线上站点体检：坏链、表单、移动端、性能、控制台错误 | 只报告不改站点；修复走代码流程 |
| `firecrawl-seo-audit` | ★★ | 标题/meta/canonical/结构化数据/内链的 on-page 审计 | 不是排名预测工具 |
| `firecrawl-website-design-clone` | ★★★ | 把参考站点的视觉体系抽成 DESIGN.md / token / 配色字体 | 只提设计系统；复刻落地界面用 `impeccable` |
| `firecrawl-shop` | ★ | 按预算/偏好做购物对比与推荐 | 价格时效强，必须给来源；别自动下单 |
| `firecrawl-fantasy-sports` | ★ | 梦幻体育阵容/首发/交易决策 | 小众且强时效，非体育场景不加载 |

## 三、仅手动调用（6 个）

这 6 个带 `disable-model-invocation: true`，模型不会自动加载，需要用户自己输入 `/技能名`。它们不参与 `routing.json`。

| 技能 | 用途 | 建议 |
|---|---|---|
| `handoff` | 把当前对话压缩成交接文档，供下一个代理接续 | 长任务换人/换会话时用；文档写到临时目录 |
| `teach` | 用工作区作教学环境，分步教一个概念 | 想系统学新知识时手动调 |
| `to-spec` | 把当前对话/讨论整理成规格说明 | 计划进入实现前整理共识 |
| `to-tickets` | 把计划拆成可独立领取的工单 | 多代理并行前拆任务 |
| `wait-what` | 让代理重讲刚说过的内容，用更清楚的话说明上下文 | 解释太绕时用 |
| `setup-matt-pocock-skills` | 初始化 Matt Pocock 系列技能需要的文档/配置 | 仅在第一次配置这套工作流时用 |

## 四、宿主附带技能（28 个，不进入本仓库路由表）

这些技能由宿主或已装插件提供，不在 `~/.agents/skills` 目录里，也不是本仓库发布的文件。它们的加载规则归宿主/插件自己管；这里只做质量分级，方便知道「本机到底还有哪些能用的」。

### 工程方法与协作（superpowers 系列，15 个）

| 技能 | 分级 | 什么时候用 | 提醒 |
|---|---|---|---|
| `brainstorming` | ★★★ | 任何创造性工作之前：新功能、组件、行为改动、新项目 | 必须先过需求澄清与设计批准，再进入实现 |
| `writing-plans` | ★★★ | 设计批准后写可执行实现计划，交给没上下文的人照做 | 计划落到 `docs/superpowers/plans/`，小步 TDD |
| `executing-plans` | ★★★ | 按已写好的计划在当前会话里逐批实现、设检查点 | 单会话执行；没上下文子代理原则不同 |
| `subagent-driven-development` | ★★★ | 有多子代理时：每任务派实现者 + 两阶段审查 | 体量较大（76K），需要子代理工具；任务要拆到可独立验收 |
| `dispatching-parallel-agents` | ★★ | 2 个以上互不依赖的任务要同时查/改 | 写入范围必须互不重叠；有依赖就串行 |
| `test-driven-development` | ★★★ | 实现任何功能/修 bug 前：先写失败测试（RED），最小实现（GREEN），再重构 | 没有 TDD 就写代码算违背流程；测试框架按宿主 |
| `systematic-debugging` | ★★★ | 遇到任何 bug、测试失败、异常行为，先系统定位根因 | 不要凭猜修症状；四阶段根因分析 |
| `verification-before-completion` | ★★★ | 声称「完成/修好/测试通过」或开 PR 之前 | 必须实际跑验证命令并读输出；证据先于断言 |
| `requesting-code-review` | ★★ | 完成一个任务/大改动后主动请求评审（作者视角） | 与 `code-review`/`review` 的审查者视角互补 |
| `receiving-code-review` | ★★ | 收到评审反馈后逐条核实再改（接收者视角） | 不要盲从，也不要表演式同意；有疑问先澄清 |
| `using-git-worktrees` | ★★ | 开发前要隔离工作区，保护当前分支 | 需要 git worktree 支持；清理前确认改动已落 |
| `finishing-a-development-branch` | ★★★ | 开发完成、测试通过后决定怎么整合：合并/开 PR/清理 | 先验证；合并、推送、删分支要用户拍板 |
| `writing-skills` | ★★★ | 新建或修改技能，用 TDD 思路先写会失败的测试/压力场景 | 与 `writing-for-agents` 重叠：写「可被触发、可被验证」的技能优先 `writing-skills`；写 AGENTS.md 或调触发描述用 `writing-for-agents` |
| `using-superpowers` | ★★ | 第一次进入 superpowers 工作流时了解如何找技能与优先级 | 仅做入门说明，不必每次重复加载 |
| `diagnosing-superpowers` | ★ | superpowers 会话自己出问题（重复劳动、技能没触发、太贵）时诊断 | 维护排障用，日常任务不加载 |

### 其他宿主/插件附带（13 个）

| 技能 | 分级 | 什么时候用 | 提醒 |
|---|---|---|---|
| `archlens` | ★★★ | 确定性依赖分析：TS/JS/Python/Go/Rust 的依赖图、N 跳重构影响面、Tarjan 环检测、分层违规、死代码导出、5 步代码导览 | 与 `graphify` 区别：ArchLens 算确定的调用/依赖/风险分数；`graphify` 是通用知识图谱问答；画图用 `archify` |
| `blender-modeling` | ★★★ | Blender 建模交付：按参考图选形、白模、修改器、装配验收、QC、导出；覆盖 228 个建模 op | 体量巨大（10 文件/149K），只在 Blender 任务加载；纯概念建模或数据建模别误用 |
| `ppt-master` | ★★★ | 创建/重建设计可编辑的 PPTX：个人模板、品牌/版式、填装、美化 | 强制先加载 `ppt-master-env`；一次只选一条主路由（生成/美化互斥）；硬套模板/构建顺序别自创 |
| `ppt-master-env` | ★★ | `ppt-master` 的解释器与准备状态路由入口 | 任何 `ppt-master` 路由前先读；Windows 上 py launcher 未就绪时按它给的提示处理 |
| `ppt-create-template` | ★ | 新建/改写个人 PPT 母版与模板 | 只有做模板时才用；日常生成用 `ppt-master` |
| `office` | ★★★ | 创建、读取、编辑、校验 Word/Excel/PPT 文件；渲染 Office/PDF；转换与重算 | 与 `ppt-master` 区别：`office` 是通用文件处理；「从零做出可编辑的好看 deck」用 `ppt-master`；只读表格/改数据用 `office` |
| `computer-use` | ★★★ | 真的操作桌面应用/GUI（点、拖、截图、窗口） | 任何桌面自动化工具调用前必须先读；注意权限与隐私，能用 CLI/API 就别开 GUI |
| `official-plugins` | ★★★ | 回答本宿主「某功能怎么用/插件怎么装/有什么能力」；飞书、企业微信、钉钉、腾讯会议、Notion、腾讯文档、Linear 等连接器问题 | 是宿主功能问题入口，不是开发插件；纯开发问题看 `dsh-doc` |
| `dsh-doc` | ★★★ | 查本宿主自身的机制、设置、插件、Cordis API、工具/技能/预设设计 | 只给事实，不授予改文件权限；不要用于普通外部任务 |
| `personalized-pages` | ★★ | 想在这个应用里加一个个人页面/小工具/可复用的实时视图 | 先提提案，别直接改宿主源码 |
| `dsh-upgrade-plugin` | ★★ | 宿主升级后插件加载失败，需要修复/升级/兼容性检查 | 维护类，平时不用 |
| `dsh-market-install-card` | ★★ | 推荐市场插件时给用户一张可点击安装卡 | 只在推荐插件时加载 |
| `diagnose-windows-sandbox-acl` | ★★ | Windows 上沙箱意外拒绝访问：写/列目录失败，或平常可读路径读不了 | 只修被证实的 ACL 问题；预期内的沙箱拒绝不要修 |

## 五、重叠与取舍

- **写计划还是直接动手**：创意/功能设计 → `brainstorming`（宿主附带）；计划 → `writing-plans`；单会话执行 → `executing-plans`；有多子代理且任务可独立验收 → `subagent-driven-development`；任务互不依赖可并行 → `dispatching-parallel-agents`。不要一次把所有这些都加载。
- **规划评审四个入口**：想被追问 → `grilling`；四视角全流程一次拍板 → `autoplan`；战略/产品野心 → `plan-ceo-review`；工程落地风险 → `plan-eng-review`。它们都在 `routing.json` 里，按用户原话取最贴切的一到两条即可。
- **代码理解**：泛问「这个仓库/模块/文件什么关系」→ `graphify`；计算 N 跳影响面/循环依赖/分层违规 → `archlens`；想画架构/流程/ER/时序图 → `archify`（PR 改动图用 `archify-pr`）；要改模块接口 → `codebase-design`。
- **审查与交付**：评两轴（规范 vs 需求）→ `code-review`；上线前找 bug → `review`；作者请求评审 → `requesting-code-review`；处理反馈 → `receiving-code-review`；写 PR 文案 → `pr`；开/合并/发布 → `gstack-ship`。
- **视频**：从零做 HTML 视频 → `hyperframes`；迁移已有工程 → `remotion-to-hyperframes`；复刻已有片子 → `reverse-any-video`；按既有风格做新一集 → `style-sampling`；找现成组件 → `hyperframes-registry`；找素材 → `media-use`；把 Figma 搬进视频 → `figma`。
- **幻灯片/文档**：网页交互式现场演示 → `slideshow`；要 `.pptx`/母版/可编辑幻灯片 → `ppt-master`；通用 Word/Excel/PPT 文件操作 → `office`；本地文件转 Markdown → `firecrawl-parse`。
- **网页研究**：实时搜索/抓取 → `firecrawl-search`/`firecrawl-scrape`；站点 URL 清单 → `firecrawl-map`；整站/多页 → `firecrawl-crawl`；正式多角度报告 → `firecrawl-deep-research`；文献综述 → `firecrawl-research-papers`；市场/行业数字 → `firecrawl-market-research`；本地一手资料成文 → `research`。
- **设计**：改界面/体验/视觉体系 → `impeccable`；抽参考站设计系统 → `firecrawl-website-design-clone`；做图/架构图 → `archify`。
- **技能维护**：写/改技能 → 优先 `writing-skills`（宿主附带，TDD 验证）；写 AGENTS.md、调触发描述 → `writing-for-agents`；想看清本机到底有多少技能 → 回到 `xcskill-hub` 和本文件。

## 六、缺口、坑与建议

1. **可移植 78 个里没有 Word/Excel/PPT 文件处理技能**：表格/文档本体操作由宿主附带的 `office` 补位；`.pptx` 制作由 `ppt-master` 补位。若换到没有这些插件的宿主，涉及 Office 文件时只能退回到本地库/脚本，能力会下降。
2. **目录名与技能名不一致**：8 个 gstack 技能目录名带 `gstack-` 前缀，而调用名不带（如目录 `gstack-review` 的技能名是 `review`）；`gstack-ship` 与 `gstack-upgrade` 则两边一致。按「技能名」调用、按「目录」安装/更新，重命名目录前先查引用。
3. **`skills.md` 曾把宿主附带的 `brainstorming` 写成已安装可移植技能，同时漏了已安装的 `reverse-engineer-anything`**：本次已修正（`skills.md` 只列可移植 78 个，`brainstorming` 归入宿主附带，见本文件）。以本文件的 106 项口径为准。
4. **体量提示**：`graphify`（约 52K）、`reverse-engineer-anything`（约 39K）、`impeccable`（约 27MB/814 文件）、`ppt-master`（约 50MB/13000+ 文件）都很大。先路由，只加载需要的技能主文件，不要把整个目录读入上下文；需要细节再按引用按需读。
5. **Firecrawl 工作流类技能互相重叠**：`firecrawl-workflows` 是打包的场景入口，与 `firecrawl-seo-audit`、`firecrawl-qa`、`firecrawl-market-research` 等单点技能有覆盖重复。按「先用单点，流水线才用 workflows」取舍，不要一次全载。
6. **需要账号/密钥的能力**：Firecrawl 登录态、Figma、HeyGen 等第三方生成、`firecrawl-monitor` 通知、含登录 dashboard 的抓取都需要用户先明确授权并提供凭据；不要把凭据写进仓库或对话。
7. **升级维护**：Firecrawl 技能随 `firecrawl-cli` 更新；gstack 系列有 `gstack-upgrade`；宿主插件自带更新通道。本仓库只锁定 `curated.md` 的盘点日期和路由规则，不锁上游版本。
8. **可重跑的盘点**：在本仓库运行 `npm run audit:skills`（可加 `--json`、`--extra-root DIR` 一并扫描宿主/插件技能目录）会扫描本机技能目录，对照 `routing.json`、`skills.md` 和本文件，报告缺失条目、未路由技能、目录/名称不一致与未安装但被路由的目标。

## 七、维护

- 新增/移除本机技能后：先跑 `npm run audit:skills` 看缺口 → 更新本文件与 `skills.md` → 需要自动路由时补 `routing.json` 规则（每条至少一个自测示例能路由回自己）→ 跑 `npm run validate:skills`、`npm test`、`npm run build:guide`。
- 本文件只描述清单与取舍，不复制各技能正文；技能具体步骤以对应 `SKILL.md` 为准。
