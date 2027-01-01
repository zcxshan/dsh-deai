#!/usr/bin/env node
/**
 * 盘点本机已安装技能，并与 xcskill-hub 的 routing.json、skills.md、curated.md 对账。
 * 用法：node scripts/audit-skills.mjs [--root <技能目录>]... [--extra-root <宿主技能目录>]... [--json]
 * 默认根目录是 ~/.agents/skills（可移植技能）；--root 可覆盖/追加可移植根，--extra-root 追加宿主附带技能根。
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const hubDir = join(repoRoot, 'skills', 'xcskill-hub');
const issues = [];
const skills = [];

function addIssue(level, code, message) {
  issues.push({ level, code, message });
}

function parseFrontmatter(raw) {
  const text = raw.replace(/\r\n/g, '\n');
  if (!text.startsWith('---\n')) return { error: '缺少 frontmatter 起始 ---' };
  const end = text.indexOf('\n---', 4);
  if (end < 0) return { error: 'frontmatter 未闭合' };
  const lines = text.slice(4, end).split('\n');
  const meta = {};
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const m = /^([A-Za-z0-9_-]+):(?:[ \t]+(.*))?$/.exec(line);
    if (!m) { i += 1; continue; }
    const key = m[1];
    let value = (m[2] || '').trim();
    if (/^[|>][+-]?$/.test(value)) {
      const block = [];
      i += 1;
      while (i < lines.length && (/^[ \t]+/.test(lines[i]) || lines[i].trim() === '')) {
        block.push(lines[i].replace(/^[ \t]+/, ''));
        i += 1;
      }
      value = value.startsWith('>') ? block.join(' ').replace(/\s+/g, ' ').trim() : block.join('\n').trim();
      meta[key] = value;
      continue;
    }
    value = value.replace(/^["']|["']$/g, '');
    meta[key] = value;
    i += 1;
  }
  return { meta };
}

function listFiles(dir) {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = listFiles(p);
      files += sub.files;
      bytes += sub.bytes;
    } else if (entry.isFile()) {
      files += 1;
      bytes += statSync(p).size;
    }
  }
  return { files, bytes };
}

function scanRoot(root, rootKind) {
  if (!existsSync(root)) {
    addIssue('error', 'root-missing', `技能目录不存在：${root}`);
    return;
  }
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    const dir = join(root, entry.name);
    const skillFile = join(dir, 'SKILL.md');
    if (!existsSync(skillFile)) {
      addIssue('warn', 'missing-skill-md', `${root}${entry.name} 缺少 SKILL.md，跳过`);
      continue;
    }
    const parsed = parseFrontmatter(readFileSync(skillFile, 'utf8'));
    if (parsed.error) {
      addIssue('error', 'invalid-frontmatter', `${entry.name}/SKILL.md：${parsed.error}`);
      continue;
    }
    const name = parsed.meta.name || '';
    if (!name) addIssue('error', 'missing-name', `${entry.name}/SKILL.md：frontmatter 缺少 name`);
    if (!parsed.meta.description) addIssue('error', 'missing-description', `${entry.name}/SKILL.md：frontmatter 缺少 description`);
    if (name && name !== entry.name) {
      addIssue('warn', 'dir-name-mismatch', `${entry.name}/SKILL.md 的 name 是 ${name}（目录名 ${entry.name}）`);
    }
    const size = listFiles(dir);
    skills.push({
      root,
      rootKind,
      dir: entry.name,
      name: name || entry.name,
      manual: parsed.meta['disable-model-invocation'] === 'true',
      descriptionLength: (parsed.meta.description || '').length,
      files: size.files,
      kb: Math.round(size.bytes / 1024),
      hasScripts: existsSync(join(dir, 'scripts')),
      hasReferences: existsSync(join(dir, 'references')),
      hasAssets: existsSync(join(dir, 'assets')),
    });
  }
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    addIssue('error', 'routing-unreadable', `无法读取 ${path}：${error.message}`);
    return null;
  }
}

function headingSet(markdown) {
  return new Set([...markdown.matchAll(/^###\s+(.+?)\s*$/gm)].map((match) => match[1].trim()));
}

function runAudit(roots, extraRoots) {
  for (const root of roots) scanRoot(root, 'portable');
  for (const root of extraRoots) scanRoot(root, 'extra');

  const byName = new Map();
  for (const skill of skills) {
    if (byName.has(skill.name)) {
      addIssue('error', 'duplicate-name', `技能名 ${skill.name} 出现多次：${byName.get(skill.name).root}${byName.get(skill.name).dir} 与 ${skill.root}${skill.dir}`);
    } else {
      byName.set(skill.name, skill);
    }
  }

  const routing = readJson(join(hubDir, 'references', 'routing.json'));
  const ruleCount = Array.isArray(routing?.rules) ? routing.rules.length : 0;
  const targets = new Set();
  for (const rule of routing?.rules || []) {
    for (const name of rule.load || []) targets.add(name);
    for (const alt of rule.alternatives || []) {
      for (const name of alt.load || []) targets.add(name);
    }
  }

  const manualNames = skills.filter((skill) => skill.manual).map((skill) => skill.name);
  const autoSkills = skills.filter((skill) => !skill.manual);
  if (routing) {
    for (const skill of autoSkills) {
      if (skill.rootKind === 'portable' && !targets.has(skill.name)) addIssue('warn', 'not-routed', `${skill.name} 可被模型自动加载，但没有出现在任何路由规则的 load/alternatives 中`);
    }
    for (const skill of skills) {
      if (skill.manual && targets.has(skill.name)) addIssue('warn', 'manual-but-routed', `${skill.name} 标记为仅手动，却被路由规则指向`);
    }
    for (const target of targets) {
      if (!byName.has(target)) addIssue('info', 'route-target-not-installed', `路由目标 ${target} 不在本次扫描到的技能目录中（可能由宿主/插件提供，或尚未安装）`);
    }
  }

  const skillsMdPath = join(hubDir, 'references', 'skills.md');
  const curatedMdPath = join(hubDir, 'references', 'curated.md');
  const headings = existsSync(skillsMdPath) ? headingSet(readFileSync(skillsMdPath, 'utf8')) : new Set();
  const curatedText = existsSync(curatedMdPath) ? readFileSync(curatedMdPath, 'utf8') : '';
  if (!existsSync(skillsMdPath)) addIssue('warn', 'missing-skills-md', `缺少 ${skillsMdPath}`);
  if (!existsSync(curatedMdPath)) addIssue('warn', 'missing-curated-md', `缺少 ${curatedMdPath}`);
  for (const skill of skills) {
    if (skill.rootKind === 'portable' && existsSync(skillsMdPath) && !headings.has(skill.name)) {
      addIssue('warn', 'missing-from-skills-md', `${skill.name} 没有出现在 skills.md 的条目里（请核对 name 或补充说明）`);
    }
    if (existsSync(curatedMdPath) && !curatedText.includes('`' + skill.name + '`')) {
      addIssue('warn', 'missing-from-curated-md', `${skill.name} 没有出现在 curated.md（需在反引号中列出）`);
    }
  }
  const portableNames = new Set(skills.filter((skill) => skill.rootKind === 'portable').map((skill) => skill.name));
  for (const heading of headings) {
    if (!portableNames.has(heading)) addIssue('warn', 'stale-skills-md-entry', `skills.md 有 ${heading} 条目，但本次扫描的可移植技能里没有同名技能`);
  }

  const coveredBySkillsMd = skills.filter((skill) => skill.rootKind === 'portable' && headings.has(skill.name)).length;
  const coveredByCurated = skills.filter((skill) => curatedText.includes('`' + skill.name + '`')).length;
  return {
    roots: { portable: roots, extra: extraRoots },
    summary: {
      skills: skills.length,
      portable: skills.filter((skill) => skill.rootKind === 'portable').length,
      extra: skills.filter((skill) => skill.rootKind === 'extra').length,
      auto: autoSkills.length,
      manual: manualNames.length,
      rules: ruleCount,
      targets: targets.size,
      skillsMdCovered: coveredBySkillsMd,
      curatedMdCovered: coveredByCurated,
      errors: issues.filter((issue) => issue.level === 'error').length,
      warnings: issues.filter((issue) => issue.level === 'warn').length,
      info: issues.filter((issue) => issue.level === 'info').length,
    },
    skills,
    issues,
  };
}

function help() {
  return [
    '用法: node scripts/audit-skills.mjs [--root <技能目录>]... [--extra-root <宿主技能目录>]... [--json]',
    '  --root <dir>        可移植技能根目录（其下每个子目录放一个 SKILL.md）；可重复；显式给出时替代默认的 ~/.agents/skills',
    '  --extra-root <dir>  额外扫描宿主/插件提供的技能根目录；可重复；未给 --root 时仍会扫描默认 ~/.agents/skills',
    '  --json        输出机器可读结果',
    '  --help        显示本帮助',
    '对账内容：frontmatter、目录名/name 不一致、未路由的可移植技能、仅手动却被路由、路由目标缺失、skills.md（可移植）与 curated.md（全部）的覆盖。',
  ].join('\n');
}

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log(help());
  process.exit(0);
}
const json = args.includes('--json');
const roots = [];
const extraRoots = [];
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === '--root') {
    const value = args[i + 1];
    if (!value) { console.error('--root 需要一个目录'); process.exit(1); }
    roots.push(resolve(value));
    i += 1;
  } else if (args[i] === '--extra-root') {
    const value = args[i + 1];
    if (!value) { console.error('--extra-root 需要一个目录'); process.exit(1); }
    extraRoots.push(resolve(value));
    i += 1;
  }
}
if (roots.length === 0) roots.push(join(homedir(), '.agents', 'skills'));

const report = runAudit(roots, extraRoots);
if (json) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`可移植根目录：${report.roots.portable.join('、')}`);
  if (report.roots.extra.length) console.log(`宿主附带根目录：${report.roots.extra.join('、')}`);
  console.log(`技能：${report.summary.skills}（可移植 ${report.summary.portable}，宿主附带 ${report.summary.extra}；自动 ${report.summary.auto}，仅手动 ${report.summary.manual}）`);
  console.log(`路由：${report.summary.rules} 条规则、${report.summary.targets} 个目标`);
  if (issues.length === 0) {
    console.log('对账结果：全部一致，没有问题。');
  } else {
    const order = { error: 0, warn: 1, info: 2 };
    const sorted = [...issues].sort((a, b) => order[a.level] - order[b.level]);
    console.log('问题：');
    for (const issue of sorted) console.log(`  [${issue.level}] ${issue.code}: ${issue.message}`);
  }
  console.log(`覆盖：skills.md ${report.summary.skillsMdCovered}/${report.summary.portable}，curated.md ${report.summary.curatedMdCovered}/${report.summary.skills}；error ${report.summary.errors}、warn ${report.summary.warnings}、info ${report.summary.info}`);
}
if (report.summary.errors > 0) process.exitCode = 1;
