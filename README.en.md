# dsh-deai · De-AI Flavor

> Not a synonym swapper — write it back like a human wrote it.  
> A DeepSeek Harness (DSH) plugin: a diagnose-then-rewrite skill plus a zero-LLM, bilingual (Chinese/English) scanner.

[中文 README](./README.md)

## What this repo ships

This repository is the home for the "De-AI Flavor" family of skills and DSH plugins: one self-contained directory per skill (`skills/<name>/`), one package per DSH plugin. Currently published:

| Artifact | Kind | In one line | Install | Status |
|---|---|---|---|---|
| **de-ai-flavor** | Agent Skill (`skills/de-ai-flavor/`) | Diagnose → rewrite in the order *structure → rhythm → wording* → rescan; bundles an offline scanner and works in any Agent Skills host | `npx skills add zcxshan/dsh-deai` | Listed on skills.sh; under review on Tencent SkillHub (slug `qu-ai-wei`) |
| **dsh-deai** | DSH plugin (root package) | Registers the `deai_scan` tool and bundles the `de-ai-flavor` skill, so you can just ask "remove the AI flavor from this text" | `dsh plugin --profile web add https://github.com/zcxshan/dsh-deai/releases/latest/download/dsh-deai.tgz` | Release `v0.1.0`; awesome-dsh-plugin listing under review (PR [#27600](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/27600)) |
| **dsh-deai CLI / library** | `lib/cli.js`, `lib/scan.js`, … (shipped with the plugin and skill) | `scan` / `fix` / `rewrite` commands, or `import { scan } from 'dsh-deai/scan'` | see Quick start below | Shipped in `v0.1.0` |
| **dsh-skill-hub** | Agent Skill (`skills/dsh-skill-hub/`) | Entry point and auto-router for DeepSeek Harness skills and plugins: 60 machine-readable routing rules plus a zero-dependency `scripts/route.mjs` that maps a task to the skills and plugin tools to load; a map of the 24 installed plugins and every visible, manual-only and plugin-internal skill, with combined workflows, plus the 2026-12-31 cleanup record and restore steps | `npx skills add zcxshan/myall-skills --skill dsh-skill-hub` | New; shipped with the repo |

> To add a skill, drop it into `skills/<name>/`; the multi-artifact layout is described in [docs/REPO-PLAN.md](./docs/REPO-PLAN.md) and the checklist lives in [CONTRIBUTING.md](./CONTRIBUTING.md). The full illustrated handbook for `dsh-skill-hub` is [docs/guide.html](./docs/guide.html) (open it in a browser; rebuild with `npm run build:guide`).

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

> Replace `--profile` with your profile (`web` / `desktop`). This project is not published on npm; `releases/latest/download/dsh-deai.tgz` always points at the latest version. Once listed in awesome-dsh-plugin, `dsh-deai` can also be found in the DSH plugin market.

**Option 2: the skill only** (Claude Code, Codex, Cursor, OpenClaw, or any Agent Skills–compatible tool):

```bash
npx skills add zcxshan/dsh-deai
```

This installs every skill under `skills/`; add `--list` to see what is available first, or `--skill de-ai-flavor` to install just one. You can also copy the whole `skills/de-ai-flavor/` folder into your skills directory. The skill bundles a zero-dependency scanner (`lib/cli.js`), so hosts without the `deai_scan` tool can still diagnose → rewrite → rescan.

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
npm test              # 53 tests: scanner, lexicons, structure, prompts, plugin registration, CLI, skill self-containment
npm run pack:check    # inspect package contents
node scripts/new-skill.mjs <name>   # scaffold a new skill at skills/<name>/SKILL.md
```

Layout:

```text
dsh-deai/
├─ package.json      # root package = the dsh-deai plugin (cordis.patch.yml, dsh.bundle)
├─ cordis.patch.yml
├─ lib/              # plugin entry + shared core (single source of truth)
│  ├─ index.js       # DSH plugin entry: registers the de-ai-flavor skill and the deai_scan tool
│  ├─ cli.js         # command line: scan / fix / rewrite
│  ├─ scan.js        # scanner: masking, language detection, structure checks, scoring
│  ├─ rewrite.js     # analysis, conservative fixes, rewrite prompts, comparison
│  ├─ render.js      # report rendering (zh / en Markdown)
│  └─ lexicons.js    # Chinese / English lexicons and weights
├─ skills/           # all published Agent Skills: one directory per skill
│  ├─ README.md      # skills directory guide and index
│  └─ de-ai-flavor/  # SKILL.md + references/ + lib/ (synced by scripts/sync-skill-lib.mjs)
├─ locale/           # plugin detail page copy (zh.json / en.json)
├─ assets/icon.png
├─ docs/             # REPO-PLAN / DESIGN / DETAIL / PLAN / GROWTH
├─ scripts/          # sync-skill-lib.mjs (syncs the skill's lib/), new-skill.mjs (scaffold)
├─ submission/       # community catalog entries
└─ test/             # unit tests + Chinese / English samples
```

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md). The most valuable contribution is: **a human-written passage that gets misjudged + the expected result**.

## License

MIT © zcx
