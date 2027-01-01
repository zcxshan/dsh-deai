import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const skillDir = join(root, 'skills', 'de-ai-flavor');
const bundledCli = join(skillDir, 'lib', 'cli.js');
const fixture = (name) => join(here, 'fixtures', name);

test('独立 skill 自带零依赖扫描器，--version 与 package.json 一致', () => {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const r = spawnSync(process.execPath, [bundledCli, '--version'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trim(), pkg.version);
});

test('独立 skill 的扫描器不依赖仓库其他目录即可体检', () => {
  const r = spawnSync(process.execPath, [bundledCli, 'scan', fixture('ai-zh.txt'), '--json'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const data = JSON.parse(r.stdout);
  assert.ok(data.score >= 50);
  assert.equal(data.risk, 'high');
});

test('独立 skill 的扫描器支持 stdin 管道', () => {
  const r = spawnSync(process.execPath, [bundledCli, 'scan', '-', '--json'], {
    input: '值得注意的是，综上所述，赋能千行百业。',
    encoding: 'utf8',
  });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(JSON.parse(r.stdout).score >= 0);
});

test('skill 目录自包含：SKILL.md 引用的文件都在 skill 目录内', () => {
  const skillMd = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
  assert.ok(skillMd.includes('references/rewrite-patterns.md'));
  assert.ok(existsSync(join(skillDir, 'references', 'rewrite-patterns.md')));
  assert.ok(skillMd.includes('lib/cli.js'));
  assert.ok(existsSync(bundledCli));
  // 不应引用仓库里 skill 目录之外的路径（npx skills add / ClawHub 只拷贝 skill 目录）
  assert.ok(!/\.\.\/\.\.\/lib/.test(skillMd), 'SKILL.md 不应引用 skill 目录之外的 ../lib');
});

test('de-ai-flavor 技能不依赖任何宿主或 DSH 工具', () => {
  const skillMd = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
  assert.ok(!/\bdsh\b|deepseek|deai_scan/i.test(skillMd), 'SKILL.md 不应出现宿主或 DSH 工具字样');
  assert.ok(skillMd.includes('node <本 skill 目录>/lib/cli.js'));
});
