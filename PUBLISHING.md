# 发布手册（PUBLISHING）

> 状态（2026-12-28）：代码、测试（53/53）、本地安装验证已就绪；**npm 账号注册受阻，本手册以“无需 npm”的渠道为主**。增长与文案打法见 [docs/GROWTH.md](./GROWTH.md)。
>
> 已执行：GitHub Release `v0.1.0`（资产 `dsh-deai.tgz` / `dsh-deai-0.1.0.tgz` 可下载）· DSH 社区 PR [#27600](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/27600)（PR check 通过；Submission gate 只剩「仓库满 1 天」，约 2026-12-29 19:45 +08 自动重跑放行）· skills.sh 页 https://www.skills.sh/zcxshan/dsh-deai 已上线 · skillstore.io 已提交（pending，id `fdb27a5b-34c0-4b15-9e61-57df5a901738`）· 腾讯 SkillHub 已提交（slug `qu-ai-wei`，状态「安全审核中」，作者本人已实名认证）· ClawHub 按用户决定不发布（平台仍活跃但偏 OpenClaw 生态）。渠道热度数据见 [docs/GROWTH.md](./docs/GROWTH.md) 顶部；一仓多产物的仓库规划见 [docs/REPO-PLAN.md](./docs/REPO-PLAN.md)。

## 0. 发布前检查（可复跑）

```bash
cd E:\WorkPlace\DSHWork\dsh-deai
npm test                 # 53/53 通过（pretest 自动同步 skills/de-ai-flavor/lib）
npm pack --dry-run       # 28 files, ~67 kB
node skills/de-ai-flavor/lib/cli.js scan test/fixtures/ai-zh.txt --json
```

## 1. GitHub Release（所有渠道的地基）

`main` 推送后，打 tag 触发 `.github/workflows/release.yml`：

```bash
git tag v0.1.0
git push origin v0.1.0
```

工作流会：跑测试 → `npm pack` → `gh release create`，上传两个资产：
- `dsh-deai-0.1.0.tgz`（版本化）
- `dsh-deai.tgz`（版本无关，永久链接用）

验收：

```powershell
Invoke-RestMethod https://api.github.com/repos/zcxshan/dsh-deai/releases/latest | Select-Object tag_name, @{n='assets';e={$_.assets.name -join ', '}}
(Invoke-WebRequest https://github.com/zcxshan/dsh-deai/releases/latest/download/dsh-deai.tgz -Method Head).StatusCode   # 302/200
```

用户安装（README 已写）：

```bash
dsh plugin --profile web add https://github.com/zcxshan/dsh-deai/releases/latest/download/dsh-deai.tgz
# 或源码（pnpm 可能要求允许构建脚本）
dsh plugin --profile web add github:zcxshan/dsh-deai
```

## 2. 提交到 DSH 社区目录（awesome-dsh-plugin）

- 目录仓库：https://github.com/awesome-dsh-plugin/awesome-dsh-plugin
- Fork → 默认分支新增 `data/plugins/zcxshan__dsh-deai.yml`（内容 = `submission/awesome-dsh-plugin-entry.yml`，该文件已无注释，可原样复制；目录条目里**不能有注释**）→ 提 PR。
- 一个 PR 只提交自己的条目；不要手改 README。
- 条目关键字段：`category: skill`（合法值只有 agi/ui/usage/theme/model/identity/session/memory/tools/wsl/browser/vision/voice/docs/skill/workflow/git/notify/dev/security/remote/market/fun）、`tarball`（**钉住 tag** 的 `releases/download/v0.1.0/dsh-deai-0.1.0.tgz`：目录对「固定 Release 附件」的条目会从该 tag 的 package.json 读版本号与宿主声明；若写 `latest/download/` 则版本号/清单无法探测，显示为未知）、`icon`。
- 发新版时：推新 tag（工作流会同时上传 `dsh-deai-<ver>.tgz` 与版本无关的 `dsh-deai.tgz`）→ 再提一个小 PR 把 `tarball` 改成新 tag 的版本化附件。README 里的安装命令用 `latest/download/dsh-deai.tgz`，永远指向最新版。
- **不要求 npm 包**；无 npm 时商店照常收录和安装，只少一个 npm 下载数字。仓库需创建满 1 天（CI 自动 gate，过期结论会自动重跑，不必空提交）、带 `dsh-plugin` topic。
- 合入后自动同步到 awesome-dsh-plugin.com、dsh-market、Discover。

## 3. 发布到通用 Skill 社区

### 3.1 skills.sh
- 无提交表单；公开仓库含 `skills/<name>/SKILL.md`（已有）+ topics（`agent-skills`、`claude-skills`、`skill-md`）。
- 播种一次安装，触发收录与排行：
  ```bash
  npx skills add zcxshan/dsh-deai
  ```

### 3.2 ClawHub
```bash
npx -y clawhub login --device        # 浏览器打开打印出的 URL 完成授权
npx -y clawhub skill publish skills/de-ai-flavor --slug de-ai-flavor --version 0.1.0 \
  --source-repo https://github.com/zcxshan/dsh-deai --source-commit <main sha>
```
ClawHub Skill 采用 MIT-0，不支持单 Skill 付费。

### 3.3 免登录目录
```powershell
Invoke-RestMethod -Method Post -Uri 'https://skillstore.io/api/submit' -ContentType 'application/json' -Body '{"github_url":"https://github.com/zcxshan/dsh-deai","notify_via_github":false}'
Invoke-RestMethod -Method Post -Uri 'https://skillsmd.dev/api/submit' -ContentType 'application/json' -Body '{"repo":"zcxshan/dsh-deai"}'
```
接口与可达性会变；失败即跳过。skillbay.sh 需要联系人邮箱，由作者本人提交。

### 3.4 需登录/平台托管（按需再做）
扣子 Coze 技能商店（申请制、需资质）、讯飞 Astron SkillHub（skill.xfyun.cn/publish）、腾讯 SkillHub（skillhub.cn）、智谱 AgentMore、LobeHub Skills、WorkBuddy 开放平台；GitHub PR 型：VoltAgent/awesome-agent-skills（外部可开 PR）。

## 4. 发布后自检

```bash
dsh plugin --profile web add https://github.com/zcxshan/dsh-deai/releases/latest/download/dsh-deai.tgz
# 新开会话：「帮我把这段话去 AI 味：在当今这个时代，人工智能……」
# 期望：de-ai-flavor 技能触发 → deai_scan → 改写 → 复扫对照
npx skills add zcxshan/dsh-deai     # 在非 DSH 宿主验证独立 skill 自带的 lib/cli.js
```

## 5. npm（可选，等账号可用后再做）

- `npm login` → `npm whoami` → `npm publish --registry https://registry.npmjs.org --access public`
- 发布后 `npm view dsh-deai version dist.tarball repository.url`，再把 README 的 npm 安装命令改为可用状态。发布前不要宣传 npm 渠道。

## 发布文案（可直接用作 GitHub Release / 社区帖）

标题：**dsh-deai 0.1.0 — 去 AI 味：先体检，再动笔，不换词**

正文要点：

- 不是同义词替换器：内置 `de-ai-flavor` skill 教模型按「结构 → 句长 → 用词」重写，改完复扫对照；
- `deai_scan` 零模型调用、纯本地：中英双语、八类模板化信号、四种文体档位（general/academic/business/fiction）、句长/段长节奏指标；
- skill 目录自包含：自带零依赖扫描器（`lib/cli.js`），Claude Code / Codex / Cursor / OpenClaw 也能 `npx skills add zcxshan/dsh-deai`；
- 明确不承诺骗过检测器：分数是模板化信号密度，不是 AI 生成概率；
- 可独立当 CLI 用：`scan` / `fix` / `rewrite`，也可作为库导入；
- 53 个单测，零运行时依赖，MIT。
