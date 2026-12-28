#!/usr/bin/env node
/**
 * 新建一个通用 skill 的脚手架：skills/<name>/SKILL.md。
 *
 * 用法：
 *   node scripts/new-skill.mjs <name> [--zh "中文名"] [--en "English name"]
 *
 * 约定（skills.sh / Agent Skills / 本仓库通用）：
 *   - name 只能是小写字母、数字、连字符，且必须与目录名一致；
 *   - 一个 skill 一个目录、自包含（脚本和参考文档都放目录里）；
 *   - 写好之后在 README.md / README.en.md / skills/README.md 的一览表里加一行。
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const option = (flag) => {
  const i = argv.indexOf(flag);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : '';
};
const name = argv.find((a) => !a.startsWith('--') && a !== option('--zh') && a !== option('--en'));

if (!name || name === '-h' || name === '--help') {
  console.log('用法：node scripts/new-skill.mjs <name> [--zh "中文名"] [--en "English name"]');
  console.log('示例：node scripts/new-skill.mjs meeting-notes --zh "会议纪要" --en "meeting notes"');
  process.exit(name ? 0 : 1);
}
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name.length > 64) {
  console.error(`无效的 skill 名 "${name}"：只能用小写字母、数字和连字符，≤64 字符（如 meeting-notes）。`);
  process.exit(1);
}

const dir = join(root, 'skills', name);
if (existsSync(dir)) {
  console.error(`skills/${name}/ 已存在，不覆盖。`);
  process.exit(1);
}

const zh = option('--zh') || name;
const en = option('--en') || name;
const skillMd = `---
name: ${name}
description: ${zh}。<一句话说明它能做什么、产出什么>。Use when the user asks for ${en} or the task needs ${zh}.
---

# ${zh}（${name}）

> 一句话：解决什么问题、产出什么。

## 什么时候用

- 用户明确要求「${zh}」
- 任务里出现以下信号：<列出 2–3 个触发场景>

## 工作流

1. **先看输入**：确认目标、读者，以及必须保留的事实与格式。
2. **做核心工作**：<步骤>。
3. **自检**：<检查点>。
4. **交付**：给出结果，并说明需要用户确认的地方。

## 边界

- 不编造原文没有的事实、数字、人名或来源。
- 不确定的地方标出来让用户确认，不要替用户拍板。

## 参考

- \`references/\`：<按需补充参考文档；没有就删掉这一节>
`;

mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'SKILL.md'), skillMd, 'utf8');

console.log(`已创建 skills/${name}/SKILL.md`);
console.log('下一步：');
console.log(`  1. 编辑 skills/${name}/SKILL.md，把 <...> 占位符换成真实内容；`);
console.log('  2. 在 README.md / README.en.md 的「产物目录」和 skills/README.md 的一览表里加一行；');
console.log('  3. 跑 npm test，确认没有破坏现有测试；');
console.log(`  4. 要上架 SkillHub 时，把 skills/${name}/ 整个目录打成 zip 上传。`);
