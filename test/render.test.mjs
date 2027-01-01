import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { scan } from '../lib/scan.js';
import { renderReport, renderJson } from '../lib/render.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(path.join(root, rel), 'utf8');

test('renderReport：中文报告包含分数、免责声明与结构项具体标题', () => {
  const report = renderReport(scan(read('test/fixtures/ai-zh.txt')));
  assert.match(report, /去 AI 味体检报告/);
  assert.match(report, /模式风险分：100\/100/);
  assert.match(report, /不是「AI 生成概率」/);
  assert.match(report, /公式化结尾/);
  assert.match(report, /公式化开头/);
  assert.match(report, /文本指标/);
});

test('renderReport：英文报告使用英文标签与 pts', () => {
  const report = renderReport(scan(read('test/fixtures/ai-en.txt')), { locale: 'en' });
  assert.match(report, /De-AI-Flavor Report/);
  assert.match(report, /Pattern risk score/);
  assert.match(report, /pts/);
  assert.match(report, /Text metrics/);
});

test('renderReport：空结果与缺字段不崩溃', () => {
  const report = renderReport({});
  assert.match(report, /0\/100/);
  const none = renderReport({ score: 0, risk: 'low', language: 'zh', profile: 'general', findings: [], metrics: { units: 0 } });
  assert.match(none, /没有发现明显的模板化模式/);
});

test('renderJson：可被 JSON.parse 且与 scan 结果等价', () => {
  const result = scan(read('test/fixtures/ai-en.txt'));
  assert.deepEqual(JSON.parse(renderJson(result)), result);
});

test('插件包元数据：locale 文案完整、detail 文件存在、icon 合法且 ≤256KiB', () => {
  const pluginDir = path.join(root, 'packages/dsh-deai');
  for (const lang of ['zh', 'en']) {
    const locale = JSON.parse(readFileSync(path.join(pluginDir, `locale/${lang}.json`), 'utf8'));
    assert.ok(locale.meta.title.length > 0);
    assert.ok(locale.meta.description.length > 20);
    assert.ok(existsSync(path.join(pluginDir, locale.meta.detail)), 'detail 文件必须存在');
  }
  const icon = path.join(pluginDir, 'assets/icon.png');
  const size = statSync(icon).size;
  assert.ok(size > 100 && size <= 256 * 1024, `icon 大小异常：${size}`);
  const head = readFileSync(icon).subarray(0, 8).toString('hex');
  assert.equal(head, '89504e470d0a1a0a', 'icon 必须是 PNG');
  const plugin = JSON.parse(read('packages/dsh-deai/package.json'));
  assert.equal(plugin.exports['./icon'], './assets/icon.png');
  assert.equal(plugin.exports['./rewrite'], './lib/rewrite.js');
  assert.equal(plugin.exports['./scan'], './lib/scan.js');
  assert.equal(plugin.icon, './assets/icon.png');
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.exports['./rewrite'], './lib/rewrite.js');
  assert.equal(pkg.exports['./scan'], './lib/scan.js');
  assert.equal(pkg.exports['./cli'], './lib/cli.js');
  assert.equal(pkg.dsh, undefined);
});

test('仓库发布物齐全：README、CHANGELOG、LICENSE、CONTRIBUTING、CI', () => {
  for (const rel of ['README.md', 'README.en.md', 'CHANGELOG.md', 'LICENSE', 'CONTRIBUTING.md', 'docs/README.md', 'docs/guide.html', 'skills/README.md', '.github/workflows/ci.yml']) {
    assert.ok(existsSync(path.join(root, rel)), `缺少 ${rel}`);
  }
  const license = read('LICENSE');
  assert.match(license, /MIT License/);
  assert.match(license, /zcx/);
});
