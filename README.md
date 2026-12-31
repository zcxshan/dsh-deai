# dsh-deai · 去 AI 味

> 不是换词，而是把话写回人话。  
> 给 DeepSeek Harness（DSH）用的「去 AI 味」插件：一个会先体检再动笔的 skill，加一个零模型调用的中英双语扫描器。

[English README](./README.en.md)

## 产物目录

这个仓库是「去 AI 味」系列 skill 与 DSH 插件的发布仓库：每个 skill 一个目录（`skills/<name>/`，自包含），每个 DSH 插件一个独立包。当前发布以下产物：

| 产物 | 类型 | 一句话 | 安装 | 状态 |
|---|---|---|---|---|
| **de-ai-flavor** | Agent Skill（`skills/de-ai-flavor/`） | 先体检、再按「结构 → 句长 → 用词」改写、改完复扫对照；自带离线扫描器，任意支持 Agent Skills 的宿主可用 | `npx skills add zcxshan/dsh-deai` | skills.sh 已收录；腾讯 SkillHub 审核中（slug `qu-ai-wei`） |
| **dsh-deai** | DSH 插件（根包） | 注册 `deai_scan` 工具并自动带上 `de-ai-flavor` skill，在对话里直接说「帮我给这段话去 AI 味」 | `dsh plugin --profile web add https://github.com/zcxshan/dsh-deai/releases/latest/download/dsh-deai.tgz` | Release `v0.1.0`；awesome-dsh-plugin 收录审核中（PR [#27600](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/27600)） |
| **dsh-deai CLI / 库** | `lib/cli.js`、`lib/scan.js` 等（随插件与 skill 分发） | `scan` / `fix` / `rewrite` 三条命令，或 `import { scan } from 'dsh-deai/scan'` | 见下方「快速上手」 | 随 `v0.1.0` 发布 |
| **dsh-skill-hub** | Agent Skill（`skills/dsh-skill-hub/`） | DeepSeek Harness 技能与插件总入口与自动路由器：60 条可机读路由规则 + 零依赖 `scripts/route.mjs`，按任务原话匹配应加载的 skill 与插件工具；含 24 个插件、64 个模型可见技能外加仅手动与插件内部技能的说明、组合工作流；整理自 2026-12-31 的实机盘点，附清理记录与还原方法 | `npx skills add zcxshan/myall-skills --skill dsh-skill-hub` | 新增；随仓库发布 |

> 新增 skill 只需放进 `skills/<name>/`，新增插件按 [docs/REPO-PLAN.md](./docs/REPO-PLAN.md) 的布局来；清单见 [CONTRIBUTING.md](./CONTRIBUTING.md)。发布记录在 [PUBLISHING.md](./PUBLISHING.md)，增长打法在 [docs/GROWTH.md](./docs/GROWTH.md)。`dsh-skill-hub` 的完整图文手册见 [docs/guide.html](./docs/guide.html)（浏览器直接打开，由 `npm run build:guide` 生成）。

## 它解决什么问题

模型写出来的东西「AI 味」重，通常不是因为用了几个大词，而是因为：

- **结构模板化**：开头必谈时代背景，结尾必号召展望，每段都要升华一下；
- **节奏机械**：句子长度整齐得像尺子量过，三段论、首先其次最后；
- **用词空洞**：赋能、抓手、范式、深刻重塑、值得注意的是、前所未有的；
- **对举三连**：不是……而是……、不仅……更……、从 A 到 B，从 C 到 D。

所以这个插件**不提供一键换同义词**。它做两件事：

1. **诊断**：`deai_scan` 工具 / CLI 扫描文本，按类别给出扣分、命中证据、修改建议和文本指标。纯本地规则，不调用任何模型，不联网，不上传文本。
2. **改写**：内置 `de-ai-flavor` skill，教模型按「结构 → 句长 → 用词」的顺序重写，保留事实与代码，改完复扫对照。

## 安装

**方式一：作为 DSH 插件安装（推荐）** —— 直接装 GitHub Release 的预构建包，不需要 npm，也不需要本地构建授权：

```bash
dsh plugin --profile web add https://github.com/zcxshan/dsh-deai/releases/latest/download/dsh-deai.tgz
```

也可以从源码安装（首次 pnpm 可能要求你允许构建脚本）：

```bash
dsh plugin --profile web add github:zcxshan/dsh-deai
```

> 把 `--profile` 换成你正在用的 profile（如 `web` / `desktop`）。本项目不通过 npm 发布，`releases/latest/download/dsh-deai.tgz` 永远指向最新版。被 awesome-dsh-plugin 目录收录后，也可在 DSH 插件市场 / 插件管理里搜索 `dsh-deai` 安装。

**方式二：只装 skill**（Claude Code / Codex / Cursor / OpenClaw 等任意支持 Agent Skills 的工具）：

```bash
npx skills add zcxshan/dsh-deai
```

这条命令会安装本仓库 `skills/` 下的全部 skill；想先看有哪些可以加 `--list`，只装其中一个用 `--skill de-ai-flavor`。也可以手动把 `skills/de-ai-flavor/` 整个目录复制到你的 skills 目录。skill 自带零依赖的扫描器（`lib/cli.js`），没有 `deai_scan` 工具的宿主也能「先体检、再改写、再复扫」。

本地开发目录可直接让插件管理器从路径安装（见下方「开发」）。

安装后在任意会话里：

- 说「帮我给这段话去 AI 味」「这段读着太 AI 了，改得像人写的」→ 触发 `de-ai-flavor` skill；
- 模型会先调用 `deai_scan` 诊断，再改写，再复扫。

## 快速上手

### 在对话里

```text
帮我把下面这段话去 AI 味，保留所有数字和结论：

在当今这个快速发展的时代，人工智能正以前所未有的速度改变着我们的生活……
```

你会拿到：一份模式风险报告（分数、风险等级、命中项、文本指标）+ 改写后的正文 + 改前改后对照（分数、风险、相似度、保留率）+ 需要人工确认的地方。

### 用 CLI（不装插件也能用）

```bash
# 体检，输出 Markdown 报告
node lib/cli.js scan article.md

# 输出 JSON（便于接自己的脚本）
node lib/cli.js scan article.md --json

# 只做安全词级修正（保守，主力改写仍交给模型按 skill 重写）
node lib/cli.js fix article.md

# 就地写回 / 另存
node lib/cli.js fix article.md --write
node lib/cli.js fix article.md --out fixed.md

# 打印改写提示词（可贴给任意模型）
node lib/cli.js rewrite article.md --profile academic
```

管道也支持：`cat article.md | node lib/cli.js scan -`。

### 作为库

```js
import { scan } from 'dsh-deai/scan';
import { analyze, applyFixes } from 'dsh-deai/rewrite';

const report = scan(text, { profile: 'general' }); // 纯函数，零副作用
```

## 诊断项

| 类别 | 检测内容 |
|---|---|
| 套话与库存词 | 赋能、抓手、闭环、保驾护航、值得注意的是、综上所述、previously mentioned、in today's… 等 |
| 模板化连接与对举 | 首先/其次/最后、一方面/另一方面、不仅…更…、不是…而是…、from X to Y 等 |
| 模糊限定 | 在一定程度上、在某种程度上、某种程度上、it is worth noting 等 |
| 营销式夸张 | 颠覆性、前所未有、极致、革命性、game-changing、revolutionary 等 |
| 意象升华 | 画卷、灯塔、星辰大海、远航、新篇章、paving the way 等 |
| 抽象空泛名词 | 价值、生态、范式、维度、格局、synergy、landscape、paradigm 等 |
| 公式化结构 | 公式化开头/结尾、段尾升华、对举排比、句长过于均匀、段首连接词、清单体、段首句过短等 |
| 标点与排版滥用 | 感叹号、破折号、加粗、省略号过量 |

输出里会明确写着：

> 这个分数衡量的是模板化写作信号的密度，不是「AI 生成概率」，也不能保证通过任何检测器。

我们不承诺「100% 过检测」。这是诚实，也是它比同类工具更可信的地方。

## 文体档位

不同文体对「套话」的容忍度不同，用 `profile` 调节权重：

| profile | 适用 | 特点 |
|---|---|---|
| `general` | 默认，公众号/报告/日常 | 均衡 |
| `academic` | 论文、文献综述 | 对「然而、此外、综上所述」等正式连接词更宽容，仍抓空泛升华 |
| `business` | 商务、营销文案 | 对营销夸张和套话更敏感 |
| `fiction` | 小说、叙事 | 对意象词更宽容，仍抓「段落均匀」「模板化对举」 |

## 配置

在插件配置里可设：

```yaml
- id: dsh-deai
  config:
    defaultProfile: general   # general | academic | business | fiction
    maxChars: 60000           # 单次扫描字符上限（≥500）
```

`deai_scan` 也支持临时传 `profile` 覆盖默认档位。

## 它不做什么

- 不调用模型、不联网、不上传文本；规则扫描纯本地执行。
- 不替你编造细节。改写要求「没有的信息不要补」，所以有时候改写只是删掉废话，而不是变得更生动——那是对的。
- 不做「AI 检测规避」。被检测器判为 AI 的文章，不一定模板化；反过来也一样。
- 不碰代码、URL、行内代码、HTML 标签和 frontmatter 里的内容。

## 开发

```bash
npm test              # 53 个单测：扫描、词表、结构检测、改写提示词、插件注册、CLI、skill 自包含
npm run pack:check    # 检查打包内容
node scripts/new-skill.mjs <name>   # 新建一个 skill 脚手架：skills/<name>/SKILL.md
```

目录：

```text
dsh-deai/
├─ package.json      # 根包 = dsh-deai 插件（cordis.patch.yml、dsh.bundle）
├─ cordis.patch.yml
├─ lib/              # 插件入口 + 共享核心（唯一真源）
│  ├─ index.js       # DSH 插件入口：注册 de-ai-flavor skill 与 deai_scan 工具
│  ├─ cli.js         # 命令行：scan / fix / rewrite
│  ├─ scan.js        # 扫描器：遮罩、语言检测、结构检测、计分
│  ├─ rewrite.js     # 分析、确定性修正、改写提示词、对照
│  ├─ render.js      # 报告渲染（中/英 Markdown）
│  └─ lexicons.js    # 中英词表与权重
├─ skills/           # 所有对外发布的 Agent Skills：一个 skill 一个目录
│  ├─ README.md      # skills 目录说明与一览
│  └─ de-ai-flavor/  # SKILL.md + references/ + lib/（由 scripts/sync-skill-lib.mjs 同步）
├─ locale/           # 插件详情页文案（zh.json / en.json）
├─ assets/icon.png
├─ docs/             # REPO-PLAN / DESIGN / DETAIL / PLAN / GROWTH / guide.html（技能与插件图文手册）
├─ scripts/          # sync-skill-lib.mjs（同步 skill 的 lib/）、new-skill.mjs（脚手架）、build-guide.mjs（生成 guide.html）
├─ submission/       # 各社区提交条目
└─ test/             # 单测 + 中英样本
```

本地联调：把本目录加入插件管理器（安装本地 bundle），重启或刷新 DSH 后，在会话里调用 `deai_scan` 即可。

## 贡献

见 [CONTRIBUTING.md](./CONTRIBUTING.md)。欢迎补充真实样本、修正误报、增加英文语料。最有效的贡献是：**一段被误判的真人文本 + 期望结果**。

## 许可

MIT © zcx
