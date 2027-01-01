# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- **Router quality overhaul** (`skills/xcskill-hub/scripts/route.mjs`): full/half-width, case and spacing normalization; top-level `stopwords` filter; rarity-weighted `keywords`; per-rule `exclude` (substring or `re:` regex); specificity tie-break; `confidence` (high/medium/low) in text and JSON output; new `office` rule (85 rules total) and broadened colloquial `strong` phrases. All rule examples route to themselves; new口语/噪声 and exclude regression tests (72 tests total).
- **Curated skill ranking** (`skills/xcskill-hub/references/curated.md`): 78 portable skills graded into core picks, recommended, and manual-only, plus 28 host-attached skills (106 total), with overlaps, trade-offs, gaps and maintenance notes.
- **`audit:skills`** (`scripts/audit-skills.mjs`): inventories portable and host-attached skill roots, checks routing targets, and reconciles `skills.md` and `curated.md` coverage (`--json`, `--extra-root`).
- **12 new routing rules**: PPT templates (`ppt_master`), Blender modeling, ArchLens, and the engineering method chain (brainstorm, plan, execute, TDD, debug, verify, worktree, finish, parallel dispatch); 4 existing rules gained alternatives.
- **Handbook**: new 精选分级 section built from `curated.md`; 12 rules, audit commands, and new tests (70 total).

### Fixed

- `skills.md` no longer lists the host-attached `brainstorming` skill as portable, and now includes `reverse-engineer-anything`.
- `SKILL.md` priority ordering (larger wins) and default `--top` (5) corrected.

- **`xcskill-hub` skill**: host-agnostic entry point and auto-router for the installed Agent Skills catalog (then 78 skills, 72 routing rules; now 85 rules); zero-dependency `scripts/route.mjs` with text/JSON/list output; text references and a generated searchable handbook at `docs/guide.html` (`npm run build:guide`).
- **37 Firecrawl skills** installed into the local catalog via `firecrawl setup core|build|workflows -g` (documented by `xcskill-hub`, not vendored in this repository).
- `scripts/validate-skills.mjs` (`npm run validate:skills`): SKILL.md frontmatter, host-independence checks for `xcskill-hub` and `de-ai-flavor/SKILL.md`, routing.json schema and example routing.
- Tests for routing, CLI, skill neutrality, plugin package metadata and synced copies (`npm test`, 65 tests).

### Changed

- **Repository is now a skills-first monorepo**: root package renamed from `dsh-deai` to `myall-skills` (CLI/lib/exports only; no `dsh` fields, no bundle or plugin registration). The DeepSeek Harness adapter moved to `packages/dsh-deai/` (separate package `dsh-deai`, imports core from `myall-skills` sources synced at build time, bundles the `de-ai-flavor` skill).
- **`de-ai-flavor` is host-agnostic**: CLI command and binary renamed to `de-ai-flavor`; skill text no longer mentions DSH tools; scanner works standalone from `skills/de-ai-flavor/lib/cli.js` or `lib/cli.js`.
- **`dsh-skill-hub` renamed to `xcskill-hub`**: rules are host-neutral, cover community + Firecrawl skills, examples route to their own rule, and pointers to DSH internals were removed; manual-only skills are described without DSH-specific terms.
- `scripts/sync-skill-lib.mjs` now syncs root `lib/` into both the skill and the plugin package (including a copy of the skill inside the plugin).
- `scripts/build-guide.mjs` rewritten to render `routing.json`, `skills.md`, `workflows.md` and rewrite patterns into `docs/guide.html`.
- README (zh/en), CONTRIBUTING, CHANGELOG and skills/README updated for the monorepo layout.
- **Repo organized as a multi-artifact hub**: the README (zh/en) now opens with a catalog of everything this repo ships (skill, DSH plugin, CLI/library) with install commands and status; added `skills/README.md` and a "Repo layout & adding artifacts" section in `CONTRIBUTING.md`.
- **New skill scaffold**: `node scripts/new-skill.mjs <name>` creates a self-contained `skills/<name>/SKILL.md` with the required frontmatter and placeholders.
- Added GitHub issue templates (bug report, misjudged sample) and a pull request template.

## [0.1.0] — 2026-12-28

First public release.

### Added

- **DSH plugin bundle** (`dsh-deai`): registers the `de-ai-flavor` skill and the `deai_scan` tool via `cordis.patch.yml` and `lib/index.js`.
- **`de-ai-flavor` skill**: diagnose → rewrite (structure → rhythm → wording) → rescan workflow, with fact-preservation and anti-fabrication rules, plus `references/rewrite-patterns.md` (Chinese/English before/after examples). The skill folder is **self-contained**: it bundles the zero-dependency scanner (`skills/de-ai-flavor/lib/cli.js`, synced by `scripts/sync-skill-lib.mjs`), so it works in Claude Code / Codex / Cursor / OpenClaw and other Agent Skills hosts without the DSH tool. Install standalone with `npx skills add zcxshan/dsh-deai`.
- **Zero-LLM scanner** (`lib/scan.js`): bilingual (Chinese/English/mixed) detection across eight categories — clichés and stock phrases, template connectors and parallelism, hedging, marketing hype, imagery inflation, vague abstractions, formulaic structure, punctuation/formatting overuse — with masked code/URL/HTML/frontmatter, sentence- and paragraph-rhythm metrics, and four writing profiles (`general`, `academic`, `business`, `fiction`).
- **Report renderer** (`lib/render.js`): Markdown report (zh/en) and JSON output; states explicitly that the score is not an AI-generation probability.
- **Conservative local fixer** (`applyFixes`) and prompt builders (`buildSystemPrompt`, `buildRewritePrompt`, `compareRewrite`) in `lib/rewrite.js`.
- **CLI** (`dsh-deai`): `scan`, `fix` (`--write`, `--out`), `rewrite`, `--json`, `--lang`, `--profile`, `--max-chars`, stdin support.
- **Plugin display metadata**: `locale/zh.json`, `locale/en.json`, `assets/icon.png`, `docs/DETAIL.md`.
- **Tests**: 53 unit tests covering scanner, lexicons, masking, structure detection, profiles, rewrite prompts, plugin registration, CLI, and skill self-containment.
- **Docs**: `README.md`, `README.en.md`, `docs/DESIGN.md`, `docs/PLAN.md`, `CONTRIBUTING.md`, `LICENSE` (MIT), GitHub Actions CI.
- **Distribution without npm**: `.github/workflows/release.yml` builds and attaches `dsh-deai-<version>.tgz` + version-free `dsh-deai.tgz` to every `v*` GitHub Release; `submission/awesome-dsh-plugin-entry.yml` (category `skill`, pinned to the release tarball) for the DSH community catalog; `docs/GROWTH.md` for the launch / downloads playbook.
