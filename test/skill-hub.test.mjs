import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const skillDir = join(root, 'skills', 'dsh-skill-hub');
const routingFile = join(skillDir, 'references', 'routing.json');
const routeScript = join(skillDir, 'scripts', 'route.mjs');
const skillFile = join(skillDir, 'SKILL.md');
const routing = JSON.parse(readFileSync(routingFile, 'utf8'));

const routeModule = await import(pathToFileURL(routeScript).href);

test('自动路由表结构有效：字段齐全、id 唯一、示例非空', () => {
  assert.equal(routing.schema, 1);
  assert.ok(Array.isArray(routing.rules));
  assert.ok(routing.rules.length >= 50, `规则数不足: ${routing.rules.length}`);
  const ids = new Set();
  for (const rule of routing.rules) {
    assert.equal(typeof rule.id, 'string');
    assert.ok(rule.id.length > 0);
    assert.ok(!ids.has(rule.id), `重复规则 id: ${rule.id}`);
    ids.add(rule.id);
    assert.equal(typeof rule.title, 'string');
    assert.ok(rule.title.length > 0, `${rule.id} 缺 title`);
    assert.ok(Array.isArray(rule.strong) && rule.strong.length > 0, `${rule.id} 缺 strong`);
    assert.ok(Array.isArray(rule.keywords), `${rule.id} 缺 keywords`);
    assert.ok(Array.isArray(rule.load), `${rule.id} 缺 load`);
    assert.ok(Array.isArray(rule.tools), `${rule.id} 缺 tools`);
    assert.ok(typeof rule.note === 'string' && rule.note.length > 0, `${rule.id} 缺 note`);
    assert.ok(Array.isArray(rule.examples) && rule.examples.length > 0, `${rule.id} 缺 examples`);
    assert.equal(typeof rule.priority, 'number');
    for (const alt of rule.alternatives || []) {
      assert.ok(Array.isArray(alt.when) && alt.when.length > 0, `${rule.id} 备选缺 when`);
      assert.ok(Array.isArray(alt.load) && alt.load.length > 0, `${rule.id} 备选缺 load`);
    }
  }
});

test('每条规则的回归示例都能路由到自己（top match）', () => {
  const failures = [];
  for (const rule of routing.rules) {
    for (const example of rule.examples) {
      const matches = routeModule.routeText(example, routing, { top: 3 });
      const top = matches[0];
      if (!top || top.id !== rule.id) {
        failures.push(`${rule.id} ← "${example}" 实际: ${matches.map((m) => `${m.id}:${m.score}`).join(', ') || '无'}`);
      }
    }
  }
  assert.deepEqual(failures, []);
});

test('口语化改写不依赖示例原文也能路由到正确规则', () => {
  const cases = [
    ['帮我把这个网页做得更高级一点', 'web_design'],
    ['这个页面太丑了，优化一下布局和配色', 'web_design'],
    ['打开设计工作台，实时预览这个网页', 'design_studio'],
    ['帮我写一条产品演示 PPT，用公司模板', 'ppt'],
    ['做个 30 秒短视频', 'video_create'],
    ['转录这个视频并生成字幕', 'video_understand'],
    ['把它做成 GIF', 'video_edit'],
    ['帮我分析这个仓库的模块依赖关系', 'architecture'],
    ['用图解释一下这个 PR 的改动', 'pr_diagram'],
    ['这个 exe 帮我看看是做什么的', 'reverse_engineering'],
    ['帮我装个新插件', 'plugins_market'],
    ['把这段文字改得更像人写的', 'de_ai'],
    ['帮我生成一份行业报告', 'research'],
    ['translate this paper to Chinese', 'paper_read'],
    ['看这张截图写了什么', 'image_read'],
    ['我装了哪些技能', 'catalog'],
    ['我想用 crew 带几个 worker 做项目', 'captain'],
    ['帮我记住我用 pnpm', 'memory'],
    ['review PR', 'code_review'],
    ['帮我复查这个 diff', 'code_review'],
    ['把 Excel 转成 PDF', 'office_docs'],
  ];
  const failures = [];
  for (const [query, expected] of cases) {
    const matches = routeModule.routeText(query, routing, { top: 3 });
    const top = matches[0];
    if (!top || top.id !== expected) {
      failures.push(`"${query}" 期望 ${expected}，实际: ${matches.map((m) => `${m.id}:${m.score}`).join(', ') || '无'}`);
    }
  }
  assert.deepEqual(failures, []);
});

test('CLI：人类可读输出给出分数、加载顺序与备选', () => {
  const r = spawnSync(process.execPath, [routeScript, '帮我做一份产品周报的 PPT'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /排名/);
  assert.match(r.stdout, /dsh-ppt/);
  assert.match(r.stdout, /先加载\(skill 工具，按序\)/);
  assert.match(r.stdout, /pptx?|幻灯片/);
});

test('CLI：--json 输出可解析的结构化匹配', () => {
  const r = spawnSync(process.execPath, [routeScript, '这个测试为什么失败，帮我排查一下', '--json', '--top', '3'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const data = JSON.parse(r.stdout);
  assert.equal(data.query, '这个测试为什么失败，帮我排查一下');
  assert.ok(Array.isArray(data.matches));
  assert.ok(data.matches.length >= 1 && data.matches.length <= 3);
  assert.equal(data.matches[0].id, 'debugging');
  assert.deepEqual(data.matches[0].load, ['systematic-debugging']);
  assert.ok(data.matches[0].tools.includes('systematic-debugging') === false);
});

test('CLI：--list 列出全部规则；无命中与缺参有明确提示', () => {
  const listed = spawnSync(process.execPath, [routeScript, '--list'], { encoding: 'utf8' });
  assert.equal(listed.status, 0, listed.stderr);
  for (const rule of routing.rules) assert.ok(listed.stdout.includes(rule.id), `--list 缺 ${rule.id}`);

  const none = spawnSync(process.execPath, [routeScript, 'zzzzqqqq 没有含义的字符串'], { encoding: 'utf8' });
  assert.equal(none.status, 0, none.stderr);
  assert.match(none.stdout, /没有命中任何规则/);

  const missing = spawnSync(process.execPath, [routeScript], { encoding: 'utf8' });
  assert.notEqual(missing.status, 0);
  assert.match(missing.stderr, /缺少任务描述/);
});

test('skill 目录自包含：路由表与脚本都在 skill 内，SKILL.md 声明自动路由协议', () => {
  for (const file of [routingFile, routeScript, join(skillDir, 'references', 'workflows.md'), join(skillDir, 'references', 'skills.md'), join(skillDir, 'references', 'plugins.md')]) {
    assert.ok(existsSync(file), `缺少文件: ${file}`);
  }
  const md = readFileSync(skillFile, 'utf8');
  assert.match(md, /^---\nname: dsh-skill-hub\n/);
  assert.match(md, /scripts\/route\.mjs/);
  assert.match(md, /references\/routing\.json/);
  assert.match(md, /自动路由协议/);
  assert.ok(md.length <= 12000, `SKILL.md 过长: ${md.length}`);
  assert.ok(!/\.\.\/\.\.\/lib/.test(md), 'SKILL.md 不应引用 skill 目录之外的 ../lib');
  assert.ok(!/\.\.\/\.\.\/lib/.test(readFileSync(routeScript, 'utf8')), 'route.mjs 不应引用 skill 目录之外的文件');
});
