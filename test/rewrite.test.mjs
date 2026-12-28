import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  analyze,
  applyFixes,
  buildSystemPrompt,
  buildRewritePrompt,
  compareRewrite,
} from '../lib/rewrite.js';

const aiZh = readFileSync(new URL('./fixtures/ai-zh.txt', import.meta.url), 'utf8');
const humanZh = readFileSync(new URL('./fixtures/human-zh.txt', import.meta.url), 'utf8');
const aiEn = readFileSync(new URL('./fixtures/ai-en.txt', import.meta.url), 'utf8');

test('analyze：AI 中文样本给出可自动修正的问题与结构建议', () => {
  const a = analyze(aiZh);
  assert.equal(a.scan.risk, 'high');
  assert.ok(a.issues.length > 0);
  const auto = a.issues.filter((i) => i.kind === 'auto');
  const sug = a.issues.filter((i) => i.kind === 'suggestion');
  assert.ok(auto.length >= 5, '应识别出多个可替换套话');
  assert.ok(sug.some((i) => i.type === 'structure'), '应给出结构类建议');
  const fu = auto.find((i) => i.original === '赋能');
  assert.ok(fu, '应命中「赋能」');
  assert.equal(fu.replacement, '帮助');
});

test('analyze：自然文本不产生大量可修正项', () => {
  const a = analyze(humanZh);
  const auto = a.issues.filter((i) => i.kind === 'auto');
  assert.ok(auto.length <= 2, `自然文本不应有大量替换项，实际 ${auto.length}`);
});

test('applyFixes：应用全部自动修正后评分显著下降，且原文本不被修改', () => {
  const a = analyze(aiZh);
  const { text: fixed, applied } = applyFixes(aiZh, a);
  assert.ok(applied.length > 0);
  const after = analyze(fixed);
  assert.ok(after.scan.score < a.scan.score, `改后 ${after.scan.score} 应低于改前 ${a.scan.score}`);
  assert.ok(!fixed.includes('赋能'));
  assert.equal(aiZh.includes('赋能'), true, '原文本应保持不变');
});

test('applyFixes：只应用选中的 id', () => {
  const a = analyze(aiZh);
  const auto = a.issues.filter((i) => i.kind === 'auto');
  const only = applyFixes(aiZh, a, [auto[0].id]);
  assert.equal(only.applied.length, 1);
  assert.equal(only.applied[0].id, auto[0].id);
});

test('applyFixes：不破坏代码块、行内代码、URL 与 HTML 标签', () => {
  const text = '请执行 `npm run build`，访问 https://example.com/赋能 查看 <div class="赋能">内容</div>。\n\n```js\nconst 赋能 = "闭环";\n```\n\n我们要赋能团队，形成闭环！';
  const a = analyze(text);
  const { text: fixed } = applyFixes(text, a);
  assert.ok(fixed.includes('`npm run build`'));
  assert.ok(fixed.includes('https://example.com/赋能'));
  assert.ok(fixed.includes('<div class="赋能">内容</div>'));
  assert.ok(fixed.includes('const 赋能 = "闭环";'));
  assert.ok(fixed.includes('帮助团队'), '正文中的套话应被替换');
  assert.ok(!fixed.includes('形成闭环'));
  assert.ok(fixed.includes('完整流程'));
});

test('applyFixes：英文套话按词边界替换并保留大小写', () => {
  const a = analyze(aiEn);
  const { text: fixed, applied } = applyFixes(aiEn, a);
  assert.ok(applied.length >= 5);
  assert.ok(!/\bdelve into\b/i.test(fixed));
  assert.ok(!/\bleverage\b/i.test(fixed));
  assert.ok(/use/i.test(fixed));
  assert.ok(!/\bFurthermore,/.test(fixed));
  const b = analyze(fixed);
  assert.ok(b.scan.score < a.scan.score, `改后 ${b.scan.score} 应低于改前 ${a.scan.score}`);
});

test('applyFixes：不误伤英文单词内部（如 unleash 不应命中 lease）', () => {
  const text = 'The landlord will lease the house to a new tenant.';
  const a = analyze(text);
  assert.equal(a.issues.filter((i) => i.kind === 'auto').length, 0);
});

test('applyFixes：删除型替换会吞掉紧跟的逗号', () => {
  const text = '综上所述，这个方案可行。';
  const a = analyze(text);
  const { text: fixed } = applyFixes(text, a);
  assert.ok(!fixed.includes('综上所述'));
  assert.ok(!fixed.startsWith('，'));
  assert.ok(fixed.startsWith('总之'));
});

test('applyFixes：空文本与无问题文本原样返回', () => {
  assert.deepEqual(applyFixes('', analyze('')).applied, []);
  const clean = '周六早上去菜市场，卖鱼的大姐说今天的鲈鱼新鲜，我买了两条。';
  const r = applyFixes(clean, analyze(clean));
  assert.equal(r.text, clean);
});

test('applyFixes：同一位置不重复替换（深入探讨 只替换一次）', () => {
  const text = '下面我们深入探讨这个问题。';
  const a = analyze(text);
  const { text: fixed } = applyFixes(text, a);
  assert.equal(fixed, '下面我们讨论这个问题。');
});

test('buildSystemPrompt：包含事实保留、代码保留与只输出正文的约束', () => {
  for (const profile of ['general', 'academic', 'business', 'fiction']) {
    const p = buildSystemPrompt(profile);
    assert.ok(p.includes('保留原意与全部事实'));
    assert.ok(p.includes('代码块'));
    assert.ok(p.includes('只输出改写后的完整文本'));
  }
  assert.ok(buildSystemPrompt('academic').includes('学术写作'));
});

test('buildRewritePrompt：包含诊断、问题清单与原文', () => {
  const a = analyze(aiZh);
  const p = buildRewritePrompt(aiZh, a);
  assert.ok(p.includes('【诊断】'));
  assert.ok(p.includes('AI 味评分'));
  assert.ok(p.includes('【原文】'));
  assert.ok(p.includes(aiZh.slice(0, 40)));
  assert.ok(p.includes('赋能'));
});

test('compareRewrite：返回改前改后评分与相似度', () => {
  const a = analyze(aiZh);
  const fixed = applyFixes(aiZh, a).text;
  const cmp = compareRewrite(aiZh, fixed);
  assert.ok(cmp.improved);
  assert.ok(cmp.delta < 0);
  assert.ok(cmp.changeRatio > 0 && cmp.changeRatio <= 1);
  const same = compareRewrite(humanZh, humanZh);
  assert.equal(same.changeRatio, 0);
  assert.equal(same.delta, 0);
});

test('analyze：超长文本性能可接受（<500ms）', () => {
  const big = aiZh.repeat(20);
  const t0 = performance.now();
  const a = analyze(big);
  const ms = performance.now() - t0;
  assert.ok(a.scan.score <= 100);
  assert.ok(ms < 500, `耗时 ${ms.toFixed(0)}ms`);
});
