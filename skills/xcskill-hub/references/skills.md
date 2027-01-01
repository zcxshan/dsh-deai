# 技能逐个说明

本清单覆盖可移植的 **78 个技能**：41 个通用技能（含 `xcskill-hub` 自身与 `de-ai-flavor`）+ 37 个 Firecrawl 官方技能。
所有技能都装在 `~/.agents/skills/<目录>`；`name` 与目录名不一致时在条目里注明「目录名」。
标「仅手动」的 6 个技能带 `disable-model-invocation: true`，模型不会自动加载（也不在 `routing.json` 的路由目标里），需要用户自己输入 `/技能名` 调用。
按质量与常用度分级、连同宿主附带的 28 个技能一起整理的完整口径见 `curated.md`（合计 106 个）；本文件只做逐个说明。

## 一、总入口与元技能

### xcskill-hub
- 作用：技能与工具的自动路由总入口；读规则、给出应先加载哪些技能、列出全部已装技能与能力边界。
- 何时用：任何非平凡任务开始时；用户问「装了哪些技能」「该用哪个技能」「某个技能怎么用」。
- 备注：本仓库自带，`name` = `xcskill-hub`；规则数据在 `references/routing.json`，本文件是人工可读的技能清单。

## 二、规划、决策与评审

### grilling
- 作用：用一轮轮追问压力测试一个计划、决定或想法，逼出模糊点与取舍。
- 何时用：用户说「拷问我」「grill me」「帮我用拷问的方式检验这个方案」。

### autoplan
- 作用：一次跑完 CEO、设计、工程、DX 四个视角的评审，再让另一个模型读一遍，给出一个可拍板的计划。
- 何时用：用户说「autoplan」「帮我审一下计划」「帮我做决定」「把该决定的都定了」；对代码 diff 的评审用 `code-review` / `review`。

### plan-ceo-review
- 作用：以 CEO/创始人视角重审计划：重新定义问题、找 10 星产品、挑战前提、按四种模式扩/守/减范围。
- 何时用：用户说「想大一点」「战略评审」「重新想」「这个规划够不够有野心」。

### plan-eng-review
- 作用：在开工前把工程计划审到可执行：对照代码找遗漏（已有数据、并行运行、半失败步骤）并补齐。
- 何时用：用户说「技术评审」「审一下工程方案」「这个计划能落地吗」；口头简称 tech review。

### office-hours
- 作用：YC Office Hours 式提问：创业模式用六个逼问检验需求与切入点；Builder 模式做副业/开源点子与设计文档。
- 何时用：用户说「我有个想法」「帮我推敲这个产品」「office hours」。

### prototype
- 作用：快速做一个可丢弃的原型，回答设计问题或验证状态模型、逻辑、界面手感。
- 何时用：需求里存在「先试一下才知道」的不确定点，且不需要保留代码。

## 三、架构、领域与代码理解

### codebase-design
- 作用：深模块设计的共同词汇：接口与实现的深度、信息隐藏、可测试性、接缝位置、AI/代理可导航性。
- 何时用：讨论模块接口怎么设计、哪里该加抽象/接缝、怎么让代码更好测。

### domain-modeling
- 作用：建立并打磨项目的领域模型：术语表、通用语言、边界与 ADR。
- 何时用：讨论代码库术语、要写或改 GLOSSARY.md、要记录设计决策。

### graphify
- 作用：把代码库、文档、论文、图片、视频变成持久的知识图谱（社群、枢纽节点、查询、路径解释）。
- 何时用：任何关于代码库结构、架构、文件关系或项目内容的问题，尤其当 `graphify-out/` 已存在时。

### archify
- 作用：把需求、Mermaid、代码或架构流程画成可交付的架构/流程/时序/生命周期/ERD/类/树/时间线图，输出独立 HTML 并支持图片、SVG、WebM 导出。
- 何时用：需要把复杂结构讲清楚、画出来给人看时。

### archify-pr
- 作用：把 git 分支变更、diff、GitHub PR / GitLab MR 讲成架构、流程、时序、ERD 或生命周期图，默认产出本地包。
- 何时用：解释一次变更、评审一个 PR/MR 的影响面与流程。

### reverse-engineer-anything
- 作用：用 REA 对原生、托管、Electron/JavaScript、打包产物、固件与浏览器目标做逆向：用产物证据解释功能、比较版本、反编译代码；也可从实机或抓包构建 AgentEnv 环境包。
- 何时用：用户说「逆向分析」「反编译」「分析这个 exe/apk/固件/二进制」「对比两个版本」「看看这个产物实现了什么」；普通源码仓库架构分析不要用它。
- 备注：体量较大（约 39K），只在逆向类任务加载；需要具体工具能力时再按技能说明读引用。

## 四、代码审查与交付流程

### code-review
- 作用：从一个固定基点（提交、分支、标签或 merge-base）切入，并行做「规范（代码是否遵守仓库标准）」与「规格（是否满足来源 issue/规格）」两轴审查，并排汇报。
- 何时用：用户要评审分支、PR、进行中的改动，或说「review since X」。

### review
- 作用：在改动落地前做 diff 预审（本地改动、分支或 PR），专找能过 CI 却会在线上出问题的 bug。
- 何时用：用户说「review 这个 PR」「看看我的 diff」「改完了把关一下」。
- 备注：目录名 `gstack-review`。

### gstack-ship
- 作用：一键交付：开或更新 PR、按要求合并、查看上线后的站点；也处理「推 main」「建 PR」「open a pull request」。
- 何时用：用户说「ship」「ship it」「push to main」「代码可以了」「帮我提 PR」。
- 备注：目录名与 `name` 相同。

### gstack-upgrade
- 作用：把已装工具升级到最新版（识别全局/内置安装并执行升级，展示更新内容）。
- 何时用：用户说「升级工具」「upgrade gstack」「g stack upgrade」。

### freeze
- 作用：把本次会话的文件编辑限制在指定目录内，防止误改无关文件。
- 何时用：调试或小改动时想锁住编辑范围。

### unfreeze
- 作用：解除 `freeze` 设置的边界，恢复对全部目录的编辑。
- 何时用：用户说「解冻」「允许改所有目录」「解除编辑限制」。

### captain
- 作用：运行一组编程 agent（`/crew`）：一名 Captain 在每日花费上限内拉起工人，每个工人各自落自己的改动。
- 何时用：用户说「run the crew」「搭一个 captain」「让多个 agent 并行干活」。

## 五、前端与界面设计

### impeccable
- 作用：设计、改版、审阅、打磨与增强前端界面（网站、落地页、仪表盘、产品 UI、组件、表单、设置、空状态、引导流程及 iOS/Android 界面），覆盖 UX 评审、信息层级、排版、配色、动效、可访问性与响应式。
- 何时用：用户要「把这个网页做得更高级」「界面美化」「改版」「设计评审」「DESIGN.md / 设计 token」。

## 六、视频、演示与媒体

### hyperframes
- 作用：用 HTML 制作、编辑、动画化并渲染任意视频（HyperFrames）；含发布片、讲解片、音乐视频、图表、地图、竖版短片、标题卡、字幕与叠加层。动手前先读它，遵守渲染契约。
- 何时用：任何「做一个视频」「渲染一下」「加字幕/动效」的需求。

### hyperframes-cli
- 作用：HyperFrames 命令行手册：脚手架、检查帧、编辑时间线、预览、渲染、分享与项目历史，以及读 JSON 与从失败中恢复。
- 何时用：调用或排查 `hyperframes` CLI 时。

### hyperframes-registry
- 作用：约 450 个现成的 HyperFrames 方块与组件（转场、叠加层、标题、动效字、字幕、图表、地图、3D、摄影机运动），以可编辑源码安装。
- 何时用：要用任何已有名字的视觉效果，或执行 `hyperframes add` 与查看 catalog；目录名 = `hyperframes-registry`。

### slideshow
- 作用：把 HTML 工程变成可现场演示的幻灯片（逐步显现、分支热区、讲者模式、讲者备注），由 `hyperframes present` 或现有页面驱动。
- 何时用：用户要「做一套能演示的幻灯」「现场讲」「pitch deck 演示版」。

### reverse-any-video
- 作用：把任意视频文件重建成可编辑的 HyperFrames 工程（动效、口播、实拍、AI 生成素材），逐帧对照原片校验；也含「复刻这个视频」「照着这个视频做一个」。
- 何时用：用户给了一个视频要照着做或要可编辑工程时。

### style-sampling
- 作用：学会一种已经验证过的视频风格，并用它做一期新内容：拼贴讲解、金融讲解、动画科学讲解、3D 品牌讲解、3D 真案讲解。
- 何时用：用户说「用这个风格做一期」「模仿这种风格讲 X」；要复刻整支视频用 `reverse-any-video`。

### remotion-to-hyperframes
- 作用：把现有视频代码或素材迁入 HyperFrames 并逐帧对照原片验证：Remotion 优先，也支持 Motion Canvas、Lottie、Three.js、p5.js、canvas、HTML/CSS 动画、Manim、After Effects、Blender。
- 何时用：用户已有 Remotion/其他工具的视频工程，想迁移或复用。

### figma
- 作用：把 Figma 的设计资产（标注、品牌 token、组件、分镜帧）带进 HyperFrames 视频，作为重构后的动效使用。
- 何时用：用户想用 Figma 的设计稿、品牌、logo 做视频；只发一个 figma.com 链接不算。

### media-use
- 作用：为 HyperFrames 视频获取或制作素材：音乐、音效、图片、图标、logo、配音、头像、生成视频、转写、抠图、调色；也处理素材偏暗、发灰、需要风格化的画面。
- 何时用：视频缺素材、或素材要加工处理时。

### agent-wrapped
- 作用：用本地 agent 历史、记忆或给定笔记做一支个人年度回顾（Wrapped）视频；含 Claude Wrapped、Claude Code Wrapped、Codex Wrapped 等可编辑 HyperFrames 视频。
- 何时用：用户要「做一个我的年度回顾视频」「agent wrapped」。

## 七、研究、写作与文档

### research
- 作用：针对一个问题查高可信一手来源，把发现写成仓库里的 Markdown 研究报告。
- 何时用：用户想调研某个话题、找文档或 API 事实、需要有人把阅读工作做掉。

### writing-for-agents
- 作用：写给人机的文档：技能（SKILL.md）、AGENTS.md、CLAUDE.md 的写法与校验。
- 何时用：新建或修改技能、修改 AGENTS.md/CLAUDE.md、想让文档更容易被 agent 正确触发与遵循。

### de-ai-flavor
- 作用：去掉文本的 AI 味：先扫描套话、空泛抽象、对举排比、段尾升华、公式化结构，再从结构 → 节奏 → 用词改写并复扫验证。自带 `node <技能目录>/lib/cli.js scan|fix|rewrite`，也可直接引用 `scripts/scan.mjs`。
- 何时用：用户说「去 AI 味」「humanize」「这段话太机器味」「改得像人写的」。
- 备注：目录名 `de-ai-flavor`；本仓库自带；其扫描库与仓库内随附的插件包共用同一份源码，由同步脚本保持一致。

### pr
- 作用：写 PR 描述。
- 何时用：准备提交 pull request、需要生成 PR 正文时。

## 八、仅手动调用（6 个）

以下技能 `disable-model-invocation: true`，模型不会也不该自动加载，只能由用户输入 `/技能名` 触发。

### handoff
- 作用：把当前对话压缩成交接文档，供另一个 agent 接手。
- 何时用：用户输入 `/handoff`。

### setup-matt-pocock-skills
- 作用：首次使用工程类技能前，为仓库配置 issue 跟踪器、分诊标签词汇与领域文档布局。
- 何时用：用户输入 `/setup-matt-pocock-skills`。

### teach
- 作用：在工作区里教用户一个新技能或新概念。
- 何时用：用户输入 `/teach`。

### to-spec
- 作用：把当前对话整理成规格并发布到项目的 issue 跟踪器（不做访谈，只做归纳）。
- 何时用：用户输入 `/to-spec`。

### to-tickets
- 作用：把计划、规格或当前对话拆成一组带阻塞边的「曳光弹」工单，发布到已配置的跟踪器。
- 何时用：用户输入 `/to-tickets`。

### wait-what
- 作用：叫停并让上一段话重新讲一遍——「刚才那句没听懂/没落地」。
- 何时用：用户输入 `/wait-what`。

## 九、Firecrawl 系列（37 个）

Firecrawl 官方技能，由 `firecrawl setup <group> -y -g` 安装（core / build / workflows 三组），大多通过 `firecrawl` CLI 执行；需要 `FIRECRAWL_API_KEY` 的技能已在各条注明。

### firecrawl
- 作用：任意实时网页任务的总入口：搜索网页、阅读或提取页面、采集来源、发现站点 URL、批量提取、下载整站、变更提醒，以及需要点击/登录的页面。
- 何时用：网页上的研究、抓取、爬取、监控任务；本地文件改走 `firecrawl-parse`；美国法律或监管问题用 gov 类工具；论文用 `firecrawl-research-index`；库、API、报错或 bug 问题用 `firecrawl-developer-index`。
- 备注：需要 `FIRECRAWL_API_KEY`（无密钥时 `firecrawl scrape` 有免费额度）。

### firecrawl-parse
- 作用：把本地文件（PDF、DOCX、XLSX、HTML 等）转成 Markdown，或就文件内容回答问题。
- 何时用：输入是本地文件路径而不是网址时。

### firecrawl-developer-index
- 作用：检索最新的开发文档、发布说明、API 参考与公开仓库 issue，覆盖库、框架、SDK、API 与 CLI 工具（`firecrawl developer`）。
- 何时用：用户提到版本号、正在升级、贴了某库或工具的报错、问某库/API 怎么用、怎么配置或迁移。

### firecrawl-build
- 作用：把 Firecrawl 集成进产品代码，让功能在代码里获得网页数据：网页搜索、实时搜索结果、页面抓取、结构化提取或浏览器交互。
- 何时用：要在应用里写需要网页数据的代码（搜索、抓取、爬取、交互），即使用户没提 Firecrawl。需要 `FIRECRAWL_API_KEY`。

### firecrawl-build-scrape
- 作用：在产品代码里集成 Firecrawl `/scrape`，用于单页提取（Markdown、HTML、链接、截图、元数据、结构化页面输出）。
- 何时用：应用已有 URL、只需要页面级输出时。

### firecrawl-build-search
- 作用：在产品代码里集成 Firecrawl `/search`，用于先发现再提取、或需要搜索并附带结果内容的场景。
- 何时用：功能从查询开始而不是从 URL 开始时。

### firecrawl-build-interact
- 作用：在产品代码里集成 Firecrawl `/interact`，用于动态页面与浏览器动作：点击、填表、翻页、登录态流程等 `/scrape` 做不了的多步交互。
- 何时用：抓取之后还需要在页面上操作时。

### firecrawl-build-onboarding
- 作用：为项目接入 Firecrawl 凭据与 SDK：`FIRECRAWL_API_KEY`、写 `.env`、选择首个 SDK 与查文档；自带浏览器授权流程。
- 何时用：应用需要 `FIRECRAWL_API_KEY`、要给项目配 Firecrawl 认证或做首次接入准备时。

### firecrawl-search
- 作用：用查询找网页来源（带相关页面摘录，可选整页内容），并发现工作流、数据 API 与索引。
- 何时用：网页研究或寻找结构化记录、列表、转写与数据集；支持语义工具发现与渐进式目录浏览。

### firecrawl-scrape
- 作用：阅读已知网页，或执行已发现的工作流/数据提供方能力（现成的爬取方案与结构化结果）。
- 何时用：已经知道 URL 或已选定工具，只要页面内容或结构化结果时。

### firecrawl-map
- 作用：发现并列出站点 URL，可带搜索过滤。
- 何时用：用户说「把站点地图列出来」「找某内容的 URL」，知道站点但不知道具体页面或想看站点结构。

### firecrawl-crawl
- 作用：从一个站点或一个栏目批量提取多页内容。
- 何时用：用户说「crawl」「整个站点」「某目录下全部内容」或内容跨多个链接页面时。

### firecrawl-download
- 作用：把站点或栏目保存成本地文件（Markdown、截图）。
- 何时用：用户说「把站点下载下来」「离线文档」「本地留一份参考」。

### firecrawl-interact
- 作用：在抓取到的页面上驱动真实浏览器：点击、填表、登录、翻页、无限滚动。
- 何时用：内容需要交互才能出现，或者一次抓取失败/内容不完整时。

### firecrawl-monitor
- 作用：按 webhook/邮件在网页变化时告警：对已知 URL 周期检查，或对整网做查询+目标式监测。
- 何时用：用户说「监控/盯着/有变化就提醒我」；重复的一次性抓取不如用它。

### firecrawl-agent
- 作用：自主在网站上导航并跨页提取结构化数据。
- 何时用：任务需要多步导航，且没有现成的工作流或数据提供方覆盖。

### firecrawl-alexandria
- 作用：通过现成的工作流、数据 API 与索引，找直达结构化数据的捷径。
- 何时用：用户说「有没有现成的」「能不能直接拿到结构化数据」；先按搜索技能发现并检查工具，再用抓取技能执行。

### firecrawl-workflows
- 作用：按主题运行成套 Firecrawl 工作流，直接产出有来源依据的结果或交付物：研究、文档查询、SEO 审计、QA、线索发现与补充、商务联系人、当前职位、梦幻体育决策、品牌素材、知识库、网站设计系统。
- 何时用：用户要的是某个工作流的结论或交付物，而不是原始抓取。

### firecrawl-deep-research
- 作用：产出密集、带引用的深度分析报告：执行摘要、多角度发现、反方观点、开放问题与完整来源。
- 何时用：用户需要严谨综合的复杂主题分析（科学、技术、商业、市场分析），且要正式书面报告；不适合产品推荐清单、Top N 列表、快速查询或「了解一下 X」。

### firecrawl-market-research
- 作用：用 Firecrawl 做市场与公司研究，给出当前有引用的事实：市场规模、增长、趋势、财务与财报。
- 何时用：用户要市场研究、行业概览、按数字比较公司。

### firecrawl-competitive-intel
- 作用：用 Firecrawl 追踪竞品定价、功能、更新日志、仪表盘与产品变化。
- 何时用：周期性竞品情报、定价档位提取、功能变化跟踪或结构化竞品预警。

### firecrawl-research-index
- 作用：用语义搜索、语义/结构扩展与正文核验，在 Firecrawl 的论文索引里找能回答研究问题的论文（索引以生物医学与生命科学居多：PubMed、bioRxiv、medRxiv，另含 arXiv 的 CS、物理、数学预印本）。
- 何时用：任何文献检索与论文获取任务，包括临床、生物医学、药物、基因、疾病与生命科学问题。

### firecrawl-research-papers
- 作用：用 Firecrawl Research 查找并综合研究论文、白皮书、PDF、技术报告与学术来源（语义论文搜索、相关论文扩展、正文核验）。
- 何时用：用户要文献综述、系统综述、调研、论文摘要、研究全景或带来源的综合。

### firecrawl-lead-gen
- 作用：用 Firecrawl Alexandria 人与公司数据找并筛选潜在客户：按角色、资历、公司、行业、规模、地区、技术、目标客户等条件产出排序且带来源的表格或 CSV；也能从用户指定的数据库或目录提取线索、只保留新匹配。
- 何时用：用户要线索名单、潜客、目标客户、要联系的人。

### firecrawl-lead-research
- 作用：用 Firecrawl Alexandria 补充并研究用户点名或提供的个人与公司：人物背景、职业档案 URL 查验、是否仍在任、表格缺失列、公司 firmographics（行业、人数、融资、地点）与会前简报。
- 何时用：请求涉及具体人物或公司，即使没说「补充/查询」——因为职位、人数、融资等变化很快。

### firecrawl-business-contacts
- 作用：查找公司公开的商务联系方式：媒体、销售、合作与支持邮箱、公开商务电话与官方联系表单，来源是公司自己的网站。
- 何时用：用户问怎么联系某公司，或要公开商务邮箱、电话、合作与销售联系人。

### firecrawl-company-directories
- 作用：从任何列出公司的页面或站点批量提取结构化公司列表：加速器批次、VC 组合、会员与赞助商名单、市场与应用目录、YC、Crunchbase、Product Hunt、G2。
- 何时用：用户要这些公司组成 CSV、JSON、可直接进 CRM 的列表或研究表格，即使没明说要抓取。

### firecrawl-job-postings
- 作用：在雇主招聘页与招聘板上找当前职位。
- 何时用：用户问「谁在招」「哪有远程/本地岗位」「有什么适合我的岗位」，或要按角色、经验、技能、薪资偏好匹配的职位。

### firecrawl-fantasy-sports
- 作用：用最新球员新闻、出场与对位数据帮助幻想体育玩家做首发/替补、弃权与交易、选秀与保留决策。
- 何时用：用户问选谁、弃谁、交易、填补阵容，即使只是泛泛的体育研究请求。只覆盖幻想体育，不含普通比分、博彩与改阵容。

### firecrawl-knowledge-base
- 作用：用 Firecrawl 把网页内容建成知识库：本地参考文档、RAG 分块、微调数据集、文档镜像、主题语料、按来源组织成 LLM 友好的 Markdown。
- 何时用：用户要基于网页内容做本地知识库或资料集。

### firecrawl-knowledge-ingest
- 作用：用 Firecrawl 浏览器把文档门户、帮助中心、API 参考站导出为本地 Markdown 或 JSON，包括需要 JS 渲染、折叠导航或分页的页面。
- 何时用：用户要把文档站、帮助中心或支持知识库保存为文件，即使没明说要抓取。

### firecrawl-dashboard-reporting
- 作用：用 Firecrawl 浏览器读取网页仪表盘指标：公开统计、状态与透明度页，以及用户已登录的分析工具。
- 何时用：用户要仪表盘、KPI 或图表变成报告、摘要或按日期区间的表格，即使没明说要抓取。

### firecrawl-demo-walkthrough
- 作用：用 Firecrawl 浏览器走查一个产品的关键流程，产出结构化 UX/产品走查报告。
- 何时用：注册、引导、定价、文档、仪表盘、产品演示准备、UX 拆解与首次体验分析。

### firecrawl-qa
- 作用：用 Firecrawl 浏览器测试线上网站并撰写问题报告：链接、表单、移动端布局、性能与控制台错误。
- 何时用：上线前检查、找 bug、确认已部署站点是否正常。

### firecrawl-seo-audit
- 作用：检查网站标题、元描述、标题层级、canonical、结构化数据与内链，找页面与技术的 SEO 问题。
- 何时用：SEO 审计、页面源码检查、死链评审、按目标关键字对比页面，即使没明说要抓取。不含泛泛的 SEO 科普、纯文案写作与功能测试。

### firecrawl-website-design-clone
- 作用：把现有网站的视觉系统提炼成 DESIGN.md，或收集其现有 logo、配色、字体与首页文案用于文档。
- 何时用：基于参考站做 UI 实现、记录设计模式、让演示稿对齐某公司官网；不负责发明新品牌或品牌定位。

### firecrawl-shop
- 作用：用 Firecrawl 跨零售商与评测网站研究产品，并在用户预算与偏好内推荐买什么。
- 何时用：用户要对比产品、查当前价格与来源再决定购买；只有用户明确要求且已有登录态浏览器档案时才加购物车。

## 维护提示

- 新增或删除已装技能后同步更新本文件与 `references/routing.json`，再跑 `node scripts/route.mjs --list` 与 `npm test`。
- Firecrawl 技能由官方 `firecrawl setup` 安装，升级后描述若变化，按新描述更新对应条目即可。
- `routing.json` 的 `load` 必须是本文件中的技能名；本文件列出的技能也应在 `~/.agents/skills/` 中存在对应目录（本仓库自带的 `xcskill-hub` 与 `de-ai-flavor` 经 `scripts/` 同步脚本安装）。
