import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const cli = join(here, '..', 'lib', 'cli.js');
const fixture = (name) => join(here, 'fixtures', name);

test('CLI --help 输出版本与用法', () => {
  const r = spawnSync(process.execPath, [cli, '--help'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(r.stdout.includes('de-ai-flavor'));
  assert.ok(r.stdout.includes('scan'));
});

test('CLI 不再使用旧宿主品牌名', () => {
  const r = spawnSync(process.execPath, [cli, '--help'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(!/dsh|deepseek|harness/i.test(r.stdout + r.stderr));
});

test('用法错误时 stderr 带 de-ai-flavor 前缀', () => {
  const r = spawnSync(process.execPath, [cli, 'scan', '--profile', 'bogus'], { encoding: 'utf8' });
  assert.equal(r.status, 2);
  assert.ok(r.stderr.includes('de-ai-flavor:'));
});

test('CLI scan --json 输出可解析的结果', () => {
  const r = spawnSync(process.execPath, [cli, 'scan', fixture('ai-zh.txt'), '--json'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const data = JSON.parse(r.stdout);
  assert.ok(data.score >= 50);
  assert.equal(data.risk, 'high');
});

test('CLI scan 默认输出 Markdown 报告', () => {
  const r = spawnSync(process.execPath, [cli, 'scan', fixture('human-zh.txt')], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(r.stdout.includes('模式风险分'));
});

test('CLI 从 stdin 读取', () => {
  const r = spawnSync(process.execPath, [cli, 'scan', '--json'], { input: '值得注意的是，综上所述。', encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(JSON.parse(r.stdout).score >= 0);
});

test('CLI 对不存在的文件返回非零并给出错误', () => {
  const r = spawnSync(process.execPath, [cli, 'scan', fixture('nope.txt')], { encoding: 'utf8' });
  assert.notEqual(r.status, 0);
  assert.ok(r.stderr.length > 0);
});
