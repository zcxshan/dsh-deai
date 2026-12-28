#!/usr/bin/env node
/**
 * 把零依赖的扫描/改写核心同步进 skills/de-ai-flavor/lib/，
 * 让这个 skill 被 npx skills add / ClawHub 单独安装时也能离线体检、改写、复扫。
 *
 * 用法：node scripts/sync-skill-lib.mjs
 * 测试（npm test 的 pretest）会自动运行它，保证两份代码永远一致。
 */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LIB_FILES = ['cli.js', 'scan.js', 'render.js', 'rewrite.js', 'lexicons.js'];
const dest = join(root, 'skills', 'de-ai-flavor', 'lib');

mkdirSync(dest, { recursive: true });
for (const f of LIB_FILES) {
  copyFileSync(join(root, 'lib', f), join(dest, f));
}
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
writeFileSync(join(dest, 'version.json'), JSON.stringify({ version: pkg.version }, null, 2) + '\n', 'utf8');
// 让 Node 把 lib/ 下的 .js 直接当 ESM（独立安装时没有根 package.json，否则每次运行都会打 MODULE_TYPELESS_PACKAGE_JSON 警告）。
writeFileSync(join(dest, 'package.json'), JSON.stringify({ type: 'module', private: true }, null, 2) + '\n', 'utf8');
console.log(`synced ${LIB_FILES.length} files + version.json + package.json -> skills/de-ai-flavor/lib (v${pkg.version})`);
