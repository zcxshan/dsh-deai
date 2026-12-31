#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const routingPath = join(here, '..', 'references', 'routing.json');

export function loadRouting(path = routingPath) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function termMatches(term, text) {
  const t = String(term).toLowerCase();
  if (/[^\x00-\x7f]/.test(t)) return text.includes(t);
  const re = new RegExp('(?:^|[^a-z0-9])' + escapeRegExp(t) + '(?=$|[^a-z0-9])');
  return re.test(text);
}

export function scoreRule(rule, text) {
  const strong = [];
  const weak = [];
  for (const term of rule.strong || []) {
    if (termMatches(term, text)) strong.push(term);
  }
  for (const term of rule.keywords || []) {
    if (termMatches(term, text)) weak.push(term);
  }
  return { score: strong.length * 4 + weak.length, strong, weak };
}

export function routeText(query, routing = loadRouting(), options = {}) {
  const top = options.top ?? 5;
  const minScore = options.minScore ?? 1;
  const text = String(query || '').toLowerCase();
  const ranked = routing.rules
    .map((rule) => ({ rule, ...scoreRule(rule, text) }))
    .filter((entry) => entry.score >= minScore)
    .sort((a, b) =>
      b.score - a.score ||
      (b.rule.priority || 0) - (a.rule.priority || 0) ||
      a.rule.id.localeCompare(b.rule.id))
    .slice(0, top);
  return ranked.map(({ rule, score, strong, weak }) => ({
    id: rule.id,
    title: rule.title,
    score,
    strong,
    keywords: weak,
    load: rule.load || [],
    tools: rule.tools || [],
    alternatives: rule.alternatives || [],
    note: rule.note || '',
    priority: rule.priority || 0,
  }));
}

export function formatMatches(query, matches) {
  if (matches.length === 0) {
    return [
      `任务: ${query}`,
      '没有命中任何规则。请查看 references/skills.md 或向用户确认要用的技能；不要臆造不存在的 skill 或工具。',
    ].join('\n');
  }
  const lines = [`任务: ${query}`, '排名（分数 = strong×4 + keywords×1）:'];
  matches.forEach((match, index) => {
    const matched = [...match.strong, ...match.keywords];
    lines.push(`${index + 1}. [${match.score}] ${match.id} — ${match.title}`);
    lines.push(`   命中: ${matched.join(', ')}`);
    lines.push(`   先加载(skill 工具，按序): ${match.load.length ? match.load.join(' → ') : '（无需加载技能，直接调用工具）'}`);
    if (match.tools.length) lines.push(`   工具: ${match.tools.join(', ')}`);
    if (match.note) lines.push(`   说明: ${match.note}`);
    for (const alt of match.alternatives) {
      lines.push(`   备选: 当出现 [${alt.when.join(' / ')}] 时 → ${alt.load.join(' → ')}${alt.note ? `（${alt.note}）` : ''}`);
    }
  });
  lines.push('下一步: 用 skill 工具依次加载「先加载」列（一次可加载多个），再按技能说明调用工具。');
  lines.push('若第 1 项明显不贴切，改看第 2 项或「备选」；一次可以结合多条规则的技能链。');
  return lines.join('\n');
}

function parseCli(argv) {
  const options = { json: false, list: false, top: 5, help: false };
  const words = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--json') options.json = true;
    else if (arg === '--list') options.list = true;
    else if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--top') {
      const n = Number.parseInt(argv[i + 1], 10);
      if (Number.isInteger(n) && n > 0) {
        options.top = Math.min(n, 50);
        i += 1;
      }
    } else if (!arg.startsWith('--')) words.push(arg);
  }
  return { options, query: words.join(' ').trim() };
}

function helpText() {
  return [
    '用法: node route.mjs "<任务描述>" [--json] [--top N]',
    '      node route.mjs --list   列出全部路由规则',
    '零依赖脚本：读取同 skill 的 references/routing.json，按关键词匹配给出应加载的 skill 与工具。',
  ].join('\n');
}

function main() {
  const { options, query } = parseCli(process.argv.slice(2));
  const routing = loadRouting();
  if (options.help) {
    console.log(helpText());
    return;
  }
  if (options.list) {
    if (options.json) {
      console.log(JSON.stringify({ rules: routing.rules.map((r) => ({ id: r.id, title: r.title, load: r.load || [], tools: r.tools || [] })) }, null, 2));
      return;
    }
    for (const rule of routing.rules) {
      const load = (rule.load || []).length ? rule.load.join(' → ') : '（无需 skill）';
      console.log(`${rule.id}\t${rule.title}\t${load}`);
    }
    return;
  }
  if (!query) {
    console.error('缺少任务描述。\n' + helpText());
    process.exitCode = 1;
    return;
  }
  const matches = routeText(query, routing, { top: options.top });
  console.log(options.json
    ? JSON.stringify({ query, matches }, null, 2)
    : formatMatches(query, matches));
}

const isDirect = (() => {
  try {
    return Boolean(process.argv[1]) && pathToFileURL(process.argv[1]).href === import.meta.url;
  } catch {
    return false;
  }
})();

if (isDirect) main();
