# myall-skills · Agent Skills Collection

> A skills-first monorepo: skills under `skills/` are collected, maintained and published for any Agent Skills host (Claude Code, Codex, Cursor, DeepSeek Harness, …). It also bundles a zero-LLM bilingual scanner for the de-AI-flavor skill and an optional DeepSeek Harness plugin package.

[中文 README](./README.md)

## What is inside

| Path | Contents | Notes |
|---|---|---|
| `skills/de-ai-flavor/` | De-AI Flavor skill | Diagnose, rewrite in the order *structure → rhythm → wording*, rescan; bundles a zero-dependency Chinese/English scanner (`lib/cli.js`); **no DeepSeek Harness dependency** |
| `skills/xcskill-hub/` | Skill and plugin entry point, auto-router | A curated ranking of the 78 portable skills (plus 28 host-attached skills, 106 in total) and 85 machine-readable routing rules; zero-dependency `scripts/route.mjs` normalizes and scores a task description, reports confidence and the skills to load first; text references in `references/`; searchable handbook in `docs/guide.html` |
| `lib/` | Shared scanner core (single source of truth) | `scan.js` / `rewrite.js` / `render.js` / `lexicons.js` / `cli.js` |
| `packages/dsh-deai/` | Optional plugin: DeepSeek Harness adapter | Registers the `de-ai-flavor` skill and `deai_scan` tool in DSH (thin wrapper); can be `npm pack`ed independently |
| `scripts/` | Maintenance scripts | `sync-skill-lib.mjs`, `validate-skills.mjs`, `audit-skills.mjs`, `build-guide.mjs`, `new-skill.mjs` |
| `docs/` | Docs and generated handbook | `guide.html`; `archive/` for older DSH inventories |
| `test/` | Tests and samples | `npm test` |

> The `xcskill-hub` handbook describes the full local skill catalog: 78 portable skills (community and Firecrawl skills installed from their upstream repositories, not redistributed here) plus 28 host- or plugin-attached skills. The curated ranking and trade-offs live in `skills/xcskill-hub/references/curated.md`. This repository publishes the two skills under `skills/`.

## Quick start

### Install skills

```bash
# Both skills in this repository: de-ai-flavor, xcskill-hub
npx skills add zcxshan/myall-skills

# Or only one
npx skills add zcxshan/myall-skills --skill de-ai-flavor
npx skills add zcxshan/myall-skills --skill xcskill-hub
```

You can also copy a `skills/<name>/` directory into your skills folder (e.g. `~/.agents/skills/`). Every skill directory is self-contained and needs no dependencies or build.

Afterwards, just describe the task in any Agent Skills host:

- "remove the AI flavor from this paragraph without dropping numbers" → `de-ai-flavor`;
- "which skills are installed / which one should I use" → `xcskill-hub` runs `route.mjs` and lists the skills to load.

### Scanner for de-AI flavor (standalone)

```bash
node skills/de-ai-flavor/lib/cli.js scan article.md
node skills/de-ai-flavor/lib/cli.js scan article.md --json
node skills/de-ai-flavor/lib/cli.js fix article.md --write
node skills/de-ai-flavor/lib/cli.js rewrite article.md --profile academic
```

Pipes work too: `cat article.md | node skills/de-ai-flavor/lib/cli.js scan -`.

As a library (`package.json` exports `./scan`, `./rewrite`, `./render`, `./lexicons`, `./cli`):

```js
import { scan } from './lib/scan.js';
import { analyze, applyFixes } from './lib/rewrite.js';

const report = scan(text, { profile: 'general' });
```

The scan is local and rule-based: no model call, no network, no upload. The score measures the density of templated writing signals, not the probability of AI authorship.

### Router

```bash
node skills/xcskill-hub/scripts/route.mjs "review this PR"
node skills/xcskill-hub/scripts/route.mjs "crawl the whole site" --top 3
node skills/xcskill-hub/scripts/route.mjs --json "turn this PDF into markdown"
node skills/xcskill-hub/scripts/route.mjs --list
```

The first output line is the task plus a confidence verdict, then ranked hits with matched strong phrases and rarity-weighted keywords, the skills to load in order, notes and examples. Normalization folds full/half-width, case and spacing; each `strong` hit scores +4 and ignores stopwords, `keywords` are weighted by rarity and filtered through `stopwords`, and `exclude` (substring or `re:` regex) suppresses conflicting tasks. A single common weak keyword never triggers a rule on its own. `--json` adds `confidence`, scores and matched terms; `--top N` limits results, and an empty result exits with code 1.

Audit the local catalog against the documentation:

```bash
npm run audit:skills                     # scans ~/.agents/skills plus repo skills
npm run audit:skills -- --json           # machine-readable
npm run audit:skills -- --extra-root <host skills dir>   # also scan host/plugin skills
```

### Optional: install as a DSH plugin

`packages/dsh-deai` is only a DSH adapter; installing it also brings the `de-ai-flavor` skill and registers the `deai_scan` tool:

```bash
dsh plugin --profile web add https://github.com/zcxshan/myall-skills/releases/latest/download/dsh-deai.tgz
```

From source: `dsh plugin --profile web add github:zcxshan/myall-skills` registers the plugin package only. To build locally, run `npm pack` inside `packages/dsh-deai`.

## Handbook

Open [docs/guide.html](./docs/guide.html) in a browser for the searchable handbook (curated ranking, skills, routing rules, Firecrawl workflows, de-AI rewrite comparison). The text references live in `skills/xcskill-hub/SKILL.md` and `skills/xcskill-hub/references/`.

## Development

```bash
npm test                        # scanner, lexicons, render, CLI, skill validation, routing, plugin package, synced copies
npm run validate:skills         # validate SKILL.md frontmatter, host independence, routing.json
npm run audit:skills            # inventory portable skills and reconcile skills.md / curated.md
npm run sync:skill-lib          # sync root lib/ into the skill and plugin package
npm run build:guide             # generate docs/guide.html from references
node scripts/new-skill.mjs <name>
npm run pack:check
```

Requires Node.js `^22.19.0 || >=24.0.0`; no runtime dependencies.

```text
myall-skills/
├─ package.json                 # repo metadata and scripts (not the DSH plugin)
├─ lib/                         # shared core (single source of truth)
├─ skills/
│  ├─ de-ai-flavor/             # SKILL.md + references/ + synced lib/
│  └─ xcskill-hub/              # SKILL.md + references/ + scripts/route.mjs
├─ packages/dsh-deai/           # optional DSH plugin package (thin adapter)
├─ scripts/                     # sync, validate, scaffold, build guide
├─ docs/                        # guide.html and archive
└─ test/
```

## Contributing and license

Samples, false-positive fixes, English corpus entries and routing improvements are welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md) and [CHANGELOG.md](./CHANGELOG.md).

MIT © zcx
