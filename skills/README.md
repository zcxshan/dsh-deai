# skills/

This directory holds the self-contained Agent Skills shipped by this repository. Every skill can be copied or installed on its own into any Agent Skills host.

| Skill | What it does | Loads |
|---|---|---|
| [`de-ai-flavor`](./de-ai-flavor/SKILL.md) | Diagnose templated "AI flavor" in Chinese/English text, rewrite structure → rhythm → wording, rescan to verify facts are kept. Bundles a zero-dependency scanner in `lib/cli.js`. | Only when a task asks to remove AI flavor / humanize text |
| [`xcskill-hub`](./xcskill-hub/SKILL.md) | Entry point and auto-router for the full local catalog: 78 portable skills (community skills + Firecrawl) with a curated ranking, plus 28 host-attached skills (106 total). Run `scripts/route.mjs` before non-trivial tasks; answer "which skills do I have / which one to use". | Before any non-trivial task, or when asked about installed skills |

## Install

```bash
npx skills add zcxshan/myall-skills
npx skills add zcxshan/myall-skills --skill de-ai-flavor
npx skills add zcxshan/myall-skills --skill xcskill-hub
```

Or copy `skills/<name>/` into your host's skills directory (for example `~/.agents/skills/`).

## What is inside a skill

- `SKILL.md` — frontmatter (`name`, `description`) plus the workflow the agent follows.
- `scripts/` — zero-dependency Node.js scripts referenced by the skill (`xcskill-hub/scripts/route.mjs`).
- `references/` — text references, rule data and examples.
- `lib/` — generated copies of the repository's shared scanner core, synced by `npm run sync:skill-lib`. Do not edit them by hand; edit root `lib/` and run the sync.

The full handbook (curated ranking, all 78 catalogued portable skills, 84 routing rules, Firecrawl workflows, rewrite comparison) is generated at [../docs/guide.html](../docs/guide.html) by `npm run build:guide`.

See [../CONTRIBUTING.md](../CONTRIBUTING.md) for how to add or change a skill.
