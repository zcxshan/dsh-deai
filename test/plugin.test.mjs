import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { apply, name, inject } from '../packages/dsh-deai/lib/index.js';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const pluginDir = join(root, 'packages', 'dsh-deai');

function mockCtx() {
  const skills = [];
  const tools = [];
  const disposers = [];
  const ctx = {
    skills: {
      register(def) {
        skills.push(def);
        return () => {};
      },
    },
    tools: {
      register(def) {
        tools.push(def);
        return () => {};
      },
    },
    effect(fn) {
      const d = fn();
      if (typeof d === 'function') disposers.push(d);
    },
    on() {
      return () => {};
    },
  };
  return { ctx, skills, tools, disposers };
}

test('插件元数据与注入声明', () => {
  assert.equal(name, 'dsh-deai');
  assert.ok(inject.includes('tools'));
  assert.ok(inject.includes('skills'));
});

test('apply 注册 de-ai-flavor skill 与 deai_scan 工具', () => {
  const { ctx, skills, tools } = mockCtx();
  apply(ctx, {});
  assert.equal(skills.length, 1);
  assert.equal(skills[0].name, 'de-ai-flavor');
  assert.ok(skills[0].description.startsWith('Use when'));
  assert.ok(skills[0].content.includes('lib/cli.js'));
  assert.ok(!skills[0].content.includes('deai_scan'), '技能正文不依赖 DSH 工具');
  assert.ok(!/\bdsh\b|deepseek/i.test(skills[0].content), '技能正文不含宿主字样');
  assert.ok(skills[0].resourceBase.path.endsWith('de-ai-flavor'));
  assert.equal(tools.length, 1);
  assert.equal(tools[0].name, 'deai_scan');
  assert.equal(tools[0].parameters.required.includes('text'), true);
});

test('deai_scan execute 返回结构化结果，render 返回可读报告', async () => {
  const { ctx, tools } = mockCtx();
  apply(ctx, {});
  const tool = tools[0];
  const value = await tool.execute({ text: '值得注意的是，综上所述，这个方案赋能团队。' });
  assert.ok(value.score >= 0 && value.score <= 100);
  assert.ok(Array.isArray(value.findings));
  assert.ok(['low', 'medium', 'high'].includes(value.risk));
  const rendered = tool.output.render({}, value);
  assert.ok(Array.isArray(rendered));
  assert.equal(rendered[0].type, 'text');
  assert.ok(rendered[0].text.includes('模式风险分'));
  assert.ok(rendered[0].text.includes(String(value.score)));
});

test('deai_scan 拒绝空文本', async () => {
  const { ctx, tools } = mockCtx();
  apply(ctx, {});
  await assert.rejects(() => tools[0].execute({ text: '   ' }), /文本为空|text/i);
});

test('插件包 package.json 声明 bundle patch 且包含必需文件', () => {
  const pkg = JSON.parse(readFileSync(join(pluginDir, 'package.json'), 'utf8'));
  assert.equal(pkg.name, 'dsh-deai');
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml');
  assert.ok(pkg.files.includes('skills'));
  assert.ok(pkg.files.includes('lib'));
  assert.ok(pkg.files.includes('locale'));
  assert.ok(pkg.files.includes('assets'));
  assert.ok(pkg.files.includes('cordis.patch.yml'));
  assert.ok(pkg.engines.dsh);
});

test('cordis.patch.yml 注册 dsh-deai 且不写死配置', () => {
  const patch = readFileSync(join(pluginDir, 'cordis.patch.yml'), 'utf8');
  assert.ok(patch.includes('id: dsh-deai'));
  assert.ok(patch.includes("name: dsh-deai"));
});

test('包内 SKILL.md frontmatter 完整、描述以 Use when 开头且不含宿主字样', () => {
  const skill = readFileSync(join(pluginDir, 'skills', 'de-ai-flavor', 'SKILL.md'), 'utf8');
  const m = /^---\n([\s\S]*?)\n---/.exec(skill);
  assert.ok(m, '缺少 frontmatter');
  const fm = m[1];
  assert.ok(/^name:\s*de-ai-flavor\s*$/m.test(fm));
  const desc = /^description:\s*(.+)$/m.exec(fm);
  assert.ok(desc, '缺少 description');
  assert.ok(desc[1].replace(/^["']|["']$/g, '').startsWith('Use when'));
  assert.ok(!/\bdsh\b|deepseek|deai_scan/i.test(skill), '技能正文不应含宿主依赖');
  assert.ok(skill.length < 12000, 'SKILL.md 不应过长');
});

test('插件包内技能自带扫描器，可离线运行且版本一致', () => {
  const pkg = JSON.parse(readFileSync(join(pluginDir, 'package.json'), 'utf8'));
  const bundledCli = join(pluginDir, 'skills', 'de-ai-flavor', 'lib', 'cli.js');
  assert.ok(existsSync(bundledCli));
  const r = spawnSync(process.execPath, [bundledCli, '--version'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trim(), pkg.version);
});

test('根 lib 与两处同步副本保持一致', () => {
  for (const file of ['cli.js', 'scan.js', 'render.js', 'rewrite.js', 'lexicons.js']) {
    const src = readFileSync(join(root, 'lib', file), 'utf8');
    assert.equal(readFileSync(join(root, 'skills', 'de-ai-flavor', 'lib', file), 'utf8'), src, `skills/de-ai-flavor/lib/${file} 未同步`);
    assert.equal(readFileSync(join(pluginDir, 'lib', file), 'utf8'), src, `packages/dsh-deai/lib/${file} 未同步`);
    assert.equal(readFileSync(join(pluginDir, 'skills', 'de-ai-flavor', 'lib', file), 'utf8'), src, `packages/dsh-deai/skills/de-ai-flavor/lib/${file} 未同步`);
  }
});

test('根 package.json 不再保留 DSH 插件字段', () => {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  assert.equal(pkg.name, 'myall-skills');
  assert.equal(pkg.dsh, undefined);
  assert.equal(pkg.engines.dsh, undefined);
  assert.ok(!/dsh-deai|deepseek/i.test(JSON.stringify(pkg.keywords)));
  assert.match(pkg.repository.url, /zcxshan\/myall-skills/);
});
