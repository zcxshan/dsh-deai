import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { apply, name, inject } from '../lib/index.js';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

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
  assert.ok(skills[0].content.includes('deai_scan'));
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

test('package.json 声明 bundle patch 且包含必需文件', () => {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml');
  assert.ok(pkg.files.includes('skills'));
  assert.ok(pkg.files.includes('lib'));
  assert.ok(pkg.files.includes('docs'));
  assert.ok(pkg.files.includes('cordis.patch.yml'));
  assert.ok(pkg.engines.dsh);
});

test('cordis.patch.yml 注册 dsh-deai 且不写死配置', () => {
  const patch = readFileSync(join(root, 'cordis.patch.yml'), 'utf8');
  assert.ok(patch.includes('id: dsh-deai'));
  assert.ok(patch.includes("name: dsh-deai"));
});

test('SKILL.md frontmatter 完整且描述以 Use when 开头', () => {
  const skill = readFileSync(join(root, 'skills/de-ai-flavor/SKILL.md'), 'utf8');
  const m = /^---\n([\s\S]*?)\n---/.exec(skill);
  assert.ok(m, '缺少 frontmatter');
  const fm = m[1];
  assert.ok(/^name:\s*de-ai-flavor\s*$/m.test(fm));
  const desc = /^description:\s*(.+)$/m.exec(fm);
  assert.ok(desc, '缺少 description');
  assert.ok(desc[1].replace(/^["']|["']$/g, '').startsWith('Use when'));
  assert.ok(skill.length < 12000, 'SKILL.md 不应过长');
});
