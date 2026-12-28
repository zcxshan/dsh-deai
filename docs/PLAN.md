# dsh-deai 实现计划与状态

> 最后更新：2026-12-28。已完成项均经过实跑验证，证据见括号。

## 阶段 0：调研与形态确认（完成）

- [x] 调研「去 AI 味」研究与现有做法（模板化结构、句长节奏、套话库存、对举排比；见 docs/DESIGN.md）；
- [x] 确认 DSH 插件/skill 注册方式（`ctx.skills.register` / `ctx.tools.register`，cordis_inspect 实查）；
- [x] 与用户确认交付形态：Host 插件 + 内置 skill + 扫描工具；
- [x] 写设计文档（docs/DESIGN.md）。

## 阶段 1：扫描核心（完成）

- [x] 建项目骨架：package.json、cordis.patch.yml、目录结构；
- [x] 写词表与规则（lib/lexicons.js，中英双语，按类别与严重度）；
- [x] 写 `lib/scan.js`：遮罩、语言检测、分词/分句、词表命中、结构指标、评分；
- [x] 写 `lib/render.js`：Markdown 报告（中/英）与 JSON；
- [x] 写测试样本：自然中文、典型 AI 中文、学术中文、小说中文、典型 AI 英文、自然英文、代码/URL/HTML 遮罩、边界输入；
- [x] 运行测试并校准阈值（`node --test`：49/49 通过，含高风险/低风险分档断言）。

## 阶段 2：Skill 与插件入口（完成）

- [x] 写 `skills/de-ai-flavor/SKILL.md` 与 `references/rewrite-patterns.md`；
- [x] 写 `lib/index.js`：`apply` 注册 skill 与 `deai_scan`；
- [x] 写 locale/zh.json、locale/en.json、assets/icon.png（7.4KB PNG，256×256）；
- [x] 写工具参数 schema、output schema、render；
- [x] 测试插件注册（mock ctx，7 项）；
- [x] 真实 DSH 安装：`plugin_manager install_bundle` 返回 `application: applied`，技能目录已出现 `de-ai-flavor`，本会话实测调用 `deai_scan` 返回完整报告。

## 阶段 3：CLI、文档与发布物（完成）

- [x] 写 `lib/cli.js`（scan、fix、rewrite、--json、--lang、--profile、--write、--out、--version、--help）；
- [x] 写 README.md / README.en.md / docs/DETAIL.md / CHANGELOG.md / LICENSE / CONTRIBUTING.md / PUBLISHING.md；
- [x] 写 GitHub Actions CI（ubuntu/windows/macos × node 22/24）；
- [x] `npm test` 49/49 通过；`npm pack --dry-run` 21 个文件、约 61KB；
- [x] 初始化 git 仓库并提交；生成 `dist/dsh-deai-0.1.0.tgz`。

## 阶段 4：社区发布（部分完成：卡在凭据）

- [x] 检查登录状态：git 已配置（zcx / 2434073486@qq.com）；无 gh CLI；`npm whoami` 返回 ENEEDAUTH；无 GITHUB_TOKEN / NPM_TOKEN；
- [x] 调研收录渠道：awesome-dsh-plugin 目录（`data/plugins/<owner>__<repo>.yml`，npm 包发布后提交 PR）、dsh-market 自动读取该目录；
- [x] 准备收录条目草稿：`submission/awesome-dsh-plugin-entry.yml`；
- [x] 写发布手册：PUBLISHING.md（含每条命令与验收点）；
- [ ] 发布 npm 包（需要用户 `npm login` 或 NPM_TOKEN，由用户授权后执行）；
- [ ] 创建/推送 GitHub 公开仓库、打 topic `dsh-plugin`（需要用户 GitHub 账号或 token）；
- [ ] 向 awesome-dsh-plugin 提交 PR（需要先有公开仓库与 npm 包，且仓库年龄 ≥1 天）；
- [ ] 如凭据不可用，交付发布脚本 + 明确步骤，并如实说明未完成项。

## 验收命令

```bash
npm test
npm pack --dry-run
node lib/cli.js scan test/fixtures/ai-zh.txt
node lib/cli.js scan test/fixtures/human-zh.txt --json
```

## 待确认

- GitHub 账号/仓库地址（用于 repository 字段与目录条目文件名 owner__repo）；
- npm 账号（用于真正发布）；
- 许可证署名（默认 MIT，署名 zcx）。
