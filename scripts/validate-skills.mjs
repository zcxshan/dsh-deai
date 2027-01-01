#!/usr/bin/env node
/**
 * 校验仓库里的技能：
 *   - 每个 skills/<name>/SKILL.md 有合法 frontmatter（name 与目录同名、description 非空且不超过 1024 字符）；
 *   - 内置通用技能（de-ai-flavor、xcskill-hub）的文本不依赖某个宿主（不得出现 dsh / deepseek / deai_scan）；
 *   - xcskill-hub 的路由表结构合法：id 唯一、字段齐全、examples 为字符串、每个示例都能路由回本规则；
 *   - 路由表引用的技能名格式合法。
 * 用法：node scripts/validate-skills.mjs [--verbose]
 */
import { readdirSync, statSync, existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const skillsDir = join(root, 'skills');
const failures = [];
const notes = [];

function fail(message) { failures.push(message); }
function note(message) { notes.push(message); }

function checkFrontmatter(dir, file) {
  const raw = readFileSync(file, 'utf8');
  if (!raw.startsWith('---\n') && !raw.startsWith('---\r\n')) { fail(`${dir}/SKILL.md: 缺少 frontmatter 起始 ---`); return null; }
  const end = raw.indexOf('\n---', 3);
  if (end < 0) { fail(`${dir}/SKILL.md: frontmatter 未闭合`); return null; }
  const fm = raw.slice(raw.indexOf('\n') + 1, end).split(/\r?\n/);
  const meta = {};
  for (const line of fm) {
    const m = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (m) meta[m[1]] = m[2].replace(/^["']|["']$/g, '').trim();
  }
  if (meta.name !== dir) fail(`${dir}/SKILL.md: name「${meta.name || ''}」与目录名不一致`);
  if (!meta.description) fail(`${dir}/SKILL.md: description 为空`);
  else {
    if (meta.description.length > 1024) fail(`${dir}/SKILL.md: description 超过 1024 字符（${meta.description.length}）`);
    if (!/Use when/i.test(meta.description)) fail(`${dir}/SKILL.md: description 缺少「Use when」触发说明`);
  }
  const body = raw.slice(end + 4).trim();
  if (!body) fail(`${dir}/SKILL.md: 正文为空`);
  return { raw, meta, body };
}

const dirs = readdirSync(skillsDir).filter((name) => {
  try { return statSync(join(skillsDir, name)).isDirectory(); } catch { return false; }
});
const skillNames = new Set();
for (const dir of dirs.sort()) {
  const file = join(skillsDir, dir, 'SKILL.md');
  if (!existsSync(file)) { fail(`skills/${dir}: 缺少 SKILL.md`); continue; }
  const parsed = checkFrontmatter(dir, file);
  if (parsed) skillNames.add(parsed.meta.name);
  if (parsed && dir.length > 64) fail(`skills/${dir}: 目录名过长`);
}
note(`已校验 ${dirs.length} 个仓库技能：${dirs.sort().join(', ')}`);

const HOST_RE = /\bdsh\b|deepseek|deai_scan/i;
function walkFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walkFiles(p));
    else if (/\.(md|json|mjs|js|yml|yaml|txt)$/.test(name)) out.push(p);
  }
  return out;
}
const skillFiles = [
  ...walkFiles(join(skillsDir, 'xcskill-hub')),
  join(skillsDir, 'de-ai-flavor', 'SKILL.md'),
];
for (const file of skillFiles) {
  const rel = file.slice(root.length + 1).replace(/\\/g, '/');
  const text = readFileSync(file, 'utf8');
  // curated.md 是本机完整盘点，需要列出宿主附带技能名，不做宿主无关性扫描。
  if (rel !== 'skills/xcskill-hub/references/curated.md' && HOST_RE.test(text)) fail(`${rel}: 出现宿主依赖字样（dsh/deepseek/deai_scan）`);
  if (text.length > 16000 && file.endsWith('SKILL.md')) fail(`${rel}: SKILL.md 过长（${text.length} 字符），保持 ≤16000`);
}
if (!skillNames.has('de-ai-flavor')) fail('缺少内置技能 skills/de-ai-flavor');
if (!skillNames.has('xcskill-hub')) fail('缺少内置技能 skills/xcskill-hub');

const routingFile = join(skillsDir, 'xcskill-hub', 'references', 'routing.json');
if (!existsSync(routingFile)) fail('缺少 skills/xcskill-hub/references/routing.json');
else {
  let routing;
  try { routing = JSON.parse(readFileSync(routingFile, 'utf8')); } catch (err) { fail(`routing.json 不是合法 JSON: ${err.message}`); routing = null; }
  if (routing) {
    if (routing.schema !== 1) fail('routing.json: schema 应为 1');
    if (!Array.isArray(routing.rules) || routing.rules.length === 0) fail('routing.json: rules 为空');
    if (!Array.isArray(routing.stopwords) || routing.stopwords.length === 0) fail('routing.json: stopwords 为空');
    for (const word of routing.stopwords || []) if (typeof word !== 'string' || !word.trim()) fail('routing.json: stopwords 含非法项');
    const { routeText } = await import(pathToFileURL(join(skillsDir, 'xcskill-hub', 'scripts', 'route.mjs')).href);
    const seen = new Set();
    const RULE_ID_RE = /^[a-z0-9][a-z0-9_-]*$/;
    const NAME_RE = /^[a-z0-9][a-z0-9-]*$/;
    for (const rule of routing.rules || []) {
      const where = `routing.json#${rule.id || '?'}`;
      if (!rule.id || !RULE_ID_RE.test(rule.id)) fail(`${where}: id 非法`);
      if (seen.has(rule.id)) fail(`${where}: id 重复`);
      seen.add(rule.id);
      if (typeof rule.title !== 'string' || !rule.title.trim()) fail(`${where}: title 为空`);
      if (typeof rule.priority !== 'number') fail(`${where}: priority 不是数字`);
      if (!Array.isArray(rule.strong) || rule.strong.length === 0) fail(`${where}: strong 为空`);
      if (!Array.isArray(rule.keywords) || rule.keywords.length === 0) fail(`${where}: keywords 为空`);
      for (const term of [...(rule.strong || []), ...(rule.keywords || [])]) {
        if (typeof term !== 'string' || !term.trim()) fail(`${where}: strong/keywords 含非法项`);
      }
      if (rule.exclude !== undefined) {
        if (!Array.isArray(rule.exclude)) fail(`${where}: exclude 必须是数组`);
        else for (const term of rule.exclude) {
          if (typeof term !== 'string' || !term.trim()) { fail(`${where}: exclude 含非法项`); continue; }
          if (term.startsWith('re:')) {
            try { new RegExp(term.slice(3), 'u'); } catch (err) { fail(`${where}: exclude 正则非法「${term}」: ${err.message}`); }
          }
        }
      }
      if (!Array.isArray(rule.load) || rule.load.length === 0) fail(`${where}: load 为空`);
      for (const name of rule.load || []) if (!NAME_RE.test(name)) fail(`${where}: load 名称非法「${name}」`);
      if (typeof rule.note !== 'string' || !rule.note.trim()) fail(`${where}: note 为空`);
      if (!Array.isArray(rule.examples) || rule.examples.length === 0) fail(`${where}: examples 为空`);
      for (const ex of rule.examples || []) {
        if (typeof ex !== 'string' || !ex.trim()) { fail(`${where}: examples 必须是非空字符串`); continue; }
        const top = routeText(ex, routing, { top: 1 })[0];
        if (!top || top.id !== rule.id) fail(`${where}: 示例「${ex}」路由到了 ${top ? top.id : '无'}`);
      }
      for (const alt of rule.alternatives || []) {
        if (!Array.isArray(alt.when) || alt.when.length === 0) fail(`${where}: alternatives.when 为空`);
        if (!Array.isArray(alt.load) || alt.load.length === 0) fail(`${where}: alternatives.load 为空`);
        for (const name of alt.load) if (!NAME_RE.test(name)) fail(`${where}: alternatives.load 名称非法「${name}」`);
      }
    }
    note(`routing.json: ${routing.rules.length} 条规则、${seen.size} 个唯一 id、示例全部可路由`);
  }
}

const readmeFile = join(skillsDir, 'README.md');
if (!existsSync(readmeFile)) fail('缺少 skills/README.md');

if (failures.length) {
  console.error(`validate:skills 失败（${failures.length} 项）：`);
  for (const f of failures) console.error(' - ' + f);
  process.exitCode = 1;
} else {
  for (const n of notes) console.log('ok: ' + n);
  console.log(`validate:skills 通过：${skillNames.size} 个技能、路由表与宿主无关性检查均通过`);
}
