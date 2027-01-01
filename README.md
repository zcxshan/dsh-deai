# myall-skills · Agent Skills 集合

> 以 `skills/` 为主体的 monorepo：收集、整理并发布可直接被 Claude Code、Codex、Cursor、DeepSeek Harness 等任意支持 Agent Skills 的工具加载的技能。附带零模型调用的「去 AI 味」扫描器，以及一个可选的 DSH 插件打包目录。

[English README](./README.en.md)

## 仓库里有什么

| 目录 | 内容 | 说明 |
|---|---|---|
| `skills/de-ai-flavor/` | 去 AI 味技能 | 先体检、再按「结构 → 句长 → 用词」改写、改完复扫对照；自带零依赖中英双语扫描器（`lib/cli.js`），**不依赖 DeepSeek Harness** |
| `skills/xcskill-hub/` | 技能与插件总入口、自动路由器 | 78 个可移植技能的分级精选（另有 28 个宿主附带技能，合计 106）+ 85 条可机读路由规则；零依赖 `scripts/route.mjs` 按任务原话归一、加权打分并给出置信度和应先加载的技能；`references/` 提供文字手册、工作流与规则数据，`docs/guide.html` 是可搜索的图文版本 |
| `lib/` | 扫描器共享核心（唯一真源） | `scan.js` / `rewrite.js` / `render.js` / `lexicons.js` / `cli.js` |
| `packages/dsh-deai/` | 可选插件：DeepSeek Harness 适配层 | 仅负责在 DSH 中注册 `de-ai-flavor` 技能与 `deai_scan` 工具（薄封装）；可独立 `npm pack` 发布 |
| `scripts/` | 维护脚本 | `sync-skill-lib.mjs`（同步技能内 `lib/`）、`validate-skills.mjs`（技能与路由校验）、`audit-skills.mjs`（本机盘点与文档对账）、`build-guide.mjs`（生成手册）、`new-skill.mjs`（技能脚手架） |
| `docs/` | 文档与生成物 | `guide.html` 技能与插件手册；`archive/` 历史 DSH 盘点 |
| `test/` | 单测与中英样本 | `npm test` |

> `xcskill-hub` 手册描述的是本机整套技能目录：78 个可移植技能（含社区与 Firecrawl 技能，安装自各自上游仓库，不随本仓库分发）+ 28 个宿主或插件附带的技能。精选分级与取舍见 `skills/xcskill-hub/references/curated.md`。本仓库实际发布 `skills/` 下的两个技能。

## 快速上手

### 安装技能

```bash
# 本仓库的两个技能（de-ai-flavor、xcskill-hub）
npx skills add zcxshan/myall-skills

# 也可以只装其中一个
npx skills add zcxshan/myall-skills --skill de-ai-flavor
npx skills add zcxshan/myall-skills --skill xcskill-hub
```

也可以手动把某个 `skills/<name>/` 整个目录复制到你的技能目录（如 `~/.agents/skills/`）。每个技能目录自包含，不需要安装依赖或构建。

装好后，在支持 Agent Skills 的工具里直接描述任务即可，例如：

- 「帮我给这段话去 AI 味，保留所有数字和结论」→ 命中 `de-ai-flavor`；
- 「我装了哪些技能」「该用哪个技能」→ 命中 `xcskill-hub`，它会先运行 `route.mjs` 给出应加载的技能列表。

### 去 AI 味扫描器（独立可用）

```bash
# 体检，输出 Markdown 报告
node skills/de-ai-flavor/lib/cli.js scan article.md

# 输出 JSON
node skills/de-ai-flavor/lib/cli.js scan article.md --json

# 只做安全词级修正（保守；主力改写由模型按 SKILL.md 重写）
node skills/de-ai-flavor/lib/cli.js fix article.md --write

# 打印改写提示词（可贴给任意模型）
node skills/de-ai-flavor/lib/cli.js rewrite article.md --profile academic
```

管道同样支持：`cat article.md | node skills/de-ai-flavor/lib/cli.js scan -`。

作为库使用（仓库根 `package.json` 导出 `./scan`、`./rewrite`、`./render`、`./lexicons`、`./cli`）：

```js
import { scan } from './lib/scan.js';
import { analyze, applyFixes } from './lib/rewrite.js';

const report = scan(text, { profile: 'general' });
```

扫描纯本地规则执行：不调用模型、不联网、不上传文本。分数衡量模板化写作信号密度，不是「AI 生成概率」。

### 路由器

```bash
node skills/xcskill-hub/scripts/route.mjs "帮我 review 一下这个 PR"
node skills/xcskill-hub/scripts/route.mjs "帮我列出这个网站的所有页面 url" --top 3
node skills/xcskill-hub/scripts/route.mjs --json "把这份 PDF 转成 markdown"
node skills/xcskill-hub/scripts/route.mjs --list
```

输出第一行给出任务与置信度判定，随后是排名、命中的强信号与加权关键词、按序应加载的技能、说明与例子。路由先做全半角/大小写/空白归一，`strong` 命中每个 +4 且不受停用词影响，`keywords` 按稀有度加权并过滤 `stopwords` 泛词，`exclude`（普通子串或 `re:` 正则）排除冲突任务；只有 1 个弱词命中且很常见时不会触发规则。`--json` 输出含 `confidence`、分数与命中词的结构化结果；`--top N` 控制返回条数，无命中时退出码为 1。

盘点并核对文档（本机技能是否都写进了清单与精选分级）：

```bash
npm run audit:skills                     # 扫 ~/.agents/skills + 仓库自带技能
npm run audit:skills -- --json           # 机器可读结果
npm run audit:skills -- --extra-root <宿主技能目录>   # 额外盘点宿主/插件附带技能
```

### 可选：作为 DSH 插件安装

`packages/dsh-deai` 只是 DSH 适配层，安装后会自动带上 `de-ai-flavor` 技能并注册 `deai_scan` 工具：

```bash
# 从本仓库 Release 安装预构建包（release 资产名 dsh-deai.tgz）
dsh plugin --profile web add https://github.com/zcxshan/myall-skills/releases/latest/download/dsh-deai.tgz
```

源码安装：`dsh plugin --profile web add github:zcxshan/myall-skills`（只注册该插件包）。本地打包在 `packages/dsh-deai` 目录执行 `npm pack`。

## 技能目录与手册

- 精选分级、技能说明、路由规则、Firecrawl 工作流、去 AI 味对照：打开 [docs/guide.html](./docs/guide.html)（浏览器直接打开，可搜索规则）；
- 文字版：`skills/xcskill-hub/SKILL.md` 与 `skills/xcskill-hub/references/`；
- 单条规则即时查：`node skills/xcskill-hub/scripts/route.mjs "<任务描述>"`。

## 开发

```bash
npm test                        # 单测：扫描、词表、结构检测、渲染、CLI、技能校验、路由、插件包、同步副本
npm run validate:skills         # 校验 SKILL.md frontmatter、宿主无关性与 routing.json
npm run audit:skills            # 盘点本机可移植技能，对账 skills.md 与 curated.md
npm run sync:skill-lib          # 把根 lib/ 同步到技能与插件包
npm run build:guide             # 由 references 生成 docs/guide.html
node scripts/new-skill.mjs <name>   # 新建 skills/<name>/SKILL.md 脚手架
npm run pack:check              # 查看根包打包清单
```

要求 Node.js `^22.19.0 || >=24.0.0`，无运行时依赖。

目录结构：

```text
myall-skills/
├─ package.json                 # 仓库元数据与脚本（不发 DSH 插件）
├─ lib/                         # 共享核心（唯一真源）
│  ├─ cli.js                    # 命令行：scan / fix / rewrite
│  ├─ scan.js                   # 扫描器
│  ├─ rewrite.js                # 确定性修正、改写提示词、对照
│  ├─ render.js                 # 报告渲染（中/英 Markdown）
│  └─ lexicons.js               # 中英词表与权重
├─ skills/                      # 随仓库发布的 Agent Skills
│  ├─ de-ai-flavor/             # SKILL.md + references/ + lib/（同步生成）
│  └─ xcskill-hub/              # SKILL.md + references/ + scripts/route.mjs
├─ packages/dsh-deai/           # 可选 DSH 插件包（薄适配层）
├─ scripts/                     # 同步、校验、脚手架、手册生成
├─ docs/                        # guide.html 与归档
└─ test/                        # 单测与样本
```

## 贡献与许可

欢迎补充真实样本、修正误报、增加英文语料或改进路由规则。流程见 [CONTRIBUTING.md](./CONTRIBUTING.md)，变更记录见 [CHANGELOG.md](./CHANGELOG.md)。

MIT © zcx
