import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { scan, maskText, detectLanguage, splitSentences, countUnits } from '../lib/scan.js';

const here = dirname(fileURLToPath(import.meta.url));
const fixture = (name) => readFileSync(join(here, 'fixtures', name), 'utf8');

test('典型 AI 腔中文样本应判为高风险', () => {
  const r = scan(fixture('ai-zh.txt'));
  assert.equal(r.language, 'zh');
  assert.ok(r.score >= 50, `score=${r.score}`);
  assert.equal(r.risk, 'high');
});

test('自然中文样本应判为低风险', () => {
  const r = scan(fixture('human-zh.txt'));
  assert.equal(r.language, 'zh');
  assert.ok(r.score < 25, `score=${r.score}`);
  assert.equal(r.risk, 'low');
});

test('典型 AI 腔英文样本应判为高风险', () => {
  const r = scan(fixture('ai-en.txt'));
  assert.equal(r.language, 'en');
  assert.ok(r.score >= 50, `score=${r.score}`);
  assert.equal(r.risk, 'high');
});

test('自然英文样本应判为低风险', () => {
  const r = scan(fixture('human-en.txt'));
  assert.equal(r.language, 'en');
  assert.ok(r.score < 25, `score=${r.score}`);
  assert.equal(r.risk, 'low');
});

test('每条 finding 都带可解释的证据、建议和扣分', () => {
  const r = scan(fixture('ai-zh.txt'));
  assert.ok(r.findings.length >= 4);
  for (const f of r.findings) {
    assert.ok(typeof f.category === 'string' && f.category.length > 0);
    assert.ok(typeof f.title === 'string' && f.title.length > 0);
    assert.ok(typeof f.advice === 'string' && f.advice.length > 0);
    assert.ok(Array.isArray(f.evidence));
    assert.ok(f.deduction > 0);
  }
  // 扣分从高到低排序
  for (let i = 1; i < r.findings.length; i++) {
    assert.ok(r.findings[i - 1].deduction >= r.findings[i].deduction);
  }
  const cliche = r.findings.find((f) => f.category === 'cliche');
  assert.ok(cliche, '应命中 cliche');
  assert.ok(cliche.evidence.some((e) => e.text.includes('值得注意的是')));
});

test('代码块、行内代码、URL 与 HTML 标签中的词不计入命中', () => {
  const text = [
    '```',
    '值得注意的是 综上所述 赋能',
    '```',
    '`delve` `unlock`',
    'https://example.com/delve/tapestry',
    '<span data-x="leverage">ok</span>',
  ].join('\n');
  const masked = maskText(text);
  assert.ok(!masked.includes('值得注意的是'));
  assert.ok(!masked.includes('delve'));
  assert.ok(!masked.includes('leverage'));
  const r = scan(text);
  assert.equal(r.findings.length, 0, JSON.stringify(r.findings));
  assert.equal(r.score, 0);
});

test('遮罩不改变文本长度与换行结构', () => {
  const text = '前\n```\nabc\n```\n中 `code` 后 https://a.b/c';
  const masked = maskText(text);
  assert.equal(masked.length, text.length);
  assert.equal(masked.split('\n').length, text.split('\n').length);
});

test('语言检测：zh / en / mixed / unknown', () => {
  assert.equal(detectLanguage('这是中文。'), 'zh');
  assert.equal(detectLanguage('This is an English sentence.'), 'en');
  assert.equal(detectLanguage('这是中文 mixed with English words 一起。'), 'mixed');
  assert.equal(detectLanguage('   '), 'unknown');
});

test('空文本与空白文本返回 0 分且不崩溃', () => {
  for (const text of ['', '   \n\n  ']) {
    const r = scan(text);
    assert.equal(r.score, 0);
    assert.equal(r.risk, 'low');
    assert.equal(r.language, 'unknown');
    assert.deepEqual(r.findings, []);
  }
});

test('极短文本不崩溃、不给高分', () => {
  const r = scan('值得注意的是，这句话很短。');
  assert.ok(r.score < 25, `score=${r.score}`);
  assert.equal(r.risk, 'low');
});

test('学术 profile 对正式连接词更宽容', () => {
  const text = fixture('academic-zh.txt');
  const general = scan(text, { profile: 'general' });
  const academic = scan(text, { profile: 'academic' });
  assert.ok(academic.score < general.score, `academic=${academic.score} general=${general.score}`);
});

test('商务 profile 对营销词更敏感', () => {
  const text = fixture('marketing-zh.txt');
  const general = scan(text, { profile: 'general' });
  const business = scan(text, { profile: 'business' });
  assert.ok(business.score >= general.score, `business=${business.score} general=${general.score}`);
});

test('小说 profile 对意象词更宽容', () => {
  const text = '她望着远方的灯塔，想起那个夏天。海风把窗帘吹起来，桌上的信纸沙沙响。';
  const general = scan(text, { profile: 'general' });
  const fiction = scan(text, { profile: 'fiction' });
  assert.ok(fiction.score <= general.score, `fiction=${fiction.score} general=${general.score}`);
});

test('结构检测：清单体与段尾升华', () => {
  const list = scan('我们需要关注以下几点：\n\n- 第一点内容比较长一些\n- 第二点内容比较长一些\n- 第三点内容比较长一些\n- 第四点内容比较长一些\n- 第五点内容比较长一些\n');
  assert.ok(list.findings.some((f) => f.category === 'structure' && f.id === 'list-heavy'), JSON.stringify(list.findings));
});

test('中英混排文本能同时命中中英词表', () => {
  const r = scan('值得注意的是，这个平台 leverages cutting-edge algorithms 来 unlock 新机遇。不仅如此，它还赋能团队。');
  const cats = new Set(r.findings.map((f) => f.category));
  assert.ok(cats.has('cliche') || cats.has('hype') || cats.has('template'), [...cats].join(','));
  assert.ok(r.metrics.cjkChars > 0 && r.metrics.latinWords > 0);
});

test('splitSentences 与 countUnits 的基本行为', () => {
  const s = splitSentences('第一句。第二句！Third one? Yes.');
  assert.deepEqual(s, ['第一句', '第二句', 'Third one', 'Yes']);
  assert.equal(countUnits('你好 world'), 3);
  assert.equal(countUnits('hello world 123'), 3);
});

test('超长文本不崩溃且分数被限制在 0–100', () => {
  const big = fixture('ai-zh.txt').repeat(30);
  const r = scan(big);
  assert.ok(r.score >= 0 && r.score <= 100);
  assert.equal(Number.isInteger(r.score), true);
});
