# 发布手册（PUBLISHING）

> 当前状态：代码、测试、本地安装验证、发布物已就绪；**npm 与 GitHub 均未登录**（`npm whoami` → ENEEDAUTH，无 gh CLI、无 token），所以真正对外发布这一步需要你登录后执行。下面每一步都给出验收点。

## 0. 发布前检查（已完成，可复跑）

```bash
cd E:\WorkPlace\DSHWork\dsh-deai
npm test                 # 49/49 通过
npm pack --dry-run       # 21 files, ~61 kB
node lib/cli.js scan test/fixtures/ai-zh.txt
```

## 1. 创建 GitHub 公开仓库并推送

先登录 GitHub（任选其一）：

- 安装 [GitHub CLI](https://cli.github.com/) 后 `gh auth login`；
- 或使用 Personal Access Token（classic，勾选 `repo`、`workflow` 权限）：
  `git remote add origin https://<user>:<token>@github.com/<owner>/dsh-deai.git`（注意不要把 token 写进提交历史或分享给他人）。

然后：

```bash
git branch -M main
# 先在 package.json 补上 "repository": "https://github.com/<owner>/dsh-deai"，
# 并同步修改 submission/awesome-dsh-plugin-entry.yml 里的 url 与文件名（<owner>__dsh-deai.yml）
git add -A && git commit -m "chore: set repository url"
git remote add origin https://github.com/<owner>/dsh-deai.git
git push -u origin main
```

仓库设置里给 repo 加上 topic：`dsh-plugin`、`deepseek-harness`、`de-ai-flavor`、`writing`。

验收点：浏览器打开 `https://github.com/<owner>/dsh-deai` 能看到 README、LICENSE、icon；`package.json` 的 `dsh.bundle.patch` 可访问。

## 2. 发布到 npm（推荐方式，用户装插件走 npm）

```bash
npm login                 # 交互式，需要浏览器/OTP；或设置 NPM_TOKEN（automation 类型）
npm whoami                # 应输出你的 npm 用户名
npm publish --access public
```

验收点：

```bash
npm view dsh-deai version dist.tarball repository.url
dsh plugin --profile web add dsh-deai
```

注意：`dsh-deai` 这个包名可能已被占用；若被占用，把 `package.json` 的 `name` 改成可用名（如 `dsh-deai-flavor`），并同步修改 README、locale、提交条目里的包名与安装命令。

## 3. 提交到社区目录（awesome-dsh-plugin）

- 目录仓库：https://github.com/awesome-dsh-plugin/awesome-dsh-plugin
- 方式：Fork → 在默认分支上新增**一个**文件 `data/plugins/<owner>__dsh-deai.yml` → 提交 PR。
- 不要手改 README（由脚本生成）；一个 PR 最多 3 条；只提交自己的条目。
- 条目内容见 `submission/awesome-dsh-plugin-entry.yml`（把 `<owner>` 换成你的 GitHub 用户名，description 为 en/zh 双语）。
- 合入后，站点与 `dsh-plugin-catalog` 的 `index.json` 会在构建时自动读取；dsh-market 的市场页与 DSH 的「发现」也读取该目录。后续发版只需 npm publish，无需重复提 PR。

PR 标题建议：`Add zcx/dsh-deai (去 AI 味插件：de-ai-flavor skill + 本地扫描器)`。

验收点：CI 检查（dsh.bundle、仓库年龄 ≥1 天、awesome-lint、站点构建）通过并合入；目录页面能搜到 dsh-deai。

## 4. 发布后自检

```bash
dsh plugin --profile web add dsh-deai
# 新开一个会话，问：「帮我把这段话去 AI 味：在当今这个时代，人工智能……」
# 期望：de-ai-flavor 技能触发 → 调用 deai_scan → 改写 → 复扫对照
```

## 发布文案（可直接用作 GitHub Release / 社区帖）

标题：**dsh-deai 0.1.0 — 去 AI 味：先体检，再动笔，不换词**

正文要点：

- 不是同义词替换器：内置 `de-ai-flavor` skill 教模型按「结构 → 句长 → 用词」重写，改完复扫对照；
- `deai_scan` 零模型调用、纯本地：中英双语、八类模板化信号、四种文体档位（general/academic/business/fiction）、句长/段长节奏指标；
- 明确不承诺骗过检测器：分数是模板化信号密度，不是 AI 生成概率；
- 可独立当 CLI 用：`scan` / `fix` / `rewrite`，也可作为库导入；
- 49 个单测，零运行时依赖，MIT。
