import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(fileURLToPath(new URL('../package.json', import.meta.url)));
const hub = join(root, 'skills', 'xcskill-hub');
const routeScript = join(hub, 'scripts', 'route.mjs');
const routingPath = join(hub, 'references', 'routing.json');
const routing = JSON.parse(readFileSync(routingPath, 'utf8'));

function routeText(query, top = 5) {
  const run = spawnSync(process.execPath, [routeScript, query, '--json', '--top', String(top)], { encoding: 'utf8' });
  assert.ok(run.status === 0 || run.status === 1, run.stderr);
  const parsed = JSON.parse(run.stdout);
  if (run.status === 1) assert.equal(parsed.matches.length, 0, '只有无命中时才返回退出码 1');
  return parsed.matches;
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
  assert.match(single.stdout, /1\. \[8\] diff_review — /);
  assert.match(single.stdout, /判定: 高置信度/);
  assert.match(single.stdout, /先加载（按序）: review/);

  const top = spawnSync(process.execPath, [routeScript, '先头脑风暴设计新功能，再写实现计划，然后按计划实现', '--top', '3'], { encoding: 'utf8' });
  assert.equal(top.status, 0, top.stderr);
  assert.equal(top.stdout.match(/^\d+\. \[\d+\] /gm)?.length, 3);

  const help = spawnSync(process.execPath, [routeScript, '--help'], { encoding: 'utf8' });
  assert.equal(help.status, 0, help.stderr);
  assert.match(help.stdout, /用法: node route\.mjs/);
});

test('JSON 输出包含查询、命中列表和排序依据', () => {
  const many = routeText('先头脑风暴设计新功能，再写实现计划，然后按计划实现', 3);
  assert.ok(Array.isArray(many));
  assert.equal(many.length, 3);
  for (const hit of many) {
    assert.ok(hit.id && hit.title && hit.score > 0);
    assert.ok(Array.isArray(hit.load));
    assert.equal(typeof hit.note, 'string');
    assert.ok(Array.isArray(hit.strong) && Array.isArray(hit.keywords));
    assert.equal(typeof hit.specificity, 'number');
  }
  assert.ok(['high', 'medium', 'low'].includes(many[0].confidence));

  const single = routeText('帮我写一个 PR 描述', 1);
  assert.equal(single.length, 1);
  assert.equal(single[0].id, 'pr_body');
});

test('口语与噪声任务：强信号优先、泛词不误触发', () => {
  const cases = [
    ['把代码提交并推送', 'gstack_ship'],
    ['一有新内容就通知我', 'firecrawl_monitor'],
    ['读一下这个数据看板里的指标', 'firecrawl_dashboard_reporting'],
    ['帮我把这个 PDF 转成 markdown', 'firecrawl_parse'],
    ['帮我把这个想法变成方案再写实现计划', 'dev_brainstorm'],
    ['帮我整理一下这个 Word 文档，统一格式', 'office'],
    ['帮我把这个想法做成一个可扩展的模块', 'codebase_design'],
    ['这个库升级后报错，怎么配置', 'firecrawl_developer_index'],
    ['帮我把 Firecrawl 集成到我的应用中', 'firecrawl_build'],
    ['把整个网站下载下来', 'firecrawl_download'],
  ];
  for (const [query, expected] of cases) {
    const hits = routeText(query, 3);
    assert.equal(hits[0]?.id, expected, `「${query}」命中了 ${hits[0]?.id}`);
  }
  for (const query of ['帮我设计一个 logo', '帮我做一个数据看板', '帮我分析一下这份销售数据', '把 markdown 转成 PDF', '帮我把这段文字翻译成英文']) {
    assert.deepEqual(routeText(query, 3), [], `「${query}」不应命中`);
  }
});

test('规则支持 exclude 排除冲突任务，routing.json 声明 stopwords 与 exclude', async () => {
  assert.ok(Array.isArray(routing.stopwords) && routing.stopwords.length > 0);
  for (const rule of routing.rules) {
    if (rule.exclude !== undefined) assert.ok(Array.isArray(rule.exclude), `${rule.id} exclude`);
  }
  const { route, loadRouting } = await import(new URL('../skills/xcskill-hub/scripts/route.mjs', import.meta.url).href);
  const decision = route('读一下这个数据看板里的指标', loadRouting(), { top: 3 });
  assert.equal(decision.matches[0].id, 'firecrawl_dashboard_reporting');
  assert.equal(decision.confidence, 'high');
  assert.equal(decision.matches[0].confidence, 'high');
  assert.deepEqual(route('帮我做一个数据看板', loadRouting(), { top: 3 }).matches, []);
});

test('SKILL.md 指向路由脚本并写清执行顺序', () => {
  const content = readFileSync(join(hub, 'SKILL.md'), 'utf8');
  assert.match(content, /scripts\/route\.mjs/);
  assert.match(content, /xcskill-hub/);
  assert.ok(!/dsh-skill-hub/.test(content));
});

test('新增路由覆盖 PPT、Blender、ArchLens 与工程方法链', () => {
  const cases = [
    ['帮我做一份产品汇报的 PPT', 'ppt_master'],
    ['用 Blender 按这个参考图建一个三维模型', 'blender_modeling'],
    ['帮我看看这个项目的循环依赖和重构影响面', 'archlens'],
    ['我想加个功能，帮我先头脑风暴一下再写实现计划', 'dev_brainstorm'],
    ['把这个需求拆成步骤，写一份实现计划', 'dev_plan'],
    ['按这个计划开始实现，每个检查点验证一下', 'dev_execute'],
    ['用 TDD 先写失败的测试再实现', 'dev_tdd'],
    ['测试挂了，帮我系统排查一下原因', 'dev_debug'],
    ['改完了，声称完成之前先验证一下', 'dev_verify'],
    ['用 git worktree 单独开个工作区做改动', 'dev_worktree'],
    ['这个分支做完了，帮我收尾清理 worktree', 'dev_finish'],
    ['派几个子代理并行推进这三个独立任务', 'dev_parallel'],
  ];
  for (const [query, expected] of cases) {
    const hits = routeText(query, 1);
    assert.equal(hits[0]?.id, expected, `「${query}」命中了 ${hits[0]?.id}`);
  }
  const rules = new Map(routing.rules.map((rule) => [rule.id, rule]));
  assert.deepEqual(rules.get('dev_brainstorm').load, ['brainstorming', 'writing-plans']);
  assert.deepEqual(rules.get('dev_finish').load, ['finishing-a-development-branch', 'verification-before-completion']);
  assert.deepEqual(rules.get('ppt_master').load, ['ppt-master']);
});

test('精选清单、逐个说明与可移植数量一致', () => {
  const curated = readFileSync(join(hub, 'references', 'curated.md'), 'utf8');
  const skillsMd = readFileSync(join(hub, 'references', 'skills.md'), 'utf8');
  for (const name of ['xcskill-hub', 'de-ai-flavor', 'graphify', 'reverse-engineer-anything', 'firecrawl-search', 'ppt-master', 'blender-modeling', 'archlens', 'brainstorming', 'office']) {
    assert.ok(curated.includes('`' + name + '`'), `curated.md 缺少 ${name}`);
  }
  assert.ok(curated.includes('78 个可移植技能'));
  assert.ok(curated.includes('28 个宿主附带技能'));
  assert.ok(curated.includes('合计 **106 个技能**'));
  assert.match(skillsMd, /### reverse-engineer-anything/);
  assert.ok(!/^### brainstorming$/m.test(skillsMd), 'brainstorming 是宿主附带技能，不应算作可移植技能条目');
  assert.match(skillsMd, /curated\.md/);
});

test('audit-skills 盘点仓库技能并与文档对账', () => {
  const run = spawnSync(process.execPath, [join(root, 'scripts', 'audit-skills.mjs'), '--root', join(root, 'skills'), '--json'], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  const report = JSON.parse(run.stdout);
  assert.equal(report.summary.skills, 2);
  assert.equal(report.summary.portable, 2);
  assert.equal(report.summary.rules, routing.rules.length);
  assert.equal(report.summary.errors, 0);
  assert.deepEqual(report.skills.map((skill) => skill.name).sort(), ['de-ai-flavor', 'xcskill-hub']);
  assert.equal(report.summary.curatedMdCovered, 2);
  const codes = report.issues.map((issue) => issue.code);
  assert.ok(!codes.includes('missing-from-skills-md'));
  assert.ok(!codes.includes('missing-from-curated-md'));
  assert.ok(!codes.includes('not-routed'));
});

test('audit-skills 报告缺失描述并返回非零', () => {
  const dir = mkdtempSync(join(tmpdir(), 'myall-skills-audit-'));
  try {
    mkdirSync(join(dir, 'demo-skill'));
    writeFileSync(join(dir, 'demo-skill', 'SKILL.md'), '---\nname: demo-skill\ndescription: Use when testing audit.\n---\nbody\n', 'utf8');
    mkdirSync(join(dir, 'broken-skill'));
    writeFileSync(join(dir, 'broken-skill', 'SKILL.md'), '---\nname: broken-skill\n---\nbody\n', 'utf8');
    const run = spawnSync(process.execPath, [join(root, 'scripts', 'audit-skills.mjs'), '--root', dir, '--json'], { encoding: 'utf8' });
    assert.equal(run.status, 1);
    const report = JSON.parse(run.stdout);
    const codes = report.issues.map((issue) => issue.code);
    assert.ok(codes.includes('missing-description'));
    assert.ok(codes.includes('missing-from-curated-md'));
    assert.equal(report.summary.skills, 2);
    assert.equal(report.summary.errors, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('validate:skills 通过', () => {
  const run = spawnSync(process.execPath, [join(root, 'scripts', 'validate-skills.mjs')], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr + run.stdout);
  assert.match(run.stdout, /validate:skills 通过/);
});
