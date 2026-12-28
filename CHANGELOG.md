# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed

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
