#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { routeText, formatMatches } from '../skills/dsh-skill-hub/scripts/route.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const refDir = join(root, 'skills', 'dsh-skill-hub', 'references');
const outFile = join(root, 'docs', 'guide.html');

const routing = JSON.parse(readFileSync(join(refDir, 'routing.json'), 'utf8'));
const skillsMd = readFileSync(join(refDir, 'skills.md'), 'utf8');
const pluginsMd = readFileSync(join(refDir, 'plugins.md'), 'utf8');
const workflowsMd = readFileSync(join(refDir, 'workflows.md'), 'utf8');
const cleanupMd = readFileSync(join(refDir, 'cleanup-report.md'), 'utf8');

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderInline(text) {
  const codes = [];
  const withPlaceholders = String(text).replace(/`([^`]*)`/g, (match, code) => {
    codes.push(code);
    return '\u0000' + (codes.length - 1) + '\u0000';
  });
  let s = esc(withPlaceholders);
  s = s.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\u0000(\d+)\u0000/g, (match, index) => '<code>' + esc(codes[Number(index)]) + '</code>');
  return s;
}

function splitRow(line) {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|')) s = s.slice(0, -1);
  const cells = [];
  let cur = '';
  let inCode = false;
  for (const ch of s) {
    if (ch === '`') { inCode = !inCode; cur += ch; continue; }
    if (ch === '|' && !inCode) { cells.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  cells.push(cur.trim());
  return cells;
}

const isTableSep = (line) => /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
const isOrderedStart = (line) => /^\d+\.\s/.test(line);
const isBullet = (line) => /^(\s*)[-*]\s+/.test(line);
const isFence = (line) => line.trimStart().startsWith('```');
const isHr = (line) => /^\s*(---|\*\*\*)\s*$/.test(line);
const isHeading = (line) => /^#{1,4}\s/.test(line);

function renderTable(rows) {
  const header = splitRow(rows[0]);
  const aligns = splitRow(rows[1]).map((c) => {
    const left = c.startsWith(':');
    const right = c.endsWith(':');
    if (left && right) return 'center';
    if (right) return 'right';
    return 'left';
  });
  const body = rows.slice(2).map((line) => splitRow(line));
  let html = '<div class="table-wrap"><table><thead><tr>';
  header.forEach((cell, i) => {
    html += '<th style="text-align:' + (aligns[i] || 'left') + '">' + renderInline(cell) + '</th>';
  });
  html += '</tr></thead><tbody>';
  for (const cells of body) {
    html += '<tr>';
    for (let i = 0; i < header.length; i += 1) {
      html += '<td style="text-align:' + (aligns[i] || 'left') + '">' + renderInline(cells[i] || '') + '</td>';
    }
    html += '</tr>';
  }
  html += '</tbody></table></div>';
  return html;
}

function renderList(items) {
  let html = '';
  const stack = [];
  for (const item of items) {
    while (stack.length && item.indent < stack[stack.length - 1]) {
      html += '</li></ul>';
      stack.pop();
    }
    if (!stack.length || item.indent > stack[stack.length - 1]) {
      html += '<ul>';
      stack.push(item.indent);
    } else {
      html += '</li>';
    }
    html += '<li>' + renderInline(item.text);
  }
  while (stack.length) {
    html += '</li></ul>';
    stack.pop();
  }
  return html;
}

function renderOrdered(items) {
  let html = '<ol>';
  for (const item of items) html += '<li>' + renderInline(item) + '</li>';
  html += '</ol>';
  return html;
}

function renderMarkdown(md, options = {}) {
  const prefix = options.prefix || 'md';
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  let html = '';
  let headingIndex = 0;
  let i = 0;
  let skippedFirstH1 = false;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i += 1; continue; }
    if (isFence(line)) {
      const lang = line.trim().slice(3).trim();
      i += 1;
      const buf = [];
      while (i < lines.length && !isFence(lines[i])) { buf.push(lines[i]); i += 1; }
      i += 1;
      html += '<pre><code' + (lang ? ' class="lang-' + esc(lang) + '"' : '') + '>' + esc(buf.join('\n')) + '</code></pre>';
      continue;
    }
    if (isHr(line)) { html += '<hr>'; i += 1; continue; }
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      const level = h[1].length;
      const text = h[2].replace(/#+\s*$/, '').trim();
      if (level === 1 && !skippedFirstH1) {
        skippedFirstH1 = true;
        if (options.dropFirstH1) {
          html += '<p class="md-lead">' + renderInline(text) + '</p>';
          i += 1;
          continue;
        }
      }
      if (level === 1) { html += '<h1 class="md-h1">' + renderInline(text) + '</h1>'; i += 1; continue; }
      headingIndex += 1;
      const tag = level === 2 ? 'h2' : level === 3 ? 'h3' : 'h4';
      html += '<' + tag + ' id="' + prefix + '-h' + headingIndex + '">' + renderInline(text) + '</' + tag + '>';
      i += 1;
      continue;
    }
    if (line.trim().startsWith('|') && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) { rows.push(lines[i]); i += 1; }
      html += renderTable(rows);
      continue;
    }
    if (line.trimStart().startsWith('>')) {
      const buf = [];
      while (i < lines.length && lines[i].trimStart().startsWith('>')) {
        buf.push(lines[i].replace(/^\s*>\s?/, ''));
        i += 1;
      }
      html += '<blockquote>' + renderMarkdown(buf.join('\n'), { prefix: prefix + '-q' + headingIndex }) + '</blockquote>';
      continue;
    }
    if (isBullet(line)) {
      const items = [];
      while (i < lines.length && isBullet(lines[i])) {
        const m = lines[i].match(/^(\s*)[-*]\s+(.*)$/);
        items.push({ indent: m[1].replace(/\t/g, '    ').length, text: m[2] });
        i += 1;
      }
      html += renderList(items);
      continue;
    }
    if (isOrderedStart(line)) {
      const items = [];
      while (i < lines.length && isOrderedStart(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      html += renderOrdered(items);
      continue;
    }
    const buf = [];
    while (i < lines.length && lines[i].trim() && !isHeading(lines[i]) && !isBullet(lines[i]) && !isOrderedStart(lines[i]) && !isHr(lines[i]) && !isFence(lines[i]) && !lines[i].trimStart().startsWith('>') && !lines[i].trim().startsWith('|')) {
      buf.push(lines[i]);
      i += 1;
    }
    if (buf.length) html += '<p>' + renderInline(buf.join(' ')) + '</p>';
    else { html += '<p>' + renderInline(line) + '</p>'; i += 1; }
  }
  return html;
}

function chainHtml(items, cls) {
  if (!items || !items.length) return '<span class="none">（无需加载 skill）</span>';
  return items.map((x) => '<span class="chip ' + (cls || '') + '">' + esc(x) + '</span>').join('<span class="arrow">→</span>');
}

function renderRuleCard(rule, index) {
  const searchText = [rule.id, rule.title, rule.note, ...(rule.strong || []), ...(rule.keywords || []), ...(rule.load || []), ...(rule.tools || []), ...(rule.examples || [])].join(' ').toLowerCase();
  let html = '<article class="rule-card" data-search="' + esc(searchText) + '">';
  html += '<div class="rule-head"><span class="rule-index">#' + (index + 1) + '</span><h3 class="rule-id">' + esc(rule.id) + '</h3><span class="rule-prio" title="同分排序权重 priority">P' + esc(rule.priority ?? 0) + '</span></div>';
  html += '<div class="rule-title">' + esc(rule.title) + '</div>';
  html += '<div class="rule-row"><span class="lbl">加载</span><span class="chain">' + chainHtml(rule.load) + '</span></div>';
  if (rule.tools && rule.tools.length) {
    html += '<div class="rule-row"><span class="lbl">工具</span><span class="chain">' + rule.tools.map((t) => '<span class="chip tool">' + esc(t) + '</span>').join('') + '</span></div>';
  }
  if (rule.note) html += '<p class="rule-note">' + esc(rule.note) + '</p>';
  html += '<details><summary>命中词 · 示例 · 备选条件</summary><div class="kv">';
  html += '<div><b>strong</b>' + (rule.strong || []).map((t) => '<span class="term">' + esc(t) + '</span>').join('') + '</div>';
  html += '<div><b>keywords</b>' + (rule.keywords || []).map((t) => '<span class="term weak">' + esc(t) + '</span>').join('') + '</div>';
  html += '<div><b>示例</b>' + (rule.examples || []).map((t) => '<span class="ex">' + esc(t) + '</span>').join('') + '</div>';
  for (const alt of rule.alternatives || []) {
    html += '<div class="alt"><b>备选</b><span class="when">当出现 ' + alt.when.map((w) => '<code>' + esc(w) + '</code>').join(' ') + ' 时 → ' + chainHtml(alt.load) + (alt.note ? '<span class="alt-note">（' + esc(alt.note) + '）</span>' : '') + '</span></div>';
  }
  html += '</div></details></article>';
  return html;
}

const rules = routing.rules || [];
const pluginRows = (() => {
  const lines = pluginsMd.split('\n');
  const start = lines.findIndex((l) => l.includes('| 插件包 |'));
  let n = 0;
  if (start >= 0) {
    for (let i = start + 2; i < lines.length && lines[i].trim().startsWith('|'); i += 1) n += 1;
  }
  return n;
})();
const skillsTitle = (skillsMd.split('\n')[0] || '').replace(/^#\s*/, '');
const manualMatch = skillsTitle.match(/\+ (\d+) 个仅手动/);
const visibleMatch = skillsTitle.match(/(\d+) 个模型可见/);
const manualCount = manualMatch ? manualMatch[1] : '?';
const visibleCount = visibleMatch ? visibleMatch[1] : '?';

const sampleQueries = [
  '帮我把这个网页做得更高级一点',
  '帮我做一份产品周报的 PPT',
  '这个测试为什么失败，帮我排查一下',
  '把它做成 GIF',
  '这个 exe 帮我看看是做什么的',
  '帮我记住我用 pnpm',
];
const cliSample = formatMatches('帮我做一份产品周报的 PPT', routeText('帮我做一份产品周报的 PPT', routing, { top: 3 }));

const routingJson = JSON.stringify(routing).replace(/</g, '\\u003c');

const today = new Date();
const stamp = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');

const css = `
:root{--bg:#f5f6f8;--panel:#ffffff;--text:#1b1f24;--muted:#5c6675;--border:#e3e6ea;--accent:#4f46e5;--accent-soft:rgba(79,70,229,.10);--accent2:#0d9488;--code-bg:#f0f2f5;--shadow:0 1px 2px rgba(15,23,42,.05),0 6px 18px rgba(15,23,42,.05);--none:#8a94a3}
@media (prefers-color-scheme:dark){:root{--bg:#0d1117;--panel:#161b22;--text:#e6e9ee;--muted:#9aa4b2;--border:#2a313c;--accent:#9a9bfa;--accent-soft:rgba(154,155,250,.14);--accent2:#2dd4bf;--code-bg:#1f2631;--shadow:none;--none:#7a8494}}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:20px}
body{margin:0;background:var(--bg);color:var(--text);font:15px/1.7 -apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--accent);text-decoration:none}
a:hover{text-decoration:underline}
code{font-family:ui-monospace,SFMono-Regular,Consolas,"Cascadia Code",Menlo,monospace;font-size:.88em;background:var(--code-bg);border:1px solid var(--border);border-radius:5px;padding:1px 5px;word-break:break-word}
pre{position:relative;background:#0f172a;color:#e2e8f0;border-radius:10px;padding:14px 16px;overflow:auto;font-size:13px;line-height:1.6;margin:10px 0}
pre code{background:none;border:0;padding:0;color:inherit;font-size:inherit;white-space:pre-wrap;word-break:break-word}
.copy-btn{position:absolute;top:8px;right:8px;font-size:11px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#cbd5e1;border-radius:6px;padding:2px 8px;cursor:pointer}
.copy-btn:hover{background:rgba(255,255,255,.16)}

.sidebar{position:fixed;left:0;top:0;bottom:0;width:272px;background:var(--panel);border-right:1px solid var(--border);padding:22px 16px 28px;overflow-y:auto;z-index:40}
.brand{display:flex;align-items:center;gap:10px;padding:0 8px 14px}
.brand-logo{width:32px;height:32px;flex:none;border-radius:9px;background:linear-gradient(135deg,var(--accent),var(--accent2));display:grid;place-items:center;color:#fff;font-size:15px;font-weight:700}
.brand b{font-size:14.5px;display:block;line-height:1.3}
.brand small{display:block;font-weight:400;color:var(--muted);font-size:11.5px}
.nav{display:flex;flex-direction:column;gap:2px;margin-top:6px}
.nav-group{font-size:11px;color:var(--muted);letter-spacing:.06em;padding:14px 10px 4px;text-transform:uppercase}
.nav a{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 10px;border-radius:8px;color:var(--muted);font-size:13.5px}
.nav a:hover{background:var(--code-bg);text-decoration:none;color:var(--text)}
.nav a.active{background:var(--accent-soft);color:var(--accent);font-weight:600}
.nav .badge{font-size:11px;background:var(--code-bg);border-radius:999px;padding:0 7px;color:var(--muted)}
.side-foot{margin-top:22px;padding:10px 8px 0;border-top:1px solid var(--border);font-size:11.5px;color:var(--muted);line-height:1.6}

.topbar{display:none;position:sticky;top:0;z-index:35;background:var(--panel);border-bottom:1px solid var(--border);padding:10px 16px;align-items:center;gap:10px}
.topbar button{width:34px;height:34px;border:1px solid var(--border);border-radius:8px;background:var(--code-bg);color:var(--text);font-size:16px;cursor:pointer}
.topbar b{font-size:14px}
.overlay{display:none;position:fixed;inset:0;background:rgba(0,0,0,.42);z-index:39}

.main{margin-left:272px;padding:0 40px 90px;max-width:calc(272px + 1100px)}
.hero{padding:52px 0 10px}
.eyebrow{display:inline-block;font-size:12px;font-weight:700;letter-spacing:.08em;color:var(--accent);background:var(--accent-soft);border-radius:999px;padding:3px 12px}
h1{font-size:34px;line-height:1.28;margin:14px 0 10px;letter-spacing:-.5px}
.lead{font-size:16px;color:var(--muted);max-width:800px;margin:0}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(148px,1fr));gap:12px;margin-top:26px}
.stat{background:var(--panel);border:1px solid var(--border);border-radius:12px;padding:14px 16px;box-shadow:var(--shadow)}
.stat b{display:block;font-size:25px;line-height:1.25;font-weight:700}
.stat span{font-size:12.5px;color:var(--muted)}
.stat em{display:block;font-style:normal;font-size:11.5px;color:var(--none);margin-top:2px}

section{margin-top:46px;scroll-margin-top:20px}
.sec-head{display:flex;align-items:baseline;gap:10px;margin-bottom:8px;flex-wrap:wrap}
.sec-kicker{font-size:11.5px;color:var(--accent);font-weight:700;letter-spacing:.08em}
h2.sec-title{font-size:23px;margin:0;letter-spacing:-.2px}
.sub{color:var(--muted);margin:0 0 16px;font-size:14px}
h3.sub-h{font-size:16px;margin:24px 0 8px}

.panel{background:var(--panel);border:1px solid var(--border);border-radius:13px;padding:18px 20px;box-shadow:var(--shadow)}
.cards-3{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-top:14px}
.use-card{background:var(--panel);border:1px solid var(--border);border-radius:12px;padding:16px 18px;box-shadow:var(--shadow)}
.use-card .n{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:7px;background:var(--accent-soft);color:var(--accent);font-size:12.5px;font-weight:700;margin-bottom:8px}
.use-card b{display:block;font-size:14.5px;margin-bottom:4px}
.use-card p{margin:0;font-size:13px;color:var(--muted)}
.use-card code{margin:0 2px}

.steps{display:grid;gap:10px;counter-reset:step;margin-top:12px}
.step{position:relative;background:var(--panel);border:1px solid var(--border);border-radius:11px;padding:13px 16px 13px 52px;box-shadow:var(--shadow);font-size:13.5px}
.step:before{counter-increment:step;content:counter(step);position:absolute;left:14px;top:13px;width:24px;height:24px;border-radius:50%;background:var(--accent);color:#fff;font-size:12px;font-weight:700;display:grid;place-items:center}
.step b{display:block;font-size:14px}
.step p{margin:4px 0 0;color:var(--muted)}
.step code{margin:0 1px}

.field-table td:first-child{white-space:nowrap}

.demo{display:grid;gap:10px}
.demo-form{display:flex;gap:8px;flex-wrap:wrap}
.demo-form input{flex:1;min-width:220px;padding:10px 12px;border:1px solid var(--border);border-radius:9px;background:var(--panel);color:var(--text);font-size:14px;outline:none}
.demo-form input:focus,.rule-toolbar input:focus{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}
button.primary{background:var(--accent);color:#fff;border:0;border-radius:9px;padding:10px 18px;font-size:14px;font-weight:600;cursor:pointer}
button.primary:hover{filter:brightness(1.06)}
.samples{display:flex;flex-wrap:wrap;gap:6px}
.sample{font-size:12px;border:1px solid var(--border);background:var(--panel);color:var(--text);border-radius:999px;padding:3px 10px;cursor:pointer}
.sample:hover{border-color:var(--accent);color:var(--accent)}
.demo-result{display:grid;gap:10px}
.demo-none{color:var(--muted);font-size:13.5px;padding:4px 0}
.match-card{border:1px solid var(--border);border-radius:11px;padding:12px 14px;background:var(--panel);box-shadow:var(--shadow)}
.match-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.match-rank{font-size:12px;font-weight:700;color:var(--accent);background:var(--accent-soft);border-radius:6px;padding:1px 7px}
.match-id{font-family:ui-monospace,Consolas,monospace;font-weight:700;font-size:13.5px}
.match-title{font-size:13px;color:var(--muted)}
.match-score{margin-left:auto;font-size:12px;color:var(--muted)}
.match-row{display:flex;gap:8px;margin-top:7px;font-size:12.5px;align-items:flex-start}
.match-note{font-size:12.5px;color:var(--muted);margin:8px 0 0}

.rule-toolbar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:6px 0 14px}
.rule-toolbar input{flex:1;min-width:220px;padding:10px 12px;border:1px solid var(--border);border-radius:9px;background:var(--panel);color:var(--text);font-size:14px;outline:none}
.rule-toolbar .hint{font-size:12.5px;color:var(--muted);white-space:nowrap}
.rule-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(430px,1fr));gap:14px}
.rule-card{background:var(--panel);border:1px solid var(--border);border-radius:12px;padding:15px 16px;box-shadow:var(--shadow)}
.rule-card.hidden{display:none}
.rule-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.rule-index{font-size:11px;color:var(--none);font-variant-numeric:tabular-nums}
.rule-id{margin:0;font-family:ui-monospace,Consolas,monospace;font-size:14px;font-weight:700;color:var(--accent)}
.rule-prio{margin-left:auto;font-size:11px;color:var(--muted);background:var(--code-bg);border-radius:999px;padding:1px 8px}
.rule-title{font-size:13.5px;font-weight:600;margin-top:3px}
.rule-row{display:flex;gap:8px;margin-top:8px;font-size:13px;align-items:flex-start}
.lbl{flex:none;font-size:11px;color:var(--muted);padding-top:3px;min-width:34px;letter-spacing:.05em}
.chain{display:flex;flex-wrap:wrap;gap:4px;align-items:center}
.chip{font-family:ui-monospace,Consolas,monospace;font-size:12px;background:var(--accent-soft);color:var(--accent);padding:1px 8px;border-radius:6px}
.chip.tool{background:var(--code-bg);color:var(--text);border:1px solid var(--border);font-family:ui-monospace,Consolas,monospace}
.arrow{color:var(--none);font-size:11px}
.none{color:var(--none);font-size:12.5px}
.rule-note{font-size:12.5px;color:var(--muted);margin:10px 0 0}
details{margin-top:10px;border-top:1px dashed var(--border);padding-top:8px}
summary{cursor:pointer;font-size:12.5px;color:var(--accent);font-weight:600;outline:none}
.kv{margin-top:8px;font-size:12.5px;display:grid;gap:6px}
.kv b{color:var(--muted);font-weight:600;margin-right:6px}
.term{display:inline-block;font-size:11.5px;background:var(--code-bg);border-radius:5px;padding:0 6px;margin:0 3px 3px 0;color:var(--text)}
.term.weak{color:var(--muted);background:transparent;border:1px dashed var(--border)}
.ex{display:inline-block;font-size:12px;color:var(--muted);font-style:italic;margin:0 6px 3px 0}
.alt .when{display:inline}
.alt-note{color:var(--none);font-size:12px}
.rule-empty{display:none;color:var(--muted);padding:18px 4px;font-size:13.5px}

.md{background:var(--panel);border:1px solid var(--border);border-radius:14px;padding:22px 26px;box-shadow:var(--shadow);overflow:hidden}
.md h1.md-h1{font-size:20px;margin:0 0 8px}
.md h2{font-size:19px;margin:30px 0 10px;padding-top:22px;border-top:1px solid var(--border)}
.md > h2:first-of-type{border-top:0;padding-top:0;margin-top:0}
.md h3{font-size:16px;margin:22px 0 8px}
.md h4{font-size:14.5px;margin:16px 0 6px}
.md p{margin:8px 0}
.md ul,.md ol{margin:8px 0;padding-left:22px}
.md li{margin:4px 0}
.md li > ul{margin:4px 0}
.md blockquote{margin:12px 0;padding:10px 14px;border-left:3px solid var(--accent);background:var(--accent-soft);border-radius:0 8px 8px 0;font-size:13.5px}
.md blockquote p{margin:4px 0}
.md hr{border:0;border-top:1px solid var(--border);margin:18px 0}
.md-lead{color:var(--muted);font-size:13.5px;margin:0 0 14px}
.table-wrap{overflow-x:auto;margin:12px 0}
table{border-collapse:collapse;width:100%;font-size:13px}
th,td{border:1px solid var(--border);padding:7px 10px;text-align:left;vertical-align:top}
th{background:var(--code-bg);font-weight:600;white-space:nowrap}
tbody tr:nth-child(even) td{background:var(--code-bg)}
.toc{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}
.toc a{font-size:12px;border:1px solid var(--border);border-radius:999px;padding:2px 10px;color:var(--muted)}
.toc a:hover{border-color:var(--accent);color:var(--accent);text-decoration:none}

.to-top{position:fixed;right:22px;bottom:22px;width:38px;height:38px;border-radius:50%;background:var(--panel);border:1px solid var(--border);box-shadow:var(--shadow);display:grid;place-items:center;color:var(--accent);font-size:16px;z-index:30;opacity:0;pointer-events:none;transition:opacity .2s}
.to-top.show{opacity:1;pointer-events:auto}
.to-top:hover{text-decoration:none}

footer{margin-top:48px;color:var(--muted);font-size:12.5px;border-top:1px solid var(--border);padding-top:18px}

@media (max-width:960px){
  .sidebar{transform:translateX(-100%);transition:transform .2s ease;width:280px;box-shadow:0 0 40px rgba(0,0,0,.3)}
  .sidebar.open{transform:translateX(0)}
  .topbar{display:flex}
  .main{margin-left:0;padding:0 16px 70px;max-width:none}
  .overlay.show{display:block}
  .rule-grid{grid-template-columns:1fr}
  h1{font-size:27px}
  .md{padding:16px 14px}
}
@media print{
  .sidebar,.topbar,.to-top,.copy-btn,.rule-toolbar,.demo,.overlay{display:none !important}
  .main{margin-left:0;max-width:none;padding:0}
  body{background:#fff}
  details{display:block}
}
`;

const browserJs = `
var ROUTING = ${routingJson};

function isWord(ch){ return ch !== '' && /[a-z0-9]/.test(ch); }
function termMatches(term, text){
  var t = String(term).toLowerCase();
  for (var i = 0; i < t.length; i += 1) { if (t.charCodeAt(i) > 127) return text.indexOf(t) !== -1; }
  var from = 0;
  var idx;
  while ((idx = text.indexOf(t, from)) !== -1) {
    var before = idx > 0 ? text.charAt(idx - 1) : '';
    var after = text.charAt(idx + t.length);
    if (!isWord(before) && !isWord(after)) return true;
    from = idx + 1;
  }
  return false;
}
function scoreRule(rule, text){
  var strong = [];
  var weak = [];
  (rule.strong || []).forEach(function(t){ if (termMatches(t, text)) strong.push(t); });
  (rule.keywords || []).forEach(function(t){ if (termMatches(t, text)) weak.push(t); });
  return { score: strong.length * 4 + weak.length, strong: strong, weak: weak };
}
function routeQuery(query){
  var text = String(query || '').toLowerCase();
  return ROUTING.rules.map(function(rule){ return { rule: rule, s: scoreRule(rule, text) }; })
    .filter(function(e){ return e.s.score >= 1; })
    .sort(function(a, b){
      return (b.s.score - a.s.score) || ((b.rule.priority || 0) - (a.rule.priority || 0)) || a.rule.id.localeCompare(b.rule.id);
    })
    .slice(0, 5)
    .map(function(e){ return { rule: e.rule, score: e.s.score, strong: e.s.strong, weak: e.s.weak }; });
}
function h(value){ return String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function chips(list, cls){
  if (!list || !list.length) return '<span class="none">（无需加载 skill）</span>';
  return list.map(function(x){ return '<span class="chip ' + (cls || '') + '">' + h(x) + '</span>'; }).join('<span class="arrow">→</span>');
}
function terms(list, cls){
  return (list || []).map(function(t){ return '<span class="term ' + (cls || '') + '">' + h(t) + '</span>'; }).join('');
}
function renderMatches(query){
  var box = document.getElementById('demoResult');
  var matches = routeQuery(query);
  if (!matches.length) {
    box.innerHTML = '<div class="demo-none">没有命中任何规则。请查看下方「技能逐个说明 / 插件逐个说明」或换一种说法；agent 遇到这种情况应向用户确认，不要臆造 skill 或工具。</div>';
    return;
  }
  box.innerHTML = matches.map(function(m, i){
    var r = m.rule;
    var out = '<div class="match-card">';
    out += '<div class="match-head"><span class="match-rank">#' + (i + 1) + '</span><span class="match-id">' + h(r.id) + '</span><span class="match-title">' + h(r.title) + '</span><span class="match-score">' + m.score + ' 分</span></div>';
    out += '<div class="match-row"><span class="lbl">命中</span><span>' + terms(m.strong) + terms(m.weak, 'weak') + '</span></div>';
    out += '<div class="match-row"><span class="lbl">加载</span><span class="chain">' + chips(r.load) + '</span></div>';
    if (r.tools && r.tools.length) out += '<div class="match-row"><span class="lbl">工具</span><span class="chain">' + r.tools.map(function(t){ return '<span class="chip tool">' + h(t) + '</span>'; }).join('') + '</span></div>';
    if (r.note) out += '<p class="match-note">' + h(r.note) + '</p>';
    (r.alternatives || []).forEach(function(alt){
      out += '<div class="match-row"><span class="lbl">备选</span><span>当出现 ' + alt.when.map(function(w){ return '<code>' + h(w) + '</code>'; }).join(' ') + ' 时 → ' + chips(alt.load) + '</span></div>';
    });
    out += '</div>';
    return out;
  }).join('');
}

(function initDemo(){
  var input = document.getElementById('demoInput');
  var btn = document.getElementById('demoBtn');
  if (!input || !btn) return;
  btn.addEventListener('click', function(){
    var q = input.value.trim();
    if (!q) { input.focus(); return; }
    renderMatches(q);
  });
  input.addEventListener('keydown', function(e){ if (e.key === 'Enter') btn.click(); });
  document.querySelectorAll('.sample').forEach(function(s){
    s.addEventListener('click', function(){ input.value = s.textContent; renderMatches(input.value); });
  });
  input.value = '${sampleQueries[0]}';
  renderMatches(input.value);
})();

(function initSearch(){
  var search = document.getElementById('ruleSearch');
  if (!search) return;
  var cards = Array.prototype.slice.call(document.querySelectorAll('.rule-card'));
  var counter = document.getElementById('ruleCount');
  var empty = document.getElementById('ruleEmpty');
  function apply(){
    var q = search.value.trim().toLowerCase();
    var words = q ? q.split(' ').filter(function(w){ return w.length > 0; }) : [];
    var visible = 0;
    cards.forEach(function(card){
      var hay = card.getAttribute('data-search') || '';
      var ok = words.every(function(w){ return hay.indexOf(w) !== -1; });
      card.classList.toggle('hidden', !ok);
      if (ok) visible += 1;
    });
    if (counter) counter.textContent = visible + ' / ' + cards.length;
    if (empty) empty.style.display = visible ? 'none' : 'block';
  }
  search.addEventListener('input', apply);
  apply();
})();

(function initCopy(){
  document.querySelectorAll('pre').forEach(function(pre){
    var btn = document.createElement('button');
    btn.className = 'copy-btn';
    btn.type = 'button';
    btn.textContent = '复制';
    btn.addEventListener('click', function(){
      var code = pre.querySelector('code');
      var text = code ? code.textContent : pre.textContent;
      function done(ok){ btn.textContent = ok ? '已复制' : '复制失败'; setTimeout(function(){ btn.textContent = '复制'; }, 1400); }
      function fallback(){
        try {
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          var ok = document.execCommand('copy');
          document.body.removeChild(ta);
          done(ok);
        } catch (e) { done(false); }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function(){ done(true); }, fallback);
      } else fallback();
    });
    pre.appendChild(btn);
  });
})();

(function initNav(){
  var menuBtn = document.getElementById('menuBtn');
  var sidebar = document.getElementById('sidebar');
  var overlay = document.getElementById('overlay');
  if (!menuBtn || !sidebar) return;
  function closeNav(){ sidebar.classList.remove('open'); overlay.classList.remove('show'); }
  menuBtn.addEventListener('click', function(){ sidebar.classList.toggle('open'); overlay.classList.toggle('show'); });
  overlay.addEventListener('click', closeNav);
  sidebar.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', function(){ if (window.innerWidth <= 960) closeNav(); });
  });
})();

(function initScroll(){
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  var sections = links.map(function(a){ return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
  var toTop = document.getElementById('toTop');
  function onScroll(){
    var pos = window.scrollY + 130;
    var current = sections[0];
    sections.forEach(function(sec){ if (sec.offsetTop <= pos) current = sec; });
    if (current) {
      links.forEach(function(a){ a.classList.toggle('active', a.getAttribute('href') === '#' + current.id); });
    }
    if (toTop) toTop.classList.toggle('show', window.scrollY > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
`;

const navItems = [
  ['overview', '概览', ''],
  ['quickstart', '快速上手', ''],
  ['protocol', '自动路由协议', ''],
  ['routing', '路由规则', String(rules.length)],
  ['skills-ref', '技能逐个说明', String(visibleCount)],
  ['plugins-ref', '插件逐个说明', String(pluginRows)],
  ['workflows-ref', '组合工作流', ''],
  ['cleanup-ref', '清理记录', ''],
  ['maintenance', '维护与测试', ''],
];

const rulesHtml = rules.map((rule, i) => renderRuleCard(rule, i)).join('\n');
const skillsHtml = renderMarkdown(skillsMd, { prefix: 'sk', dropFirstH1: true });
const pluginsHtml = renderMarkdown(pluginsMd, { prefix: 'pl', dropFirstH1: true });
const workflowsHtml = renderMarkdown(workflowsMd, { prefix: 'wf', dropFirstH1: true });
const cleanupHtml = renderMarkdown(cleanupMd, { prefix: 'cl', dropFirstH1: true });

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DSH 技能与插件手册 · dsh-skill-hub</title>
<style>${css}</style>
</head>
<body id="top">

<div class="topbar">
  <button id="menuBtn" type="button" aria-label="打开目录">☰</button>
  <b>DSH 技能与插件手册</b>
</div>
<div class="overlay" id="overlay"></div>

<aside class="sidebar" id="sidebar">
  <div class="brand">
    <div class="brand-logo">技</div>
    <div><b>DSH 技能与插件手册</b><small>dsh-skill-hub · 2026-12-31 盘点</small></div>
  </div>
  <nav class="nav" aria-label="文档目录">
    ${navItems.map(([id, label, badge]) => `<a href="#${id}"><span>${label}</span>${badge ? `<span class="badge">${badge}</span>` : ''}</a>`).join('\n    ')}
  </nav>
  <div class="side-foot">
    数据来源：<code>skills/dsh-skill-hub/</code><br>
    由 <code>scripts/build-guide.mjs</code> 自动生成于 ${stamp}。<br>
    改 <code>references/routing.json</code> 后重跑 <code>npm run build:guide</code> 即可更新本页。
  </div>
</aside>

<main class="main">

  <header class="hero" id="overview">
    <span class="eyebrow">DeepSeek Harness · skill &amp; plugin map</span>
    <h1>DSH 技能与插件手册</h1>
    <p class="lead">这套能力用来「先路由、再调用」：把用户的任务原话交给零依赖的 <code>route.mjs</code>，得到该加载的 skill 顺序、关键工具与条件备选；再按细分技能执行。本页是 <code>dsh-skill-hub</code> 的完整 HTML 说明——作用、使用方法、60 条路由规则、每个 skill 与插件的地图、组合工作流与维护方式都在这里。</p>
    <div class="stats">
      <div class="stat"><b>${rules.length}</b><span>自动路由规则</span><em>strong×4 + keywords×1</em></div>
      <div class="stat"><b>${pluginRows}</b><span>已安装插件</span><em>23 启用 · 1 禁用</em></div>
      <div class="stat"><b>${visibleCount}</b><span>模型可见技能</span><em>另有 ${manualCount} 个仅手动 + 插件内部技能</em></div>
      <div class="stat"><b>${routing.updated || '2026-12-31'}</b><span>盘点日期</span><em>快照，以实时目录为准</em></div>
    </div>
  </header>

  <section id="quickstart">
    <div class="sec-head"><span class="sec-kicker">01 · QUICK START</span><h2 class="sec-title">快速上手：三种用法</h2></div>
    <p class="sub">无论是人使用 agent，还是 agent 自己执行任务，都只有三条路径。</p>
    <div class="cards-3">
      <div class="use-card"><span class="n">1</span><b>直接说需求 → 自动路由</b><p>任何非平凡任务，agent 先运行 <code>route.mjs "&lt;任务原话&gt;"</code>，再按返回的「先加载」顺序调用 <code>skill</code> 工具，最后按技能流程干活。用户不需要记住技能名。</p></div>
      <div class="use-card"><span class="n">2</span><b>点名调用 → 以用户为准</b><p>输入 <code>/技能名</code> 或直接说「用 ppt-master 做」时，agent 跳过路由结果直接加载该技能。名字不确定时先问「我装了哪些技能」。</p></div>
      <div class="use-card"><span class="n">3</span><b>查目录 / 查插件 → /catalog</b><p>问「我装了哪些技能/插件」「某个插件怎么用」时，agent 读本 skill 的 <code>references/skills.md</code> 与 <code>references/plugins.md</code>（即本页后文）。</p></div>
    </div>

    <h3 class="sub-h">命令行 / 在终端里直接用</h3>
    <pre><code># 本机（已安装位置）
node ~/.agents/skills/dsh-skill-hub/scripts/route.mjs "帮我把这个网页做得更高级一点"

# 仓库内
node skills/dsh-skill-hub/scripts/route.mjs "帮我做一份产品周报的 PPT" --json --top 3

# 列出全部规则（id、标题、加载链）
node skills/dsh-skill-hub/scripts/route.mjs --list</code></pre>
    <p class="sub">示例输出（真实运行结果）：<code>帮我做一份产品周报的 PPT</code> → 命中 <code>ppt</code>，加载 <code>dsh-ppt</code>，工具 <code>ppt_create / ppt_check / ppt_render / ppt_edit</code>。</p>
    <pre><code>${esc(cliSample)}</code></pre>

    <h3 class="sub-h">马上试一条（页面内本地计算，逻辑与 route.mjs 一致）</h3>
    <div class="panel demo">
      <div class="demo-form">
        <input id="demoInput" type="text" placeholder="输入任务原话，例如：帮我把这个网页做得更高级一点" autocomplete="off">
        <button id="demoBtn" class="primary" type="button">匹配</button>
      </div>
      <div class="samples">
        ${sampleQueries.map((q) => `<button class="sample" type="button">${esc(q)}</button>`).join('\n        ')}
      </div>
      <div class="demo-result" id="demoResult"></div>
    </div>
  </section>

  <section id="protocol">
    <div class="sec-head"><span class="sec-kicker">02 · PROTOCOL</span><h2 class="sec-title">自动路由协议（agent 必须遵守）</h2></div>
    <p class="sub">本 skill 是「路由器」，不替代细分 skill 与插件工具。接到任务后按以下顺序执行：</p>
    <div class="steps">
      <div class="step"><b>① 路由匹配</b><p>先跑 <code>node "&lt;本 skill 目录&gt;/scripts/route.mjs" "&lt;用户任务原话，可截取关键句&gt;" [--json] [--top N]</code>；零依赖、离线、瞬时返回。输出按分数排序的候选规则、命中词、先加载（按序）、关键工具、说明与条件备选。脚本不可用时直接看下方「快速路由表」。</p></div>
      <div class="step"><b>② 加载</b><p>用 <code>skill</code> 工具按「先加载」列的顺序逐个加载（一次可并列调用多个）。<code>load</code> 为空表示无需加载技能，直接调用「工具」列。用户输入 <code>/技能名</code> 或直接点名某个 skill 时以用户为准。一次会话里已加载过的 skill 不必重复加载。</p></div>
      <div class="step"><b>③ 执行</b><p>按细分 skill 给出的流程调用工具/命令；技能没开放的工具先加载其所属 skill；声称完成或修好前先跑验证并确认输出。</p></div>
      <div class="step"><b>④ 条件备选与叠加</b><p>命中「备选」的 when 词时，按备选改道或追加加载；同时命中多条规则时可组合多条技能链（例如「调试」+「测试」+「验证」）。只加载与任务真正相关的 skill，不要把整张表全加载。</p></div>
      <div class="step"><b>⑤ 回退</b><p>第 1 项明显不贴切时看第 2 项与备选；<code>没有命中任何规则</code> 时查 <code>references/skills.md</code> / <code>references/plugins.md</code>，或向用户确认要用的能力；不要臆造不存在的 skill 名或工具参数。</p></div>
    </div>

    <h3 class="sub-h">评分与排序规则</h3>
    <div class="panel">
      <div class="table-wrap"><table class="field-table">
        <thead><tr><th>规则</th><th>说明</th></tr></thead>
        <tbody>
          <tr><td><strong>strong ×4</strong></td><td>高区分度触发词，每命中一个 +4 分。通常就是任务的核心意图词。</td></tr>
          <tr><td><strong>keywords ×1</strong></td><td>辅助触发词，每命中一个 +1 分；用来在同分时区分或给较弱信号加分。</td></tr>
          <tr><td><strong>匹配方式</strong></td><td>先把任务文本转小写。含中文（非 ASCII）的词做子串包含；纯 ASCII 词按边界匹配，<code>ppt</code> 不会命中 <code>pptx</code> 以外的词内片段。</td></tr>
          <tr><td><strong>排序</strong></td><td>分数从高到低 → <code>priority</code> 从高到低 → <code>id</code> 字母序。默认返回前 5 条，<code>--top N</code> 可调。</td></tr>
          <tr><td><strong>备选 alternatives</strong></td><td>规则级条件改道：<code>when</code> 中任意词在任务中出现，就改用或追加 <code>alternatives.load</code>。例如说到「模板/母版/品牌/旁白」时，PPT 默认的 <code>dsh-ppt</code> 会改走 <code>ppt-master-env → ppt-master</code>。</td></tr>
          <tr><td><strong>无命中</strong></td><td>输出「没有命中任何规则」并提示查文档或问用户，绝不猜测或编造 skill。</td></tr>
        </tbody>
      </table></div>
    </div>

    <h3 class="sub-h">routing.json 字段说明</h3>
    <div class="panel">
      <div class="table-wrap"><table class="field-table">
        <thead><tr><th>字段</th><th>含义</th></tr></thead>
        <tbody>
          <tr><td><code>id</code> / <code>title</code></td><td>规则唯一标识（小写下划线）与人类可读标题。</td></tr>
          <tr><td><code>priority</code></td><td>分数相同时的排序权重，越大越优先。</td></tr>
          <tr><td><code>strong</code></td><td>高区分度触发词，每个 +4 分。</td></tr>
          <tr><td><code>keywords</code></td><td>辅助触发词，每个 +1 分（可为空数组）。</td></tr>
          <tr><td><code>load</code></td><td>按顺序用 <code>skill</code> 工具加载的技能名；空数组表示无需加载技能，直接调用 <code>tools</code>。</td></tr>
          <tr><td><code>tools</code></td><td>可直接调用或加载技能后开放的关键工具名。</td></tr>
          <tr><td><code>alternatives</code></td><td>条件备选：<code>when</code> 词命中时改用/追加 <code>load</code>，可带 <code>note</code>。</td></tr>
          <tr><td><code>note</code></td><td>一句话说明与边界提醒。</td></tr>
          <tr><td><code>examples</code></td><td>回归示例：测试要求每条规则的每个示例路由到的 top match 必须等于该规则的 <code>id</code>。</td></tr>
        </tbody>
      </table></div>
    </div>
  </section>

  <section id="routing">
    <div class="sec-head"><span class="sec-kicker">03 · ROUTING RULES</span><h2 class="sec-title">路由规则全集（${rules.length} 条）</h2></div>
    <p class="sub">搜索框按 id、标题、说明、触发词、要加载的 skill、工具、示例过滤（空格分隔多关键词 = 同时满足）。展开每张卡片可看完整触发词与备选条件。</p>
    <div class="rule-toolbar">
      <input id="ruleSearch" type="search" placeholder="搜索规则：例如 视频 / ppt / 调试 / 架构…" autocomplete="off" aria-label="搜索路由规则">
      <span class="hint">显示 <span id="ruleCount">${rules.length} / ${rules.length}</span> 条</span>
    </div>
    <div class="rule-grid">
${rulesHtml}
    </div>
    <div class="rule-empty" id="ruleEmpty">没有匹配的规则。请换一个关键词（如技能名、工具名、任务词），或清空搜索框。</div>
  </section>

  <section id="skills-ref">
    <div class="sec-head"><span class="sec-kicker">04 · SKILLS</span><h2 class="sec-title">技能逐个说明</h2></div>
    <p class="sub">来源：<code>skills/dsh-skill-hub/references/skills.md</code>。按来源分组，每个技能写明作用、触发条件、用法与边界。</p>
    <div class="md">
${skillsHtml}
    </div>
  </section>

  <section id="plugins-ref">
    <div class="sec-head"><span class="sec-kicker">05 · PLUGINS</span><h2 class="sec-title">插件逐个说明</h2></div>
    <p class="sub">来源：<code>skills/dsh-skill-hub/references/plugins.md</code>。24 个已安装插件：是什么、何时用、怎么用、边界与注意。</p>
    <div class="md">
${pluginsHtml}
    </div>
  </section>

  <section id="workflows-ref">
    <div class="sec-head"><span class="sec-kicker">06 · WORKFLOWS</span><h2 class="sec-title">组合工作流：任务 → 技能链 → 工具链 → 产出</h2></div>
    <p class="sub">来源：<code>skills/dsh-skill-hub/references/workflows.md</code>。跨多个 skill / 插件的任务按这些路径把能力串起来。</p>
    <div class="md">
${workflowsHtml}
    </div>
  </section>

  <section id="cleanup-ref">
    <div class="sec-head"><span class="sec-kicker">07 · CLEANUP</span><h2 class="sec-title">清理记录（删了什么、为什么、怎么还原）</h2></div>
    <p class="sub">来源：<code>skills/dsh-skill-hub/references/cleanup-report.md</code>。保留它是为了不重复踩坑，也可按记录还原。</p>
    <div class="md">
${cleanupHtml}
    </div>
  </section>

  <section id="maintenance">
    <div class="sec-head"><span class="sec-kicker">08 · MAINTENANCE</span><h2 class="sec-title">维护与测试</h2></div>
    <p class="sub">改路由、加 skill、更新文档后的最小工作流。</p>
    <div class="panel">
      <h3 class="sub-h" style="margin-top:0">怎么改路由</h3>
      <ol>
        <li>编辑 <code>skills/dsh-skill-hub/references/routing.json</code>：每条规则至少 1 个 <code>strong</code> 词、正确的 <code>load</code> 顺序、<code>note</code> 与 <code>examples</code>；条件改道写进 <code>alternatives</code>。</li>
        <li>运行 <code>npm test</code>：<code>test/skill-hub.test.mjs</code> 会校验结构（字段齐全、id 唯一、规则数 ≥ 50），并要求每条规则的每个 <code>examples</code> 都路由到规则自身，另有 21 条口语化改写回归。</li>
        <li>运行 <code>npm run build:guide</code> 重新生成本页 <code>docs/guide.html</code>（从 routing.json 与 references 的 markdown 自动生成）。</li>
        <li>把 <code>skills/dsh-skill-hub</code> 整个目录同步复制到 <code>~/.agents/skills/dsh-skill-hub</code>，本地会话才生效。</li>
        <li>提交并推送到 <code>git@github.com:zcxshan/myall-skills.git</code> 的 <code>main</code> 分支。</li>
      </ol>
      <h3 class="sub-h">常用命令</h3>
      <pre><code># 在仓库根目录（E:\\WorkPlace\\DSHWork\\myall-skills）
npm test                                  # 60 个测试（含路由示例校验与口语化回归）
npm run build:guide                       # 重新生成 docs/guide.html
node scripts/build-guide.mjs              # 同上，直接调用
node skills/dsh-skill-hub/scripts/route.mjs "&lt;任务&gt;" --json --top 3

# 同步到本机已安装的 skill（PowerShell）
Copy-Item skills/dsh-skill-hub/* ~/.agents/skills/dsh-skill-hub/ -Recurse -Force</code></pre>
      <h3 class="sub-h">文件地图</h3>
      <div class="table-wrap"><table>
        <thead><tr><th>文件</th><th>作用</th></tr></thead>
        <tbody>
          <tr><td><code>skills/dsh-skill-hub/SKILL.md</code></td><td>入口：自动路由协议、能力总览、快速路由表、边界、维护约定。</td></tr>
          <tr><td><code>skills/dsh-skill-hub/references/routing.json</code></td><td>机器可读路由表：${rules.length} 条规则（strong/keywords/load/tools/alternatives/examples/priority）。</td></tr>
          <tr><td><code>skills/dsh-skill-hub/scripts/route.mjs</code></td><td>零依赖路由脚本：打分、排序、格式化；<code>--json</code> / <code>--top N</code> / <code>--list</code> / <code>--help</code>。</td></tr>
          <tr><td><code>skills/dsh-skill-hub/references/skills.md</code></td><td>全部技能逐个说明（按来源分组）。</td></tr>
          <tr><td><code>skills/dsh-skill-hub/references/plugins.md</code></td><td>${pluginRows} 个插件的逐个说明与速览表。</td></tr>
          <tr><td><code>skills/dsh-skill-hub/references/workflows.md</code></td><td>组合工作流：任务 → 技能链 → 工具链 → 产出。</td></tr>
          <tr><td><code>skills/dsh-skill-hub/references/cleanup-report.md</code></td><td>2026-12-31 清理记录与还原方法。</td></tr>
          <tr><td><code>test/skill-hub.test.mjs</code></td><td>路由表结构、示例回归、口语化改写、CLI 输出、skill 自包含测试。</td></tr>
          <tr><td><code>scripts/build-guide.mjs</code></td><td>生成器：把 routing.json 与 references 的 markdown 合成为本页 <code>docs/guide.html</code>。</td></tr>
          <tr><td><code>docs/guide.html</code></td><td>本页：自包含、离线可读、可搜索、可交互演示路由。</td></tr>
        </tbody>
      </table></div>
    </div>
  </section>

  <footer>
    <p><strong>DSH 技能与插件手册</strong> · 由 <code>scripts/build-guide.mjs</code> 自动生成 · 数据源 <code>skills/dsh-skill-hub/references/</code> · 盘点快照 2026-12-31，技能是否可见以每次会话的可用技能目录为准。</p>
    <p>页面不依赖任何外部资源：无 CDN、无字体、无脚本外链，可直接双击离线打开，也可随仓库发布为 GitHub Pages 页面。</p>
  </footer>
</main>

<a href="#top" class="to-top" id="toTop" aria-label="回到顶部">↑</a>

<script>${browserJs}</script>
</body>
</html>
`;

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, html, 'utf8');
console.log('已生成 ' + outFile + ' （' + Buffer.byteLength(html, 'utf8') + ' 字节，' + rules.length + ' 条规则）');
