/**
 * dsh-deai：Host-only 插件入口。
 *
 * 注册两样东西：
 *   1. skill `de-ai-flavor` —— 改写方法论与边界（模型改写时的工作流）
 *   2. tool `deai_scan` —— 零模型调用的中英双语扫描器（诊断 / 复扫）
 *
 * 不联网、不调用模型、不读写用户文件。
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { scan } from './scan.js';
import { renderReport } from './render.js';

export const name = 'dsh-deai';
export const inject = ['tools', 'skills'];

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const skillDir = join(root, 'skills', 'de-ai-flavor');
const skillFile = join(skillDir, 'SKILL.md');

const PROFILES = ['general', 'academic', 'business', 'fiction'];
const DEFAULT_MAX_CHARS = 60000;

/** 解析 SKILL.md 的 frontmatter，返回 { meta, body }。 */
export function parseSkill(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  const meta = {};
  if (m) {
    for (const line of m[1].split(/\r?\n/)) {
      const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line.trim());
      if (kv) meta[kv[1]] = kv[2].replace(/^["']|["']$/g, '');
    }
  }
  const body = m ? text.slice(m[0].length).trim() : text.trim();
  return { meta, body };
}

function readSkill() {
  const parsed = parseSkill(readFileSync(skillFile, 'utf8'));
  return {
    name: 'de-ai-flavor',
    description: parsed.meta.description || 'Use when rewriting text so it stops reading like templated model output.',
    content: parsed.body,
  };
}

const TOOL_PARAMETERS = {
  type: 'object',
  properties: {
    text: {
      type: 'string',
      description: '要扫描的文本。只分析自然语言；代码块、行内代码、URL、HTML 会被自动忽略。空文本会被拒绝。',
    },
    profile: {
      type: 'string',
      enum: PROFILES,
      description: '文体：general 通用文本 / academic 学术写作 / business 商务与营销 / fiction 小说与叙事。决定各维度的权重；省略时用插件配置的 defaultProfile。',
    },
  },
  required: ['text'],
  additionalProperties: false,
};

const TOOL_OUTPUT_SCHEMA = {
  type: 'object',
  properties: {
    score: { type: 'number', description: '模式风险分 0-100（模板化信号密度，不是 AI 概率）。' },
    risk: { type: 'string', enum: ['low', 'medium', 'high'] },
    language: { type: 'string', enum: ['zh', 'en', 'mixed', 'unknown'] },
    profile: { type: 'string', enum: PROFILES },
    findings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          category: { type: 'string' },
          title: { type: 'string' },
          severity: { type: 'string' },
          deduction: { type: 'number' },
          hits: { type: 'number' },
          evidence: {
            type: 'array',
            items: {
              type: 'object',
              properties: { text: { type: 'string' }, count: { type: 'number' } },
            },
          },
          advice: { type: 'string' },
        },
      },
    },
    metrics: { type: 'object' },
    note: { type: 'string' },
  },
  required: ['score', 'risk', 'language', 'profile', 'findings', 'metrics'],
};

const TOOL_DESCRIPTION =
  '扫描一段中英文文本里的「AI 味」模式信号（套话、空泛抽象、对举排比、段尾升华、公式化开头结尾、标点滥用、句长过于均匀等），' +
  '返回模式风险分、逐项扣分与证据、文本指标和改写建议。零模型调用、零网络。' +
  '用于改写前诊断和改写后复扫；分数衡量模板化程度，不判断作者身份，也不保证通过任何检测器。';

function normalizeConfig(config) {
  const c = config && typeof config === 'object' ? config : {};
  const defaultProfile = PROFILES.includes(c.defaultProfile) ? c.defaultProfile : 'general';
  const rawMax = Number(c.maxChars);
  const maxChars = Number.isFinite(rawMax) && rawMax >= 500 ? Math.floor(rawMax) : DEFAULT_MAX_CHARS;
  return { defaultProfile, maxChars };
}

export function apply(ctx, config) {
  const cfg = normalizeConfig(config);

  const skill = readSkill();
  ctx.effect(() =>
    ctx.skills.register({
      name: skill.name,
      description: skill.description,
      content: skill.content,
      source: 'runtime',
      resourceBase: { kind: 'directory', path: skillDir },
    }),
  );

  ctx.effect(() =>
    ctx.tools.register({
      name: 'deai_scan',
      description: TOOL_DESCRIPTION,
      parameters: TOOL_PARAMETERS,
      output: {
        schema: TOOL_OUTPUT_SCHEMA,
        render(_args, value) {
          return [{ type: 'text', text: renderReport(value, { locale: 'zh' }) }];
        },
      },
      async execute(args) {
        const a = args && typeof args === 'object' ? args : {};
        if (typeof a.text !== 'string' || a.text.trim() === '') {
          throw new Error('文本为空：请传入要扫描的 text。');
        }
        const profile = PROFILES.includes(a.profile) ? a.profile : cfg.defaultProfile;
        let text = a.text;
        let note;
        if (text.length > cfg.maxChars) {
          text = text.slice(0, cfg.maxChars);
          note = `文本超过上限（${cfg.maxChars} 字符），仅扫描了前 ${cfg.maxChars} 个字符。`;
        }
        const result = scan(text, { profile });
        if (note) result.note = note;
        return result;
      },
    }),
  );
}
