# dsh-deai · 去 AI 味

> 不是换词，而是把话写回人话。  
> 给 DeepSeek Harness（DSH）用的「去 AI 味」插件：一个会先体检再动笔的 skill，加一个零模型调用的中英双语扫描器。

[English README](./README.en.md)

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

> 把 `--profile` 换成你正在用的 profile（如 `web` / `desktop`）。npm 包尚未发布；发布后可用 `dsh plugin --profile web add dsh-deai`。在 DSH 插件市场 / 插件管理里搜索 `dsh-deai` 也可安装（收录后）。

**方式二：只装 skill**（Claude Code / Codex / Cursor / OpenClaw 等任意支持 Agent Skills 的工具）：

```bash
npx skills add zcxshan/dsh-deai
```

也可以手动把 `skills/de-ai-flavor/` 整个目录复制到你的 skills 目录。skill 自带零依赖的扫描器（`lib/cli.js`），没有 `deai_scan` 工具的宿主也能「先体检、再改写、再复扫」。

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
npm test              # 49 个单测：扫描、词表、结构检测、改写提示词、插件注册、CLI
npm run pack:check    # 检查打包内容
```

目录：

```text
dsh-deai/
├─ lib/
│  ├─ lexicons.js    # 中英词表与权重
│  ├─ scan.js        # 扫描器：遮罩、语言检测、结构检测、计分
│  ├─ rewrite.js     # 分析、确定性修正、改写提示词、对照
│  ├─ render.js      # 报告渲染（中/英 Markdown）
│  ├─ cli.js         # 命令行
│  └─ index.js       # DSH 插件入口：注册 skill 与 deai_scan 工具
├─ skills/de-ai-flavor/
│  ├─ SKILL.md       # 工作流与边界
│  └─ references/rewrite-patterns.md  # 中英对照改写范式
├─ locale/           # 插件详情页文案
├─ assets/icon.png
├─ docs/             # DESIGN.md、DETAIL.md、PLAN.md
└─ test/             # 单测 + 中英样本
```

本地联调：把本目录加入插件管理器（安装本地 bundle），重启或刷新 DSH 后，在会话里调用 `deai_scan` 即可。

## 贡献

见 [CONTRIBUTING.md](./CONTRIBUTING.md)。欢迎补充真实样本、修正误报、增加英文语料。最有效的贡献是：**一段被误判的真人文本 + 期望结果**。

## 许可

MIT © zcx
