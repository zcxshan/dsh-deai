#!/usr/bin/env node
/**
 * 把零依赖的扫描/改写核心同步到两个位置：
 *   1. skills/de-ai-flavor/lib/           独立 skill 自包含，被 npx skills add 单独安装时也能离线用
 *   2. packages/dsh-deai/lib/ 与 packages/dsh-deai/skills/de-ai-flavor/  宿主插件包自包含
 *
 * 用法：node scripts/sync-skill-lib.mjs
 * 测试（npm test 的 pretest）会自动运行它，保证各处代码一致。
 */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, cpSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LIB_FILES = ['cli.js', 'scan.js', 'render.js', 'rewrite.js', 'lexicons.js'];
const skillDir = join(root, 'skills', 'de-ai-flavor');
const skillLib = join(skillDir, 'lib');
const pluginDir = join(root, 'packages', 'dsh-deai');
const pluginLib = join(pluginDir, 'lib');
const pluginSkill = join(pluginDir, 'skills', 'de-ai-flavor');

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const versionJson = JSON.stringify({ version: pkg.version }, null, 2) + '\n';
// 让 Node 把 lib/ 下的 .js 直接当 ESM（独立安装时没有根 package.json，否则每次运行都会打 MODULE_TYPELESS_PACKAGE_JSON 警告）。
const esmPackageJson = JSON.stringify({ type: 'module', private: true }, null, 2) + '\n';

mkdirSync(skillLib, { recursive: true });
mkdirSync(pluginLib, { recursive: true });
for (const f of LIB_FILES) {
  copyFileSync(join(root, 'lib', f), join(skillLib, f));
  copyFileSync(join(root, 'lib', f), join(pluginLib, f));
}
writeFileSync(join(skillLib, 'version.json'), versionJson, 'utf8');
writeFileSync(join(skillLib, 'package.json'), esmPackageJson, 'utf8');
writeFileSync(join(pluginLib, 'version.json'), versionJson, 'utf8');

cpSync(skillDir, pluginSkill, { recursive: true });
console.log(`synced ${LIB_FILES.length} files -> skills/de-ai-flavor/lib and packages/dsh-deai/lib, copied skill -> packages/dsh-deai/skills/de-ai-flavor (v${pkg.version})`);
