#!/usr/bin/env node
/**
 * 生成 docs/guide.html：myall-skills 技能与插件图文手册。
 * 数据来自 skills/xcskill-hub/references/ 与 skills/de-ai-flavor/references/，
 * 改完参考文件后运行 `npm run build:guide` 重新生成即可。
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const hubRef = join(root, 'skills', 'xcskill-hub', 'references');
const flavorRef = join(root, 'skills', 'de-ai-flavor', 'references');
const outFile = join(root, 'docs', 'guide.html');

const routing = JSON.parse(readFileSync(join(hubRef, 'routing.json'), 'utf8'));
const skillsMd = readFileSync(join(hubRef, 'skills.md'), 'utf8');
const curatedMd = readFileSync(join(hubRef, 'curated.md'), 'utf8');
const workflowsMd = readFileSync(join(hubRef, 'workflows.md'), 'utf8');
const patternsMd = readFileSync(join(flavorRef, 'rewrite-patterns.md'), 'utf8');
const skillDirs = readSkillCounts();

function readSkillCounts() {
  const dir = join(root, 'skills');
  const names = readdirSync(dir).filter((n) => {
    try {
      return statSync(join(dir, n)).isDirectory() && existsSync(join(dir, n, 'SKILL.md'));
    } catch {
      return false;
    }
  });
  return names;
}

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

function renderMarkdown(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;
  const startList = (ordered) => (ordered ? '<ol>' : '<ul>');
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === '') { i += 1; continue; }
    if (isHr(line)) { out.push('<hr>'); i += 1; continue; }
    if (isFence(line)) {
      i += 1;
      const code = [];
      while (i < lines.length && !isFence(lines[i])) { code.push(lines[i]); i += 1; }
      i += 1;
      out.push('<pre class="code"><code>' + esc(code.join('\n')) + '</code></pre>');
      continue;
    }
    if (isHeading(line)) {
      const m = /^(#{1,4})\s+(.*)$/.exec(line);
      const level = Math.min(4, m[1].length + 1);
      const id = 'h-' + Math.random().toString(36).slice(2, 8);
      out.push(`<h${level} id="${id}">` + renderInline(m[2]) + `</h${level}>`);
      i += 1;
      continue;
    }
    if (i + 1 < lines.length && line.includes('|') && isTableSep(lines[i + 1])) {
      const rows = [line, lines[i + 1]];
      i += 2;
      while (i < lines.length && lines[i].trim() !== '' && lines[i].includes('|')) { rows.push(lines[i]); i += 1; }
      out.push(renderTable(rows));
      continue;
    }
    if (/^\s*>/.test(line)) {
      const quote = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) { quote.push(lines[i].replace(/^\s*>\s?/, '')); i += 1; }
      out.push('<blockquote>' + renderInline(quote.join(' ')) + '</blockquote>');
      continue;
    }
    if (isOrderedStart(line) || isBullet(line)) {
      const ordered = isOrderedStart(line);
      out.push(startList(ordered));
      while (i < lines.length && (isOrderedStart(lines[i]) || isBullet(lines[i]))) {
        const text = lines[i].replace(/^\s*(?:[-*]|\d+\.)\s+/, '');
        i += 1;
        out.push('<li>' + renderInline(text) + '</li>');
      }
      out.push(ordered ? '</ol>' : '</ul>');
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() !== '' && !isHeading(lines[i]) && !isFence(lines[i]) && !isBullet(lines[i]) && !isOrderedStart(lines[i]) && !isHr(lines[i]) && !/^\s*>/.test(lines[i])) {
      if (i + 1 < lines.length && lines[i].includes('|') && isTableSep(lines[i + 1])) break;
      para.push(lines[i].trim());
      i += 1;
    }
    out.push('<p>' + renderInline(para.join(' ')) + '</p>');
  }
  return out.join('\n');
}

const entries = (skillsMd.match(/^### /gm) || []).length;
const curatedTotal = () => entries + 28;

const rulesJson = JSON.stringify(routing.rules).replace(/</g, '\\u003c').replace(/-->/g, '--\\u003e');

const page = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>myall-skills 技能与插件手册</title>
<style>
:root{--bg:#f6f7f9;--card:#ffffff;--ink:#16181d;--muted:#5b6472;--line:#e3e6ec;--accent:#3b5bfd;--accent-soft:#eef1ff;--ok:#0f7b4d;--ok-soft:#e6f4ec;--warn:#9a5b00;--warn-soft:#fff3dd;--code:#f1f3f7}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.7 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif}
a{color:var(--accent)}
.hero{background:linear-gradient(135deg,#1b2a6b 0%,#3b5bfd 55%,#7b5bff 100%);color:#fff;padding:52px 24px 42px}
.hero-inner{max-width:1180px;margin:0 auto}
.eyebrow{letter-spacing:.16em;font-size:12px;text-transform:uppercase;opacity:.8;margin-bottom:8px}
.hero h1{margin:0 0 10px;font-size:34px;line-height:1.25;font-weight:750}
.hero p{margin:0;max-width:760px;opacity:.92;font-size:15.5px}
.pills{display:flex;gap:8px;flex-wrap:wrap;margin-top:20px}
.pill{background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.28);border-radius:999px;padding:4px 12px;font-size:13px}
.pill b{font-weight:700}
nav{position:sticky;top:0;z-index:10;background:rgba(255,255,255,.94);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.nav-inner{max-width:1180px;margin:0 auto;padding:10px 24px;display:flex;gap:18px;flex-wrap:wrap;font-size:14px}
nav a{color:var(--ink);text-decoration:none;padding:4px 2px;border-bottom:2px solid transparent}
nav a:hover{color:var(--accent);border-color:var(--accent)}
main{max-width:1180px;margin:0 auto;padding:26px 24px 80px;display:grid;gap:26px}
section.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:24px 26px;box-shadow:0 1px 2px rgba(16,24,40,.04)}
section h2{margin:0 0 6px;font-size:23px;letter-spacing:-.01em}
section .lead{margin:0 0 16px;color:var(--muted);font-size:14.5px}
h3{font-size:17px;margin:22px 0 8px}
h4{font-size:15px;margin:18px 0 6px}
code{font-family:ui-monospace,SFMono-Regular,Consolas,"Liberation Mono",Menlo,monospace;font-size:.92em;background:var(--code);padding:1px 5px;border-radius:5px}
pre.code{background:#121622;color:#e6ecff;padding:14px 16px;border-radius:10px;overflow:auto;font-size:13px;line-height:1.6}
pre.code code{background:none;padding:0;color:inherit;font-size:inherit}
.table-wrap{overflow:auto;border:1px solid var(--line);border-radius:10px;margin:12px 0}
table{border-collapse:collapse;width:100%;font-size:13.5px}
th,td{padding:8px 11px;border-bottom:1px solid var(--line);vertical-align:top}
th{background:#f3f5f9;font-weight:650;white-space:nowrap}
tr:last-child td{border-bottom:none}
.stat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:14px 0 4px}
.stat{border:1px solid var(--line);border-radius:12px;padding:14px 16px;background:#fbfcfe}
.stat .n{font-size:26px;font-weight:750;letter-spacing:-.02em}
.stat .t{color:var(--muted);font-size:13px}
.toolbar{display:flex;gap:10px;align-items:center;margin:6px 0 14px;flex-wrap:wrap}
.toolbar input{flex:1;min-width:220px;padding:9px 12px;border:1px solid var(--line);border-radius:9px;font:inherit;background:#fff}
.toolbar .count{color:var(--muted);font-size:13px;white-space:nowrap}
.rule-list{display:grid;gap:12px}
.rule{border:1px solid var(--line);border-radius:12px;padding:14px 16px;background:#fbfcfe}
.rule.head{border-left:4px solid var(--accent)}
.rule h4{display:flex;gap:8px;flex-wrap:wrap;align-items:baseline;margin:0 0 6px;font-size:15px}
.rule .rid{font-family:ui-monospace,Consolas,monospace;font-size:12.5px;color:var(--accent);background:var(--accent-soft);padding:1px 7px;border-radius:6px}
.rule .prio{margin-left:auto;color:var(--muted);font-size:12px;white-space:nowrap}
.chips{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0}
.chip{font-size:12.5px;padding:1px 8px;border-radius:999px;background:#eef1f6;color:#333c4d}
.chip.strong{background:var(--accent-soft);color:#2b3fc4;font-weight:600}
.chip.load{background:var(--ok-soft);color:var(--ok);font-family:ui-monospace,Consolas,monospace}
.chip.note{background:var(--warn-soft);color:var(--warn)}
.rule .row{display:flex;gap:8px;flex-wrap:wrap;align-items:baseline;font-size:13px;margin:3px 0}
.rule .lbl{color:var(--muted);min-width:40px}
.rule .ex{color:#445}
blockquote{margin:12px 0;padding:10px 14px;border-left:3px solid var(--accent);background:var(--accent-soft);border-radius:0 8px 8px 0}
hr{border:none;border-top:1px solid var(--line);margin:22px 0}
footer{max-width:1180px;margin:0 auto;padding:0 24px 40px;color:var(--muted);font-size:12.5px}
@media (max-width:640px){.hero h1{font-size:26px}section.card{padding:18px 16px}main{padding:16px 12px 60px}.nav-inner{padding:8px 12px;gap:12px}}
</style>
</head>
<body>
<header class="hero">
  <div class="hero-inner">
    <div class="eyebrow">myall-skills · 技能与插件手册</div>
    <h1>106 个 Agent Skills，一张表看懂该用哪个</h1>
    <p>78 个可移植技能（41 个通用，含去 AI 味 <code>de-ai-flavor</code> 与总入口 <code>xcskill-hub</code>；37 个 Firecrawl 网络技能）+ 28 个宿主附带技能。先看 <code>curated.md</code> 的人工分级精选，再到 <code>routing.json</code> 查按原话如何自动路由；本页由 <code>npm run build:guide</code> 生成。</p>
    <div class="pills">
      <span class="pill"><b>${entries}</b> 个技能</span>
      <span class="pill"><b>${routing.rules.length}</b> 条路由规则</span>
      <span class="pill"><b>6</b> 个仅手动技能</span>
      <span class="pill"><b>37</b> 个 Firecrawl 技能</span>
      <span class="pill"><b>106</b> 项人工分级（含宿主附带 28 个）</span>
      <span class="pill"><b>${skillDirs.length}</b> 个仓库内置技能</span>
    </div>
  </div>
</header>
<nav>
  <div class="nav-inner">
    <a href="#overview">总览</a>
    <a href="#quickstart">快速上手</a>
    <a href="#routing">路由规则</a>
    <a href="#curated">精选分级</a>
    <a href="#skills-ref">技能逐个说明</a>
    <a href="#workflows">组合工作流</a>
    <a href="#flavor">去 AI 味对照</a>
  </div>
</nav>
<main>
<section class="card" id="overview">
  <h2>总览</h2>
  <p class="lead">本仓库以 <code>skills/*</code> 为发布主体；宿主插件放在可选的 <code>packages/</code>。</p>
  <div class="stat-grid">
    <div class="stat"><div class="n">${entries}</div><div class="t">可移植技能（78 = 41 通用 + 37 Firecrawl）</div></div>
    <div class="stat"><div class="n">${routing.rules.length}</div><div class="t">路由规则（<code>routing.json</code>）</div></div>
    <div class="stat"><div class="n">${curatedTotal()}</div><div class="t">人工精选分级（78 可移植 + 28 宿主附带）</div></div>
    <div class="stat"><div class="n">2</div><div class="t">仓库内置：<code>xcskill-hub</code>、<code>de-ai-flavor</code></div></div>
    <div class="stat"><div class="n">6</div><div class="t">仅手动技能（<code>/handoff</code>、<code>/teach</code> 等）</div></div>
    <div class="stat"><div class="n">37</div><div class="t">Firecrawl 技能（13 核心 + 5 build + 19 workflows）</div></div>
    <div class="stat"><div class="n">0</div><div class="t">技能文件里的宿主依赖（通用技能）</div></div>
  </div>
  <h3>仓库结构</h3>
  <pre class="code"><code>myall-skills/
├─ skills/                 # 发布主体：每个技能一个自包含目录
│  ├─ de-ai-flavor/        # 去 AI 味（SKILL.md + lib/ 扫描器 + references/）
│  └─ xcskill-hub/         # 技能总入口（SKILL.md + scripts/route.mjs + references/）
├─ lib/                    # 扫描/改写核心唯一真源（被同步进技能与插件）
├─ packages/dsh-deai/      # 可选：DSH 宿主插件包
├─ docs/                   # guide.html（本页）与 archive/ 历史文档
└─ scripts/                # 同步、校验、脚手架、生成本页</code></pre>
  <h3>怎么读本页</h3>
  <ul>
    <li><b>路由规则</b>：模型拿到任务原话后怎么选技能；按强信号短语、稀有度加权关键词与排除条件打分，不靠规则顺序。</li>
    <li><b>精选分级</b>：哪些先看、哪些重叠、哪些需要谨慎（来自 <code>curated.md</code>）。</li>
    <li><b>技能逐个说明</b>：每个技能是什么、什么时候用（来自 <code>skills.md</code>）。</li>
    <li><b>组合工作流</b>：多技能如何按序接力（来自 <code>workflows.md</code>）。</li>
    <li><b>去 AI 味对照</b>：常见套话的改写方向与示例（来自 <code>rewrite-patterns.md</code>）。</li>
  </ul>
</section>

<section class="card" id="quickstart">
  <h2>快速上手</h2>
  <p class="lead">让智能体自己挑技能，有三条路径。</p>
  <h3>1. 安装到任意支持 Agent Skills 的宿主</h3>
  <pre class="code"><code>npx skills add zcxshan/myall-skills          # 全部技能
npx skills add zcxshan/myall-skills --skill de-ai-flavor   # 只装一个</code></pre>
  <h3>2. 让 xcskill-hub 按任务原话路由</h3>
  <pre class="code"><code>node ~/.agents/skills/xcskill-hub/scripts/route.mjs "帮我把这个网页做得更高级一点"
node ~/.agents/skills/xcskill-hub/scripts/route.mjs --json "这个 exe 帮我看看"</code></pre>
  <h3>3. 去 AI 味：先体检，再改写，复扫对照</h3>
  <pre class="code"><code>node skills/de-ai-flavor/lib/cli.js scan draft.md --profile general
node skills/de-ai-flavor/lib/cli.js rewrite draft.md &gt; prompt.txt
node skills/de-ai-flavor/lib/cli.js scan rewritten.md</code></pre>
  <p>Firecrawl 技能走 <code>firecrawl</code> CLI（keyless 免费档可跑 <code>firecrawl scrape &lt;url&gt;</code>；需要账号的功能由你决定是否登录）。</p>
  <h3>4. 盘点本机技能与文档是否对得上</h3>
  <pre class="code"><code>npm run audit:skills                        # 扫描 ~/.agents/skills，对账 routing/skills.md/curated.md
npm run audit:skills -- --json              # 机器可读结果
npm run audit:skills -- --extra-root &lt;目录&gt; # 追加宿主/插件技能目录</code></pre>
</section>

<section class="card" id="routing">
  <h2>路由规则</h2>
  <p class="lead">共 <strong>${routing.rules.length}</strong> 条规则：先做全半角/大小写/空白归一，<code>strong</code> 强信号每个 +4 分且不受停用词影响，<code>keywords</code> 按稀有度加权（泛词进 <code>stopwords</code> 过滤），<code>exclude</code> 排除冲突任务（普通子串或 <code>re:</code> 正则）；按分数与特异常度给出高/中/低置信度和 <code>load</code> 加载顺序。输入一句话可实时过滤。</p>
  <div class="toolbar">
    <input id="ruleFilter" type="search" placeholder="比如：去 AI 味 / 网页设计 / 文献综述 / 监控网页" aria-label="过滤路由规则">
    <span class="count" id="ruleCount">${routing.rules.length} / ${routing.rules.length}</span>
  </div>
  <div class="rule-list" id="ruleList"></div>
</section>

<section class="card" id="curated">
  <h2>精选分级与取舍</h2>
  <p class="lead">来自 <code>skills/xcskill-hub/references/curated.md</code>：先看核心精选，再按场景取用；重叠项与缺口都有说明。</p>
  ${renderMarkdown(curatedMd)}
</section>

<section class="card" id="skills-ref">
  <h2>技能逐个说明</h2>
  <p class="lead">按类别列出 78 个可移植技能（来源：<code>skills/xcskill-hub/references/skills.md</code>）；宿主附带的 28 个见上一节与 <code>curated.md</code>。</p>
  ${renderMarkdown(skillsMd)}
</section>

<section class="card" id="workflows">
  <h2>组合工作流</h2>
  <p class="lead">多技能接力时的推荐顺序（来源：<code>skills/xcskill-hub/references/workflows.md</code>）。</p>
  ${renderMarkdown(workflowsMd)}
</section>

<section class="card" id="flavor">
  <h2>去 AI 味改写对照</h2>
  <p class="lead">来自 <code>skills/de-ai-flavor/references/rewrite-patterns.md</code>：查方向与例句，不要逐词替换。</p>
  ${renderMarkdown(patternsMd)}
</section>
</main>
<footer>myall-skills · 本页由 scripts/build-guide.mjs 生成（${entries} 个可移植技能 + 28 个宿主附带技能 = 106 项；${routing.rules.length} 条路由规则），请勿手改。</footer>
<script>
const RULES = ${rulesJson};
const list = document.getElementById('ruleList');
const count = document.getElementById('ruleCount');
const input = document.getElementById('ruleFilter');
function chip(text, cls) { const s = document.createElement('span'); s.className = 'chip' + (cls ? ' ' + cls : ''); s.textContent = text; return s; }
function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
function renderRule(rule) {
  const card = el('div', 'rule');
  const h = el('h4');
  h.appendChild(el('span', 'rid', rule.id));
  h.appendChild(el('span', '', rule.title));
  h.appendChild(el('span', 'prio', 'priority ' + rule.priority));
  card.appendChild(h);
  const rowStrong = el('div', 'row');
  rowStrong.appendChild(el('span', 'lbl', '强词'));
  const cs = el('div', 'chips'); (rule.strong || []).forEach((s) => cs.appendChild(chip(s, 'strong'))); rowStrong.appendChild(cs); card.appendChild(rowStrong);
  const rowKw = el('div', 'row');
  rowKw.appendChild(el('span', 'lbl', '关键词'));
  const ck = el('div', 'chips'); (rule.keywords || []).forEach((s) => ck.appendChild(chip(s))); rowKw.appendChild(ck); card.appendChild(rowKw);
  const rowLoad = el('div', 'row');
  rowLoad.appendChild(el('span', 'lbl', '加载'));
  const cl = el('div', 'chips'); (rule.load || []).forEach((s) => cl.appendChild(chip(s, 'load'))); rowLoad.appendChild(cl); card.appendChild(rowLoad);
  if (rule.note) { const rn = el('div', 'row'); rn.appendChild(el('span', 'lbl', '说明')); rn.appendChild(el('span', 'note', rule.note)); card.appendChild(rn); }
  if (rule.examples && rule.examples.length) {
    const re = el('div', 'row'); re.appendChild(el('span', 'lbl', '示例')); re.appendChild(el('span', 'ex', rule.examples.map((e) => '「' + (typeof e === 'string' ? e : e.text) + '」').join(' '))); card.appendChild(re);
  }
  return card;
}
function draw() {
  const q = (input.value || '').trim().toLowerCase();
  const terms = q.split(/\\s+/).filter(Boolean);
  const shown = RULES.filter((r) => {
    if (!terms.length) return true;
    const hay = [r.id, r.title, r.note || '', (r.strong || []).join(' '), (r.keywords || []).join(' '), (r.load || []).join(' ')].join(' ').toLowerCase();
    return terms.every((t) => hay.includes(t));
  });
  list.innerHTML = '';
  shown.forEach((r) => list.appendChild(renderRule(r)));
  count.textContent = shown.length + ' / ' + RULES.length;
  if (!shown.length) list.appendChild(el('p', 'lead', '没有匹配的规则，换个关键词试试。'));
}
input.addEventListener('input', draw);
draw();
</script>
</body>
</html>
`;

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, page, 'utf8');
console.log(`已生成 ${outFile} （${Buffer.byteLength(page)} 字节，${routing.rules.length} 条规则，${entries} 个技能）`);
