# 仓库规划：一仓多产物（多个 Skill + 多个 DSH 插件）

> 写于 2026-12-28。回答两个问题：**要不要为每个 skill 建一个新仓库？** 不要。**怎么组织？** 一个总仓库 = 目录 + 共享内核 + 各产物的独立安装入口。

## 0. 结论

- **不新建第二个仓库**，把 `zcxshan/dsh-deai` 直接演进成总仓库（一仓多 skill、一仓多插件）。
- 理由：仓库年龄（awesome-dsh-plugin 要求 ≥ 1 天）、skills.sh 已收录、skillstore 审核中、腾讯 SkillHub 已提交审核、PR #27600 —— 这些进度都绑在这个仓库上；新建仓库等于全部清零重来。
- 仓库名保留 `zcxshan/dsh-deai`。等收录稳定后再考虑改名（如 `zcxshan/skills`）：GitHub 会对旧地址做 301 重定向，但已收录条目里的 `repository` / `tarball` URL 要同步更新，所以不急。

## 1. 目标结构（两阶段）

### 阶段 A（现在 → 第二个 DSH 插件出现之前）：保持根包仍是插件

现在根目录本身就是 `dsh-deai` 插件（`package.json` 的 `name`、`dsh.bundle.patch`、`index.js` 都在根上），并且 README 里的源码安装方式 `dsh plugin add github:zcxshan/dsh-deai` 依赖这一点。所以**先只加 `skills/`，不动根包**：

```text
zcxshan/dsh-deai/
├─ README.md / README.en.md       # 总目录：所有 skill / 插件一览 + 安装命令（第一屏）
├─ package.json                   # 仍为 dsh-deai 插件包；新增 files 需覆盖 skills/ 与新增的 skill
├─ skills/                        # 通用 Agent Skills：一个 skill 一个目录，skills.sh / SkillHub 自动发现
│  ├─ de-ai-flavor/               # 已有：SKILL.md + references/ + lib/（自包含扫描器）
│  └─ <new-skill>/                # 以后每个 skill：SKILL.md + references/ + scripts/（需要时）
├─ lib/ references/ ...           # 插件本体与 de-ai-flavor 的实现
├─ docs/                          # PUBLISHING / GROWTH / REPO-PLAN / DESIGN / PLAN
├─ submission/                    # 各社区提交条目
└─ .github/workflows/             # ci.yml + release.yml（tag v* 打包上传 Release）
```

新增一个 skill 只做三件事：建 `skills/<name>/SKILL.md`（frontmatter `name` = 目录名）、把说明和参考放进同目录、在 README 的「全部产物」表里加一行。skills.sh 用 `npx skills add zcxshan/dsh-deai` 一次装全部，也能 `--skill <name>` 单装。

### 阶段 B（出现第二个 DSH 插件，或 skill 多到需要独立版本时）

把根包下沉到 `plugins/`，根变成私有 workspace：

```text
zcxshan/dsh-deai/
├─ package.json                   # private: true, workspaces: ["plugins/*", "packages/*"]
├─ packages/
│  └─ deai-core/                  # 共享内核唯一真源：lexicons / scan / rewrite / render
├─ skills/
│  ├─ de-ai-flavor/               # 通用 skill（自包含，含 lib/ 副本）
│  └─ <new-skill>/
├─ plugins/
│  └─ dsh-deai/                   # name: dsh-deai, dsh.bundle.patch, files: [...]
│     ├─ package.json  index.js  cli.js  cordis.patch.yml  locale/  assets/
│     ├─ lib/                     # 由 scripts/sync 从 packages/deai-core 生成
│     └─ skills/de-ai-flavor/     # 发布时由 scripts/sync 复制，不手改、不入库重复副本
├─ scripts/
│  ├─ sync-skills.mjs             # packages/deai-core → skills/*/lib 与 plugins/*/skills；校验版本一致
│  ├─ pack-plugin.mjs             # 打 dsh-deai-<ver>.tgz + dsh-deai.tgz（含 skills）
│  └─ verify.mjs                  # frontmatter（name == 目录名）、链接、版本同步校验
├─ docs/  submission/  .github/workflows/
```

迁移时注意：`dsh plugin add github:zcxshan/dsh-deai` 源码安装会失效（根不再是插件），README 的安装方式统一改成 **Release 资产 tarball**（`.../releases/latest/download/dsh-deai.tgz`）；`submission/` 里的 `tarball` 字段指向同一个 Release URL，不受影响。旧 tag 的 Release 保持不动。

## 2. 五条组织原则

1. **一个 skill 一个目录，自包含。** `skills/<name>/` 离开本仓库、离开 DSH 也能用：`SKILL.md` 只写流程与判断，脚本和参考放同目录。SkillHub / skills.sh 上传的就是这个目录的 zip。
2. **一个插件一个包，独立版本。** 插件放 `plugins/<pkg>/`，各自有 `package.json`（`name`、`version`、`dsh.bundle.patch`）；发版打 tag `v<ver>`，Release 同时传带版本号与不带版本号的两份 tarball。
3. **共享代码只写一份。** 扫描器、词典、渲染逻辑放 `packages/deai-core`（阶段 B）或根 `lib/`（阶段 A），由 `scripts/sync` 复制到各 skill 的 `lib/`；CI 跑 `verify` 防止漂移。
4. **目录与安装入口分离。** README 第一屏是「全部产物一览表」（名称 / 一句话 / 安装命令 / 社区链接），每个产物自己的细节放 `docs/` 或各自目录。SkillHub 上的展示名用中文 + slug，如 `qu-ai-wei`。
5. **每个产物都要有可验证的发布物。** 测试通过 → 打 zip / tgz → 在干净目录试装一次 → 再提交社区。

## 3. 新增产物的检查清单

新增 skill：

- [ ] `skills/<name>/SKILL.md`，frontmatter 有 `name`（= 目录名）、`description`（写清「什么时候用」，中英各一句更佳）
- [ ] 有脚本就把依赖一起放进目录（不依赖 DSH 宿主）
- [ ] 本地试跑：`node skills/<name>/...` 至少一遍
- [ ] README「全部产物」表加一行 + 顶部简介提到它
- [ ] 需要上架：`npx skills add zcxshan/dsh-deai` 验证能发现；SkillHub 用该目录 zip 上传
- [ ] 提交 PR / 发版

新增 DSH 插件：

- [ ] `plugins/<pkg>/package.json` 含 `dsh.bundle.patch`、`engines.dsh`、`files`
- [ ] 通过 `dsh plugin --profile web add <tgz>` 干净安装验证
- [ ] Release 工作流自动打包；`submission/` 新增条目
- [ ] README 一览表加一行

## 4. 现状与下一步

- 已完成：`skills/de-ai-flavor/` 自包含（含 `lib/` 与 ESM 标记）；Release `v0.1.0` 资产可下载；skills.sh 已收录（1 skill）；awesome-dsh-plugin PR #27600 已提（等仓库满 1 天自动放行）；skillstore 审核中；腾讯 SkillHub 已提交（slug `qu-ai-wei`，安全审核中）。
- 已完成（仓库整理）：README（中/英）顶部新增「产物目录」表（skill / 插件 / CLI 与库，含安装命令与状态）；新增 `skills/README.md` 与 `scripts/new-skill.mjs` 脚手架；`CONTRIBUTING.md` 新增「Repo layout & adding artifacts」清单；新增 Issue 模板（bug / 误判样本）与 PR 模板；CHANGELOG 增 `Unreleased` 段。
- 下一步（按收益）：① 第二个 skill 进来时直接按阶段 A 放 `skills/`；② 第二个 DSH 插件出现时做阶段 B 迁移并更新 README 安装命令；③ 把本文件里的清单贴进 CONTRIBUTING 或 `.github/` 模板。
