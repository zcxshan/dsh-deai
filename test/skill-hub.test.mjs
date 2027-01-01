import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(fileURLToPath(new URL('../package.json', import.meta.url)));
const hub = join(root, 'skills', 'xcskill-hub');
const routeScript = join(hub, 'scripts', 'route.mjs');
const routingPath = join(hub, 'references', 'routing.json');
const routing = JSON.parse(readFileSync(routingPath, 'utf8'));

function routeText(query, top = 5) {
  const run = spawnSync(process.execPath, [routeScript, query, '--json', '--top', String(top)], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  return JSON.parse(run.stdout).matches;
}

test('routing.json 结构完整且示例都能路由回自身', async () => {
  const { routeText: route } = await import(new URL('../skills/xcskill-hub/scripts/route.mjs', import.meta.url).href);
  assert.equal(routing.schema, 1);
  assert.ok(Array.isArray(routing.rules) && routing.rules.length > 0);
  const ids = new Set();
  for (const rule of routing.rules) {
    assert.match(rule.id, /^[a-z0-9][a-z0-9_-]*$/);
    assert.ok(!ids.has(rule.id), `重复 id: ${rule.id}`);
    ids.add(rule.id);
    assert.ok(rule.title.length > 0 && rule.note.length > 0, rule.id);
    assert.ok(Array.isArray(rule.strong) && rule.strong.length > 0, `${rule.id} strong`);
    assert.ok(Array.isArray(rule.keywords) && rule.keywords.length > 0, `${rule.id} keywords`);
    assert.ok(Array.isArray(rule.load) && rule.load.length > 0, `${rule.id} load`);
    for (const name of rule.load) assert.match(name, /^[a-z0-9][a-z0-9-]*$/, `${rule.id} load ${name}`);
    assert.ok(Array.isArray(rule.examples) && rule.examples.length > 0, `${rule.id} examples`);
    for (const example of rule.examples) {
      const hits = route(example, routing, { top: 1 });
      assert.equal(hits[0]?.id, rule.id, `${rule.id} 示例「${example}」命中了 ${hits[0]?.id}`);
    }
  }
});

test('口语化任务能落到正确的规则', () => {
  const cases = [
    ['帮我把这个网页做得更高级一点', 'web_design'],
    ['给我画一个架构图，说明数据怎么流', 'archify'],
    ['帮我分析这个仓库的模块依赖关系', 'graphify'],
    ['帮我 review 一下这个 PR', 'diff_review'],
    ['帮我写一个 PR 描述', 'pr_body'],
    ['拷问一下我的这个想法', 'grilling'],
    ['这个 exe 帮我看看是做什么的', 'reverse_engineering'],
    ['把这段文字改得更像人写的', 'de_ai'],
    ['我装了哪些技能', 'xcskill_hub'],
    ['帮我生成一个演讲幻灯片', 'slideshow'],
    ['帮我列出这个网站的所有页面 url', 'firecrawl_map'],
    ['把这个网站整站爬下来', 'firecrawl_crawl'],
    ['监控这个商品的价格变化', 'firecrawl_monitor'],
    ['把这份 PDF 转成 markdown', 'firecrawl_parse'],
    ['把 Firecrawl 接入我们的产品代码', 'firecrawl_build'],
    ['帮我做文献综述', 'firecrawl_research_papers'],
    ['帮我做一个竞品分析', 'firecrawl_competitive_intel'],
    ['帮我给这段话去 AI 味', 'de_ai'],
    ['帮我写一个 skill', 'writing_for_agents'],
    ['帮我做市场研究', 'firecrawl_market_research'],
    ['帮我找销售线索', 'firecrawl_lead_gen'],
  ];
  for (const [query, expected] of cases) {
    const hits = routeText(query, 1);
    assert.equal(hits[0]?.id, expected, `「${query}」命中了 ${hits[0]?.id}`);
  }
});

test('没有命中任何规则时返回空数组', () => {
  assert.deepEqual(routeText('今天天气怎么样呀'), []);
  const empty = spawnSync(process.execPath, [routeScript, ''], { encoding: 'utf8' });
  assert.equal(empty.status, 1);
  assert.match(empty.stderr, /缺少任务描述/);
});

test('命令行文字模式与列表、帮助可用', () => {
  const listed = spawnSync(process.execPath, [routeScript, '--list'], { encoding: 'utf8' });
  assert.equal(listed.status, 0, listed.stderr);
  assert.equal(listed.stdout.trim().split(/\r?\n/).length, routing.rules.length);

  const single = spawnSync(process.execPath, [routeScript, '帮我 review 一下这个 PR'], { encoding: 'utf8' });
  assert.equal(single.status, 0, single.stderr);
  assert.match(single.stdout, /^任务: 帮我 review 一下这个 PR/);
  assert.match(single.stdout, /1\. \[6\] diff_review — /);
  assert.match(single.stdout, /先加载（按序）: review/);

  const top = spawnSync(process.execPath, [routeScript, '帮我 review 一下这个 PR', '--top', '3'], { encoding: 'utf8' });
  assert.equal(top.status, 0, top.stderr);
  assert.equal(top.stdout.match(/^\d+\. \[\d+\] /gm)?.length, 3);

  const help = spawnSync(process.execPath, [routeScript, '--help'], { encoding: 'utf8' });
  assert.equal(help.status, 0, help.stderr);
  assert.match(help.stdout, /用法: node route\.mjs/);
});

test('JSON 输出包含查询、命中列表和排序依据', () => {
  const many = routeText('帮我写一个 PR 描述', 3);
  assert.ok(Array.isArray(many));
  assert.equal(many.length, 3);
  for (const hit of many) {
    assert.ok(hit.id && hit.title && hit.score > 0);
    assert.ok(Array.isArray(hit.load));
    assert.equal(typeof hit.note, 'string');
  }

  const single = routeText('帮我写一个 PR 描述', 1);
  assert.equal(single.length, 1);
  assert.equal(single[0].id, 'pr_body');
});

test('SKILL.md 指向路由脚本并写清执行顺序', () => {
  const content = readFileSync(join(hub, 'SKILL.md'), 'utf8');
  assert.match(content, /scripts\/route\.mjs/);
  assert.match(content, /xcskill-hub/);
  assert.ok(!/dsh-skill-hub/.test(content));
});
