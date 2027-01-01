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

function normalizeText(value) {
  return String(value || '').normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
}

function compactText(value) {
  return normalizeText(value).replace(/[\s，。！？、；：,.!?;:"'“”‘’（）()【】[\]]+/g, '');
}

function isAscii(value) {
  return /^[\x00-\x7f]+$/.test(value);
}

function termKey(term) {
  const normalized = normalizeText(term);
  return isAscii(normalized) ? normalized : compactText(normalized);
}

export function termMatches(term, text) {
  const normalized = normalizeText(term);
  if (!normalized) return false;
  if (isAscii(normalized)) {
    return new RegExp('(?:^|[^a-z0-9])' + escapeRegExp(normalized) + '(?=$|[^a-z0-9])').test(normalizeText(text));
  }
  return compactText(text).includes(compactText(normalized));
}

function termLength(key) {
  return [...key].length;
}

const compiled = new WeakMap();

function compile(routing) {
  if (compiled.has(routing)) return compiled.get(routing);
  const stopwords = new Set((routing.stopwords || []).map(termKey));
  const df = new Map();
  for (const rule of routing.rules || []) {
    const keys = new Set([...(rule.strong || []), ...(rule.keywords || [])].map(termKey));
    for (const key of keys) df.set(key, (df.get(key) || 0) + 1);
  }
  const keywordWeight = (key) => {
    const d = df.get(key) || 1;
    if (d <= 1) return 1;
    if (d <= 2) return 0.8;
    if (d <= 4) return 0.6;
    if (d <= 8) return 0.4;
    return 0.25;
  };
  const context = { stopwords, df, keywordWeight, rules: routing.rules || [] };
  compiled.set(routing, context);
  return context;
}

export function scoreRule(rule, text, routing = loadRouting()) {
  return scoreWithContext(rule, text, compile(routing));
}

function scoreWithContext(rule, text, context) {
  const normalized = normalizeText(text);
  if (!normalized) return { score: 0, strong: [], keywords: [], keywordWeights: {}, specificity: 0, eligible: false };
  if ((rule.exclude || []).some((term) => {
    if (typeof term === 'string' && term.startsWith('re:')) return new RegExp(term.slice(3), 'u').test(normalized);
    return termMatches(term, normalized);
  })) {
    return { score: 0, strong: [], keywords: [], keywordWeights: {}, specificity: 0, eligible: false, excluded: true };
  }
  const seenStrong = new Set();
  const strong = [];
  const weak = [];
  const keywordWeights = {};
  let strongScore = 0;
  let keywordScore = 0;
  let specificity = 0;
  for (const term of rule.strong || []) {
    const key = termKey(term);
    if (!key || seenStrong.has(key) || !termMatches(term, normalized)) continue;
    seenStrong.add(key);
    strong.push(term);
    strongScore += 4;
    specificity += termLength(key) + 1 / (context.df.get(key) || 1);
  }
  const seenWeak = new Set();
  for (const term of rule.keywords || []) {
    const key = termKey(term);
    if (!key || seenStrong.has(key) || seenWeak.has(key)) continue;
    if (context.stopwords.has(key)) continue;
    if (!termMatches(term, normalized)) continue;
    seenWeak.add(key);
    const weight = context.keywordWeight(key);
    weak.push(term);
    keywordWeights[term] = weight;
    keywordScore += weight;
    specificity += weight * (1 + termLength(key) / 10);
  }
  const eligible = strong.length > 0 || weak.length >= 2 || (weak.length === 1 && keywordWeights[weak[0]] >= 1);
  const score = Math.round((strongScore + keywordScore) * 100) / 100;
  return {
    score,
    strong,
    keywords: weak,
    keywordWeights,
    specificity: Math.round(specificity * 100) / 100,
    eligible,
  };
}

export function route(query, routing = loadRouting(), options = {}) {
  const top = options.top ?? 5;
  const minScore = options.minScore ?? 1;
  const text = String(query || '');
  const context = compile(routing);
  const ranked = context.rules
    .map((rule) => {
      const scored = scoreWithContext(rule, text, context);
      return { rule, ...scored };
    })
    .filter((entry) => entry.eligible && !entry.excluded && entry.score >= minScore)
    .sort((a, b) =>
      b.score - a.score ||
      b.specificity - a.specificity ||
      (b.rule.priority || 0) - (a.rule.priority || 0) ||
      a.rule.id.localeCompare(b.rule.id))
    .slice(0, top);
  let confidence = 'none';
  const matches = ranked.map(({ rule, score, strong, keywords, keywordWeights, specificity }, index) => {
    const match = {
      id: rule.id,
      title: rule.title,
      score,
      strong,
      keywords,
      keywordWeights,
      specificity,
      load: rule.load || [],
      alternatives: rule.alternatives || [],
      note: rule.note || '',
      priority: rule.priority || 0,
    };
    if (index === 0) match.confidence = confidence;
    return match;
  });
  if (matches.length > 0) {
    const gap = matches[0].score - (matches[1]?.score ?? 0);
    if (gap >= 2 && matches[0].score >= 4) confidence = 'high';
    else if (gap >= 1 || matches[0].score >= 4) confidence = 'medium';
    else confidence = 'low';
    matches[0].confidence = confidence;
  }
  return { query: text, confidence, matches };
}

export function routeText(query, routing = loadRouting(), options = {}) {
  return route(query, routing, options).matches;
}

function formatScore(score) {
  return String(Math.round(score * 100) / 100);
}

const CONFIDENCE_LABELS = { high: '高置信度', medium: '中置信度', low: '低置信度', none: '未命中' };

export function formatMatches(query, matches, confidence = 'none') {
  if (!matches.length) {
    return [
      `任务: ${query}`,
      '没有命中任何规则。请查看 references/skills.md，或在 skills 列表中向用户确认要用的技能；不要臆造不存在的技能名。',
    ].join('\n');
  }
  const lines = [
    `任务: ${query}`,
    `判定: ${CONFIDENCE_LABELS[confidence] || CONFIDENCE_LABELS.none}`,
    '排名（分数 = 强信号×4 + 稀有度加权关键词；同分比特异度、优先级）:',
  ];
  matches.forEach((match, index) => {
    const parts = [];
    if (match.strong?.length) parts.push(`强信号: ${match.strong.join(', ')}`);
    if (match.keywords?.length) {
      parts.push(`关键词: ${match.keywords.map((term) => `${term}(${match.keywordWeights?.[term] ?? 1})`).join(', ')}`);
    }
    lines.push(`${index + 1}. [${formatScore(match.score)}] ${match.id} — ${match.title}`);
    lines.push(`   命中: ${parts.join(' | ') || '无'}`);
    lines.push(`   先加载（按序）: ${match.load.length ? match.load.join(' → ') : '（无需加载，直接处理）'}`);
    if (match.note) lines.push(`   说明: ${match.note}`);
    for (const alt of match.alternatives) {
      lines.push(`   备选: 当出现 [${alt.when.join(' / ')}] 时 → ${alt.load.join(' → ')}${alt.note ? `（${alt.note}）` : ''}`);
    }
  });
  if (confidence === 'low') {
    lines.push('低置信度：前两名分数接近，先对照标题确认第 1 项是否贴切；不贴切改第 2 项或补充任务描述。');
  } else if (confidence === 'medium') {
    lines.push('中置信度：按第 1 项加载；若任务实际偏向第 2 项或出现「备选」条件，改看对应项。');
  } else {
    lines.push('高置信度：直接按第 1 项「先加载」顺序读取对应 SKILL.md。');
  }
  lines.push('下一步: 按「先加载」顺序逐个读取对应技能的 SKILL.md（一次可加载多个），再按技能说明执行。');
  lines.push('若第 1 项明显不贴切，改看第 2 项或「备选」；一次可以组合多条规则的技能链。');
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
    '      node route.mjs --list    列出全部路由规则',
    '零依赖脚本：读取同技能目录的 references/routing.json，按强信号短语与稀有度加权关键词匹配，给出置信度与应先加载的技能。',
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
      console.log(JSON.stringify({ rules: routing.rules.map((r) => ({ id: r.id, title: r.title, load: r.load || [] })) }, null, 2));
      return;
    }
    for (const rule of routing.rules) {
      const load = (rule.load || []).length ? rule.load.join(' → ') : '（无需加载）';
      console.log(`${rule.id}\t${rule.title}\t${load}`);
    }
    return;
  }
  if (!query) {
    console.error('缺少任务描述。\n' + helpText());
    process.exitCode = 1;
    return;
  }
  const result = route(query, routing, { top: options.top });
  console.log(options.json
    ? JSON.stringify({ query, confidence: result.confidence, matches: result.matches }, null, 2)
    : formatMatches(query, result.matches, result.confidence));
  if (!result.matches.length) process.exitCode = 1;
}

const isDirect = (() => {
  try {
    return Boolean(process.argv[1]) && pathToFileURL(process.argv[1]).href === import.meta.url;
  } catch {
    return false;
  }
})();

if (isDirect) main();
