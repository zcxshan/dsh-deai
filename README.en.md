# dsh-deai · De-AI Flavor

> Not a synonym swapper — write it back like a human wrote it.  
> A DeepSeek Harness (DSH) plugin: a diagnose-then-rewrite skill plus a zero-LLM, bilingual (Chinese/English) scanner.

[中文 README](./README.md)

## What it is for

Text that reads "AI-generated" is usually not about a few fancy words. It is about:

- **Templated structure**: every piece opens with "In today's fast-paced world", ends with a call to action, and every paragraph climbs to a grand finale;
- **Mechanical rhythm**: sentences of uniform length, rule-of-three lists, "first, second, finally";
- **Hollow vocabulary**: leverage, delve into, testament to, groundbreaking, seamless;
- **Contrarian parallelism**: "not just X, but Y", "from A to B, from C to D".

So this plugin does **not** ship a one-click synonym replacer. It does two things:

1. **Diagnose** — the `deai_scan` tool / CLI scans text and returns a score, per-category deductions, matched evidence, advice, and text metrics. Pure local rules: no model calls, no network, no uploads.
2. **Rewrite** — the bundled `de-ai-flavor` skill teaches the model to rewrite in the order *structure → rhythm → wording*, preserve facts and code, and rescan afterwards.

## Install

**Option 1: as a DSH plugin (recommended)** — install the prebuilt tarball attached to the GitHub Release. No npm account, no local build approval:

```bash
dsh plugin --profile web add https://github.com/zcxshan/dsh-deai/releases/latest/download/dsh-deai.tgz
```

Or from source (pnpm may ask you to approve build scripts on first install):

```bash
dsh plugin --profile web add github:zcxshan/dsh-deai
```

> Replace `--profile` with your profile (`web` / `desktop`). The npm package is not published yet; once it is, `dsh plugin --profile web add dsh-deai` will work too.

**Option 2: the skill only** (Claude Code, Codex, Cursor, OpenClaw, or any Agent Skills–compatible tool):

```bash
npx skills add zcxshan/dsh-deai
```

You can also copy the whole `skills/de-ai-flavor/` folder into your skills directory. The skill bundles a zero-dependency scanner (`lib/cli.js`), so hosts without the `deai_scan` tool can still diagnose → rewrite → rescan.

After installing, just ask in any conversation: "remove the AI flavor from this text" / "make this sound less templated". The `de-ai-flavor` skill fires, the model calls `deai_scan`, rewrites, rescans, and reports before/after.

## Quick start

### CLI (works without installing the plugin)

```bash
node lib/cli.js scan article.md            # Markdown report
node lib/cli.js scan article.md --json     # machine-readable
node lib/cli.js fix article.md             # conservative local word-level fixes only
node lib/cli.js fix article.md --write     # in place
node lib/cli.js rewrite article.md --profile academic   # print the rewrite prompt
cat article.md | node lib/cli.js scan -
```

### As a library

```js
import { scan } from 'dsh-deai/scan';
import { analyze, applyFixes } from 'dsh-deai/rewrite';

const report = scan(text, { profile: 'general' }); // pure function, no side effects
```

## What it detects

| Category | Examples |
|---|---|
| Clichés & stock phrases | leverage, delve into, testament to, in today's fast-paced world, it is worth noting, 赋能, 抓手, 值得注意的是 |
| Template connectors & parallelism | furthermore, moreover, first/second/finally, not just X but Y, from A to B, 首先/其次/最后, 不仅…更… |
| Hedging | to some extent, in a sense, 在一定程度上 |
| Marketing hype | groundbreaking, revolutionary, game-changing, seamless, 颠覆性, 前所未有, 极致 |
| Imagery inflation | beacon, lighthouse, starry sea, new chapter, paving the way, 画卷, 新篇章, 星辰大海 |
| Vague abstractions | synergy, landscape, paradigm, 价值, 生态, 范式, 维度 |
| Formulaic structure | formulaic opening/ending, paragraph-final elevation, parallelism, uniform sentence length, connector-led paragraphs, bullet lists |
| Punctuation & formatting | exclamation marks, em dashes, bold, ellipses overuse |

Every report says plainly:

> This score measures the density of templated writing signals. It is not an AI-generation probability and guarantees nothing about any detector.

No "100% pass any detector" promises. That honesty is a feature.

## Profiles

| profile | Best for | Behaviour |
|---|---|---|
| `general` | default | balanced |
| `academic` | papers, literature reviews | more tolerant of formal connectors, still catches empty elevation |
| `business` | marketing & business copy | stricter on hype and stock phrases |
| `fiction` | novels, narrative prose | more tolerant of imagery, still catches uniform rhythm and templated parallelism |

## Configuration

```yaml
- id: dsh-deai
  config:
    defaultProfile: general   # general | academic | business | fiction
    maxChars: 60000           # per-scan character cap (>=500)
```

`deai_scan` accepts a per-call `profile` override.

## What it does not do

- No model calls, no network, no text uploads — the scanner is local rules only.
- No invented details: the rewrite must not add facts that are not in the source. Sometimes the honest rewrite is just deleting hot air.
- No "detector evasion". A text flagged by a detector is not necessarily templated, and vice versa.
- It never touches code blocks, inline code, URLs, HTML tags, or frontmatter.

## Development

```bash
npm test              # 49 tests: scanner, lexicons, structure, prompts, plugin registration, CLI
npm run pack:check    # inspect package contents
```

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md). The most valuable contribution is: **a human-written passage that gets misjudged + the expected result**.

## License

MIT © zcx
