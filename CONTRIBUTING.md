# Contributing to dsh-deai

Thanks for helping make "AI flavor" easier to spot and fix. Issues and PRs in Chinese or English are both welcome.

## Most valuable contributions

1. **Misjudged samples** — a human-written passage that the scanner flags, or an obviously templated passage it misses. Please include:
   - the text (or a shortened excerpt),
   - the `deai_scan` JSON output (`node lib/cli.js scan file.txt --json`),
   - what you expected instead.
2. **False positives in lexicons** — a word that is legitimate in your domain (e.g. academic `landscape`, fiction `画卷`). Tell us the domain/profile; we prefer adjusting weights or adding exceptions over deleting the rule.
3. **English coverage** — idiomatic patterns that are missing from `lib/lexicons.js`.
4. **Docs and translations** — clearer explanations, real before/after examples.

## Development setup

Requirements: Node.js 22.19+ or 24+, no runtime dependencies.

```bash
npm test
node lib/cli.js scan test/fixtures/ai-zh.txt
npm pack --dry-run
```

## Repo layout & adding artifacts

This repository is the publishing home for the De-AI Flavor family: **one repo, many artifacts** (see [docs/REPO-PLAN.md](./docs/REPO-PLAN.md)). Today the root package is the `dsh-deai` plugin and every reusable skill lives in `skills/<name>/` as a self-contained directory.

### Add a new skill

1. Scaffold it: `node scripts/new-skill.mjs <name> --zh "中文名" --en "English name"` → creates `skills/<name>/SKILL.md`.
2. Frontmatter `name` must equal the directory name; `description` must say **when** to use it (one Chinese + one English sentence works best).
3. Keep it self-contained: put `references/`, `scripts/`, `lib/` **inside** `skills/<name>/`; never import from `../../lib` (installers only copy the skill directory).
4. If it shares scanner logic with the plugin, sync it with `scripts/sync-skill-lib.mjs` instead of hand-editing a second copy.
5. Add a row to the catalog in `README.md`, `README.en.md`, and `skills/README.md`.
6. Run `npm test`; when publishing to SkillHub, zip the whole `skills/<name>/` folder and upload it.

### Add a new DSH plugin

When a second plugin appears, migrate to the `plugins/<pkg>/` layout in [docs/REPO-PLAN.md](./docs/REPO-PLAN.md) (phase B): root becomes a private workspace, shared code moves to `packages/`, and each plugin gets its own `package.json` with `dsh.bundle.patch`, tests, and a catalog row. Note that the source install `dsh plugin add github:zcxshan/dsh-deai` stops working after that move, so update the README install instructions to point at the Release tarball only.

Until then, keep the root package (`package.json`, `cordis.patch.yml`, `lib/index.js`) as the working `dsh-deai` plugin so the existing release tarball and the awesome-dsh-plugin submission keep validating.

## Ground rules

- **Tests first** for behaviour changes: add a failing case under `test/`, then make it pass. Run the full suite before opening a PR.
- **No overclaims**: never describe the score as an "AI detection probability"; never promise to beat detectors.
- **No fabricated specifics**: rewrite instructions and examples must not encourage inventing numbers, names, or events.
- **Keep the scanner pure and offline**: no network calls, no model calls, no telemetry in `lib/`.
- **Profiles over deletion**: if a rule hurts a genre, tune its weight or add a profile override rather than removing the signal for everyone.
- **Keep `files` in `package.json` in sync** when adding packaged files (skills, locales, docs, icon).

## Reporting bugs

Open an issue with: what you ran (CLI command or conversation prompt), the input (redact private data), the actual output, and the expected output. For DSH integration problems, include your DSH version and install method.

## Code of conduct

Be kind and specific. Critique the text and the rules, not the person.
