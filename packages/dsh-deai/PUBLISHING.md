# 发布手册（PUBLISHING）

本仓库是 `zcxshan/myall-skills`：以 `skills/` 为主体的技能集合。两类发布物分开管理：技能（`skills/de-ai-flavor`、`skills/xcskill-hub`）走 Agent Skills 渠道；`packages/dsh-deai` 是独立的可选 DeepSeek Harness 插件包。旧仓库 `zcxshan/dsh-deai` 的渠道记录已归档在 `docs/archive/`，之后的提交与发布以本仓库为准。

## 0. 发布前检查

```bash
npm test                    # 全部单测（含同步副本、路由、插件包元数据）
npm run validate:skills     # SKILL.md / routing.json / 宿主无关性
npm run build:guide         # 重新生成 docs/guide.html
```

## 1. 技能（主要渠道）

- **本仓库安装**：`npx skills add zcxshan/myall-skills`（可加 `--skill de-ai-flavor` / `--skill xcskill-hub` 只装一个）。
- **手动安装**：把整个 `skills/<name>/` 复制到宿主技能目录（如 `~/.agents/skills/`）。技能目录自包含，无依赖、无构建步骤。
- **skills.sh**：公开仓库含 `skills/<name>/SKILL.md` 即可被收录；播种一次安装触发索引。仓库 topics 保持 `agent-skills`、`claude-skills`、`skill-md`。
- **腾讯 SkillHub**：上传 zip 时打包整个 `skills/<name>/` 目录；`de-ai-flavor` 在旧仓库下的 slug `qu-ai-wei` 需要按新仓库重新核对。
- **其他目录**（skillstore.io、skillsmd.dev、ClawHub 等）：按平台表单填本仓库地址；提交流程见 git 历史与 `docs/archive/` 中的旧记录，以各平台当前页面为准。

## 2. DSH 插件包 `packages/dsh-deai`

只负责在 DSH 中注册技能与 `deai_scan` 工具；不装插件也能单独使用 `de-ai-flavor`。

本地验收：

```bash
cd packages/dsh-deai
npm pack --dry-run
npm pack                    # 生成 dsh-deai-0.1.0.tgz
```

GitHub Release（推送 `v*` tag 自动触发 `.github/workflows/release.yml`）：

1. workflows 先跑测试与技能校验；
2. 进入 `packages/dsh-deai` 执行 `npm pack`，把 `dsh-deai-<version>.tgz` 和复制出的 `dsh-deai.tgz` 上传到 Release。

用户安装：

```bash
dsh plugin --profile web add https://github.com/zcxshan/myall-skills/releases/latest/download/dsh-deai.tgz
```

发布后验收：

```powershell
Invoke-RestMethod https://api.github.com/repos/zcxshan/myall-skills/releases/latest | Select-Object tag_name, @{n='assets';e={$_.assets.name -join ', '}}
(Invoke-WebRequest https://github.com/zcxshan/myall-skills/releases/latest/download/dsh-deai.tgz -Method Head).StatusCode
```

## 3. 提交到 awesome-dsh-plugin 目录

- 条目草稿在 `packages/dsh-deai/awesome-dsh-plugin-entry.yml`（`url` 指向 `packages/dsh-deai`，`icon` 与 `tarball` 指向新仓库；目录条目里不能有注释）。
- `tarball` 应钉住某个 tag 的版本化附件 `releases/download/<tag>/dsh-deai-<version>.tgz`，目录才能从该 tag 的 `package.json` 读取版本与宿主声明。发新版后更新该字段。
- 仓库需带 `dsh-plugin` topic，并按目录 CI 要求提供 `pubspec` 等声明（见旧 PR 记录）。

## 4. 发布后自检

```bash
npx skills add zcxshan/myall-skills
# 新会话：「我装了哪些技能」「帮我给这段话去 AI 味：在当今这个时代……」
# 期望：xcskill-hub 路由到 de-ai-flavor；de-ai-flavor 先扫描 → 改写 → 复扫
dsh plugin --profile web add https://github.com/zcxshan/myall-skills/releases/latest/download/dsh-deai.tgz
```

## 5. 不做什么

- 根包 `myall-skills` 不发 npm 包；扫描器随仓库与技能目录分发。
- 不承诺「过 AI 检测」；对外文案保持「模板化信号密度，不是 AI 生成概率」。
