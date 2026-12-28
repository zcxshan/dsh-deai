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
