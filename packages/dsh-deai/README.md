# dsh-deai · 去 AI 味（DSH 插件）

> 不是换词，而是把话写回人话。  
> 给 DeepSeek Harness（DSH）用的「去 AI 味」插件：注册 `de-ai-flavor` skill 与 `deai_scan` 工具（零模型调用的中英双语扫描器）。

本目录是 [myall-skills](https://github.com/zcxshan/myall-skills) 里的可选宿主包。即使不装这个插件，`skills/de-ai-flavor/` 也能作为通用 Agent Skill 独立使用（自带同一套离线扫描器 `lib/cli.js`）

## 它做两件事

1. **诊断**：`deai_scan` 工具 / CLI 扫描文本，按类别给出扣分、命中证据、修改建议和文本指标。纯本地规则，不调用任何模型，不联网，不上传文本。
2. **改写**：内置 `de-ai-flavor` skill，教模型按「结构 → 句长 → 用词」的顺序重写，保留事实与代码，改完复扫对照。

模型写出来的东西「AI 味」重，通常不是因为用了几个大词，而是因为：

- **结构模板化**：开头必谈时代背景，结尾必号召展望，每段都要升华一下；
- **节奏机械**：句子长度整齐得像尺子量过，三段论、首先其次最后；
- **用词空洞**：赋能、抓手、范式、深刻重塑、值得注意的是、前所未有的；
- **对举三连**：不是……而是……、不仅……更……、从 A 到 B，从 C 到 D。

所以这个插件**不提供一键换同义词**。

## 安装

**方式一：作为 DSH 插件安装（推荐）** —— 直接装 GitHub Release 的预构建包，不需要 npm，也不需要本地构建授权：

```bash
dsh plugin --profile web add https://github.com/zcxshan/myall-skills/releases/latest/download/dsh-deai.tgz
```

也可以从源码安装（首次 pnpm 可能要求你允许构建脚本）：

```bash
dsh plugin --profile web add github:zcxshan/myall-skills
```

> 把 `--profile` 换成你正在用的 profile（如 `web` / `desktop`）。本项目不通过 npm 发布，`releases/latest/download/dsh-deai.tgz` 永远指向最新版。

**方式二：只装 skill**（Claude Code / Codex / Cursor / OpenClaw 等任意支持 Agent Skills 的工具）：

```bash
npx skills add zcxshan/myall-skills --skill de-ai-flavor
```

这条命令会安装本仓库 `skills/` 下的全部 skill；想先看有哪些可以加 `--list`，只装其中一个用 `--skill de-ai-flavor`。也可以手动把 `skills/de-ai-flavor/` 整个目录复制到你的 skills 目录。

安装后在任意会话里说「帮我给这段话去 AI 味」「这段读着太 AI 了，改得像人写的」即可触发。

## 在对话里

```text
帮我把下面这段话去 AI 味，保留所有数字和结论：

在当今这个快速发展的时代，人工智能正以前所未有的速度改变着我们的生活……
```

你会拿到：一份模式风险报告（分数、风险等级、命中项、文本指标）+ 改写后的正文 + 改前改后对照（分数、风险、相似度、保留率）+ 需要人工确认的地方。

## 用 CLI（不装插件也能用）

在本目录（或仓库任意位置，按实际路径）：

```bash
node lib/cli.js scan article.md                 # 体检，输出 Markdown 报告
node lib/cli.js scan article.md --json          # 输出 JSON
node lib/cli.js fix article.md                  # 只做安全词级修正（保守）
node lib/cli.js fix article.md --write          # 就地写回
node lib/cli.js fix article.md --out fixed.md   # 另存
node lib/cli.js rewrite article.md --profile academic   # 打印改写提示词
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

## 文体档位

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

## 包结构

```text
packages/dsh-deai/
├─ package.json          # 插件包（dsh.bundle、engines.dsh、bin de-ai-flavor）
├─ cordis.patch.yml      # DSH 插件注册补丁
├─ lib/
│  ├─ index.js           # 插件入口：注册 de-ai-flavor skill 与 deai_scan 工具
│  ├─ cli.js / scan.js / rewrite.js / render.js / lexicons.js   # 与根 lib/ 同步的共享核心
│  └─ version.json
├─ skills/de-ai-flavor/  # 包内自包含技能（由 scripts/sync-skill-lib.mjs 复制）
├─ locale/               # 插件详情页文案（zh.json / en.json）
├─ assets/icon.png
└─ README.md / PUBLISHING.md
```

共享核心的唯一真源在仓库根 `lib/`；不要直接改这里的副本，改根 `lib/` 后运行 `npm run sync:skill`（`npm test` 的 pretest 也会跑）。

## 许可

MIT © zcx
