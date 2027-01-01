---
name: xcskill-hub
description: XCSkill Hub——可移植技能集合的总入口与自动路由器。任何非平凡任务开始前先读本技能：用 scripts/route.mjs 把用户原话匹配到最合适的已装技能并给出加载顺序；也用于回答「我装了哪些技能」「该用哪个技能」「某个技能怎么用」。覆盖规划与评审、前端设计、视频与 HyperFrames、论文与文献、逆向工程、Firecrawl 网页抓取等 78 个可移植技能，并整理 PPT、Blender、TDD、系统排查等宿主附带技能。Use when asked which skills are installed, how to use one of them, or when a task may match an installed skill.
---

# XCSkill Hub

XCSkill Hub 是一个可移植的技能集合（monorepo）与路由入口。它自己不执行用户任务，只负责三件事：

1. **路由**：把用户的任务原话匹配到最合适的已装技能，并给出加载顺序。
2. **清单与精选**：列出可移植的 78 个技能（41 个通用 + 37 个 Firecrawl 官方技能），并在 `references/curated.md` 里连同宿主附带的 28 个技能一起分级、说明取舍（合计 106 个）。
3. **组合**：给跨技能的工作流（计划 → 实现 → 评审 → 交付、调研 → 写作 → 出图等）。

可移植技能装在 `~/.agents/skills/<name>/SKILL.md`，遵循通用 agent skill 约定（frontmatter 含 `name`、`description`，可选 `disable-model-invocation`）。宿主附带技能由宿主或插件提供，能否加载取决于实际环境；路由表里有指向它们的规则。

## 开始：先路由

对任何非平凡任务（写功能、改网页、做视频、查文献、抓网页、做评审、做规划、逆向分析……），在动手前先运行路由：

```bash
node "$HOME/.agents/skills/xcskill-hub/scripts/route.mjs" "<用户任务原话>"
```

Windows PowerShell：

```powershell
node "$env:USERPROFILE\.agents\skills\xcskill-hub\scripts\route.mjs" "<用户任务原话>"
```

常用参数：`--top N`（最多列 N 条，默认 5，上限 50）、`--json`（给脚本/二次处理，含 `confidence` 与每条命中的强度/关键词权重）、`--list`（列出全部规则 id 与要加载的技能）、`--help`。没有任何命中时退出码为 1。

`routing.json` 的路径是相对 `route.mjs` 的；在仓库里也可直接运行 `node skills/xcskill-hub/scripts/route.mjs "<任务>"`。

### 读输出

- `判定：高/中/低置信度`：看第一名与第二名的分差。高分差大（第一名 ≥4 分且领先 ≥2 分）为高置信度；领先 ≥1 或第一名 ≥4 分为中置信度；否则低置信度。高置信度直接按第 1 项执行，中/低置信度先对照标题，必要时补一句任务描述再路由。
- `排名（分数 = 强信号×4 + 稀有度加权关键词）`：先把任务原话做全半角、大小写与空白归一（`PDF` 与 `pdf`、中英文间有无空格都等价）；`exclude` 命中的任务直接排除该规则；关键词按稀有度加权（只在 1 条规则里出现 ×1，2 条 ×0.8，3–4 条 ×0.6，5–8 条 ×0.4，更多 ×0.25），并过滤 `stopwords` 里的常用泛词（如「设计」「优化」「文件」「生成」）。只有 1 个弱关键词命中且该词极常见时，单靠它不会触发规则。排序依次为分数、特异常度（更长、更稀有的强信号与关键词更高）、`priority`（大者在前）、`id`。JSON 里 `strong`/`keywords` 只保留真正命中的词。
- `命中：` 列出命中的强触发词与关键词（关键词带权重）。
- `先加载（按序）：a → b`：要依次读取的技能名；顺序有讲究（先总入口或总方法，再专项技能）。若显示 `（无需加载，直接处理）`，说明这一步不需要技能，直接作答即可。
- `备选：当出现 [...] 时 → 技能名（说明）`：只在命中括号里的条件时才改用备选技能，否则按主结果执行。
- 没有命中时输出固定提示：不编造技能名，查看 `references/skills.md` 或 `references/curated.md` 人工匹配，或问用户要哪个能力。

### 拿到结果后

1. 用你的技能加载方式读取排名第 1 的技能的 `SKILL.md`（全文），按其指示执行。
2. 还有第 2、3 个时依次读取；若前一个技能已经把任务做完或给出明确不适用，可停止。
3. 若命中 0 条、低置信度且第 1 项明显不贴切、或语义与命中标题不符：把任务改写得更具体（补上对象/动作/场景，如「把 PDF 转成 Markdown」「把代码提交并推送」）再路由一次；仍不行就打开 `references/skills.md` 或 `references/curated.md` 按目录人工找，或向用户说明「没有匹配到已装技能」并问用户想用哪个。

### 例子

- 「帮我把这个网页做得更高级一点」→ 命中 `web_design` 规则 → 先加载 `impeccable`。
- 「帮我把这段文字去 AI 味」→ 命中 `de_ai` 规则 → 先加载 `de-ai-flavor`。
- 「帮我调研这个市场的规模」→ 命中 `firecrawl_market_research` 规则 → 先加载 `firecrawl-market-research`。
- 「帮我给 Python 库升级后报的错查下原因」→ 命中 `firecrawl_developer_index` 规则 → 先加载 `firecrawl-developer-index`。
- 「帮我做一份季度汇报的 PPT」→ 命中 `ppt_master` 规则 → 先加载 `ppt-master`（按它的要求先过环境入口，再选一条主路由）。
- 「测试挂了，帮我系统排查一下原因」→ 命中 `dev_debug` 规则 → 先加载 `systematic-debugging`。
- 「改完了，声称完成之前先验证一下」→ 命中 `dev_verify` 规则 → 先加载 `verification-before-completion`。
- 「我最近是不是装了很多技能？」→ `xcskill_hub` 规则 → 本技能，按下方清单回答。
- 「把这段代码提交并推送」→ `gstack_ship` 规则 → 先加载 `gstack-ship`。
- 「帮我把这个 PDF 转成 Markdown」→ `firecrawl_parse` 规则 → 先加载 `firecrawl-parse`。

## 全部技能（78）

完整一行说明、触发条件与备注在 `references/skills.md`；人工分级、精选理由、重叠取舍与缺口在 `references/curated.md`；跨技能流程在 `references/workflows.md`。路由规则在 `references/routing.json`。以下为可移植 78 个的速查（括号内为目录名与 `name` 不同者）：

**入口与规划（7）**：`xcskill-hub`（本技能）、`grilling`、`autoplan`、`plan-ceo-review`、`plan-eng-review`、`office-hours`、`prototype`。

**架构、领域与代码理解（6）**：`codebase-design`、`domain-modeling`、`graphify`、`archify`、`archify-pr`、`reverse-engineer-anything`。

**审查、交付与流程（8）**：`code-review`、`review`（目录 `gstack-review`）、`gstack-ship`、`gstack-upgrade`、`freeze`（目录 `gstack-freeze`）、`unfreeze`（目录 `gstack-unfreeze`）、`captain`（目录 `gstack-captain`）、`pr`。

**前端设计（1）**：`impeccable`。

**视频与媒体（10）**：`hyperframes`、`hyperframes-cli`、`hyperframes-registry`、`slideshow`、`reverse-any-video`、`style-sampling`、`remotion-to-hyperframes`、`figma`、`media-use`、`agent-wrapped`。

**研究、写作与去 AI 味（3）**：`research`、`writing-for-agents`、`de-ai-flavor`。

**仅手动调用（6）**：`handoff`、`setup-matt-pocock-skills`、`teach`、`to-spec`、`to-tickets`、`wait-what`。它们带 `disable-model-invocation: true`，模型不会自动加载，也不在路由目标里；用户需要时请让用户自己输入 `/技能名`。

**Firecrawl 官方技能（37）**：

- 核心入口：`firecrawl`（实时网页任务总入口）、`firecrawl-parse`（本地文件转 Markdown 或问答）、`firecrawl-developer-index`（查最新库/API/版本文档与 issue）。
- 产品代码集成：`firecrawl-build` 及其子件 `firecrawl-build-scrape`、`firecrawl-build-search`、`firecrawl-build-interact`、`firecrawl-build-onboarding`。
- 抓取与浏览器：`firecrawl-search`、`firecrawl-scrape`、`firecrawl-map`、`firecrawl-crawl`、`firecrawl-download`、`firecrawl-interact`、`firecrawl-monitor`、`firecrawl-agent`、`firecrawl-alexandria`、`firecrawl-workflows`。
- 研究与商业：`firecrawl-deep-research`、`firecrawl-market-research`、`firecrawl-competitive-intel`、`firecrawl-research-index`、`firecrawl-research-papers`、`firecrawl-lead-gen`、`firecrawl-lead-research`、`firecrawl-business-contacts`、`firecrawl-company-directories`、`firecrawl-job-postings`、`firecrawl-fantasy-sports`。
- 内容与质量：`firecrawl-knowledge-base`、`firecrawl-knowledge-ingest`、`firecrawl-dashboard-reporting`、`firecrawl-demo-walkthrough`、`firecrawl-qa`、`firecrawl-seo-audit`、`firecrawl-website-design-clone`、`firecrawl-shop`。

**宿主附带技能（28 个，不在这 78 个里）**：工程方法 15 个（superpowers 系列，如 `brainstorming`、`writing-plans`、`executing-plans`、`test-driven-development`、`systematic-debugging`、`verification-before-completion`、`finishing-a-development-branch`）和其他宿主/插件附带 13 个（如 `ppt-master`、`ppt-master-env`、`blender-modeling`、`archlens`、`office`、`computer-use`）。完整名单、分级与取舍见 `references/curated.md`；是否可用取决于当前宿主是否已提供。

## 边界与原则

- **只路由技能**：本技能不维护插件、斜杠命令、工具或 MCP 清单，也不声称用户环境里有什么工具。用户问「装了哪些插件 / 某个工具」时如实说明这里只能查技能，必要时请用户在自己的环境里确认。
- **路由是建议，不是授权**：技能里需要密钥、账号、付费、发布或合并等动作时，先向用户说明并拿到同意。Firecrawl 云端能力需要 `FIRECRAWL_API_KEY`（无密钥时基础抓取有免费额度）；不确认就不要替用户开通或付费。
- **不编造**：技能名、插件名、工具名都以本仓库与已装环境为准；找不到就明说「没有对应技能」。
- **手动技能不代加载**：6 个手动技能需要用户自己输入 `/技能名`。
- **保持内容中立**：`SKILL.md`、路由规则与技能说明只描述技能与用法，不绑定任何特定宿主或产品；`references/curated.md` 的宿主附带清单是明确标注的本机盘点，会点名宿主技能名；宿主特有的能力与限制仍以宿主自身的文档为准。

## 维护

- 新增技能：`node scripts/new-skill.mjs <name> "<一句话描述>"` 生成骨架（`name` 必须等于目录名，`description` 写清作用与触发条件）；把技能放进 `skills/<name>/`，需要同步到本机时跑 `npm run sync:skill`。
- 改路由规则：只改 `skills/xcskill-hub/references/routing.json`。每条规则的字段：`id`（唯一）、`title`（中文名）、`priority`（同分时**越大越优先**）、`strong`（强触发短语，命中 +4 且不受 stopwords 影响，尽量写完整短语与常见口语变体）、`keywords`（弱触发词，按稀有度加权；不要放「设计」「文件」「优化」「代码」这类几乎每条任务都有的词，它们归入顶层 `stopwords`）、`exclude`（可选，命中其中任一项就排除该规则；支持普通子串或 `re:` 开头的正则）、`load`（按顺序要加载的技能名数组）、`note`（适用/不适用条件）、`examples`（用户会怎么说的回归样例）、`alternatives`（可选，出现某条件时改加载什么技能及说明）；`examples` 一律应被本规则自身命中。顶层 `stopwords` 是只对 `keywords` 生效的泛词黑名单；`exclude` 给易冲突规则做精确防误触（例如「做数据看板」不归仪表盘读数，「生成 PDF」不归 PDF 解析）。改完跑 `node scripts/route.mjs "<example>"` 自检，再跑 `npm test`。
- 避免抢路由：不要把「代码」「文件」「分析」这类泛词设为 `strong`；`strong` 命中一家就好；`load` 写技能名（`SKILL.md` 里的 `name`）。指向宿主附带技能时，在 `note` 里说明该技能是否可用取决于宿主/插件，并给出可移植的备选（如 `slideshow`、`office`）。
- 盘点与对账：`npm run audit:skills`（可加 `-- --json`、`-- --extra-root <宿主技能目录>`）扫描本机技能目录，报告未路由、仅手动却被路由、目录名/`name` 不一致、路由目标缺失，以及 `skills.md`/`curated.md` 的覆盖缺口。
- 更新盘点后：同步修改 `references/skills.md`、`references/curated.md`、`references/routing.json`（必要时）并重跑测试与指南生成。
- 重新生成面向使用者的指南：`npm run build:guide`（输出 `docs/guide.html`，数据来自本技能的 `references/`）。
- 校验：`npm test` 会跑路由、技能清单与 frontmatter 校验。
- 文件地图：`skills/xcskill-hub/SKILL.md`（本文件）、`scripts/route.mjs`（零依赖路由，可 `import { loadRouting, routeText, formatMatches } from "./route.mjs"`）、`references/routing.json`、`references/skills.md`、`references/curated.md`、`references/workflows.md`；`skills/de-ai-flavor/`；`scripts/`（同步、指南生成、校验、盘点与脚手架）；`docs/guide.html`。
