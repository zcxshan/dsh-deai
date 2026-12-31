# 清理报告：技能与插件去重（2026-12-31）

## 一句话

删掉 38 个个人技能目录（37 个 Firecrawl 系 + `gstack-careful`）与 3 个插件（`dsh-remotion`、`dsh-cuigengji-plugin`、`dsh-novel-forge`），其余全部保留。所有被删项都有备份，可一键还原。

## 盘点口径

- 个人技能：`C:\Users\dell\.agents\skills\`（清理前 76 个目录，清理后 38 个）。
- 本地技能：`C:\Users\dell\.dsh\skills\`（1 个，`impeccable`）。
- 插件：`C:\Users\dell\.dsh\profiles\desktop\node_modules\` 中的 27 个插件（清理前），由 DSH profile `package.json` 管理；`~/.dsh/plugins/dsh-ppt` 只是该插件的数据目录（`projects.jsonl`），不是重复安装。
- 插件自带技能不在 `.agents/skills` 里（superpowers 15、ppt-master 3 等），未动。
- 使用证据（`~\dsh-record` 会话 zstd 日志尽力统计）：被删技能在全部会话中加载次数为 0；`gstack-review`/`plan-*` 等 gstack 技能同样从未加载，但体量小、与 `code-review` 并存有场景差异，故保留。PPT 类插件（dsh-ppt、ppt-master）与 `office`、`dsh-doc` 都有真实调用，全部保留。证据只是辅助，不单独作为唯一理由。

## 删除清单与理由

### A. Firecrawl 技能 37 个

`firecrawl`、`firecrawl-agent`、`firecrawl-alexandria`、`firecrawl-build`、`firecrawl-build-interact`、`firecrawl-build-onboarding`、`firecrawl-build-scrape`、`firecrawl-build-search`、`firecrawl-business-contacts`、`firecrawl-company-directories`、`firecrawl-competitive-intel`、`firecrawl-crawl`、`firecrawl-dashboard-reporting`、`firecrawl-deep-research`、`firecrawl-demo-walkthrough`、`firecrawl-developer-index`、`firecrawl-download`、`firecrawl-fantasy-sports`、`firecrawl-interact`、`firecrawl-job-postings`、`firecrawl-knowledge-base`、`firecrawl-knowledge-ingest`、`firecrawl-lead-gen`、`firecrawl-lead-research`、`firecrawl-map`、`firecrawl-market-research`、`firecrawl-monitor`、`firecrawl-parse`、`firecrawl-qa`、`firecrawl-research-index`、`firecrawl-research-papers`、`firecrawl-scrape`、`firecrawl-search`、`firecrawl-seo-audit`、`firecrawl-shop`、`firecrawl-website-design-clone`、`firecrawl-workflows`

**理由**：这批技能都围绕 Firecrawl 工具链（`firecrawl` CLI/`FIRECRAWL_API_KEY`）。本机既没有 `firecrawl` 命令也没有该 API key，37 个技能全部不可用且成组冗余；DSH 自带的 `web_search`/`web_fetch` 足以覆盖日常网搜与抓取，AI4Scholar 工具覆盖学术检索。**替代**：日常 → `web_search`/`web_fetch`；学术 → `search_papers`/`search_semantic`/`search_pubmed`/`search_google_scholar`/`search_arxiv`/`search_chinese`。

### B. `gstack-careful` 1 个

**理由**：作用是执行危险命令前的谨慎提示/拦截；本机已有常驻 CLI hook 插件 `cc-safety-net@2.12.7`（安装位置在 node_modules）强制拦截破坏性命令与读取密钥文件。技能层重复且弱于 hook。**替代**：`cc-safety-net`（自动生效，无需调用）。

### C. 插件 `dsh-remotion@0.15.0`

**理由**：React/Remotion 视频制作（13 个技能），全部会话中从未加载/调用；本机已卸载后改用 `hyperframes` 视频族（HyperFrames 将 HTML 渲染成视频，覆盖同类需求且是当前更常用的入口）。**替代**：`hyperframes`/`hyperframes-cli`/`hyperframes-registry`/`media-use`/`reverse-any-video`/`remotion-to-hyperframes`（后者还能把 Remotion 代码迁过来）。**注意**：若之后要直接做 Remotion 项目，可重装 `dsh-remotion@0.15.0`。

### D. 插件 `dsh-cuigengji-plugin@0.8.2`（催更姬）与 `dsh-novel-forge@1.15.19`（写小说）

**理由**：两者都是小说/网文写作相关，均已在 profile 里 `enabled=false`（未加载、无实际使用），功能定位重叠：一个帮作者催更/续写/梳理大纲，一个是长篇创作工作台。保留其中任意一个都可能引入未经验证的配置；在清理时选择全部移除并在需要时按包名恢复。**替代**：通用长文写作不需要插件；真要写小说可重装其一。**恢复**：见下文从备份目录复制回 node_modules 并恢复 profile 依赖条目（或直接 `plugin_manager install_bundle` 用原 spec）。

## 保留的「疑似重复」及分工

| 能力 | 保留项 | 为什么不删 |
|---|---|---|
| 去 AI 味 | `dsh-deai` 插件 + `de-ai-flavor` skill | 本仓库产物；扫描器与技能均有使用 |
| 视频 | `hyperframes` 族 + `dsh-video-storyboard` + `dsh-ffmpeg` | 分别负责「生成视频」「看懂视频」「剪辑转码」，互补 |
| 演示文稿 | `dsh-ppt@1.3.6` 与 `ppt-master`（`dsh-ppt-master-wrapper@8.3.0`） | 两者都真实使用过；路线不同：dsh-ppt = Markdown/Office→可编辑 PPTX+网页放映、24主题、逐页编辑、旧PPTX翻新；ppt-master = 母版/模板/Brand 工作区、原生模板填写、旁白/自运行视频。文档中明确选型 |
| Office | `office` 内置技能 vs dsh-ppt | office 是通用 Word/Excel/PPT 文件工具（document_*），dsh-ppt 是演示文稿专用流水线 |
| 论文 | `dsh-ai4scholar@0.8.12` 与 `dsh-paper-workbench@2.2.1` | 一个联网检索（AI4Scholar API，计费积分），一个本地论文库/精读/翻译/笔记/Obsidian（ONNX 类依赖自带，离线可用）；场景不同 |
| 上下文 | `billion-context` 与 `dsh-context` | 前者压缩/恢复/检索，后者用量看板 |
| 代码理解 | `graphify`、`archlens`、`archify` | 知识图谱 / 本地依赖计算 / 图解与视频表达，输入输出不同 |
| 审查 | `code-review`（Matt Pocock 两轴并行）与 `review`（gstack diff 审查） | 审查口径与流程不同；`review` 仍在 gstack 系里被 `gstack-ship` 等引用 |
| 规划 | `autoplan`、`plan-ceo-review`、`plan-eng-review`、`grilling`、`office-hours`、`brainstorming`、`writing-plans` | 分别对应不同角色/阶段；多为按需手动触发，互不替代 |
| 分支收尾 | `finishing-a-development-branch` 与 `gstack-ship` | 本地收尾 vs 推送开 PR/上线 |
| 记忆 | `dsh-memory`（cg/stg）与 `billion-context` | 长期语义记忆 vs 会话上下文压缩 |
| 画布 | `@ninkch/dsh-infinite-canvas@0.22.0`（disabled） | 虽禁用但形态独特（节点式媒体创作画布），用户可能日后启用；未删，只记录状态 |
| 专家 | `@michengai/dsh-agency-agents` | 331 位专家，按需启用，不占常驻成本 |

## 备份位置与大小

`E:\WorkPlace\DSHWork\_backup\skills-plugins-prune-20261231\`

- `skills-removed.zip` —— 38 个被删技能目录（顶层 38 个目录；102,281 字节）
- `plugins\dsh-remotion\`、`plugins\dsh-cuigengji-plugin\`、`plugins\dsh-novel-forge\` —— 完整目录备份
- `agents-skills-inventory.tsv` —— 清理前 76 个 `.agents/skills` 目录的清单（目录名、frontmatter name、description、是否手动）
- 之后新增本报告副本。

## 验证（清理后）

- `C:\Users\dell\.agents\skills\` 下目录数：清理后 **38**（32 个模型可见 + 6 个仅手动）；随后新增 `dsh-skill-hub`（本技能，从本仓库 `skills/dsh-skill-hub/` 复制安装），现为 **39**（33 个模型可见 + 6 个仅手动）。
- 三个插件目录已不在 `C:\Users\dell\.dsh\profiles\desktop\node_modules\`（`dsh-remotion`、`dsh-cuigengji-plugin`、`dsh-novel-forge` 经检查已消失）。
- 插件总数：**24**（23 启用 + infinite-canvas 禁用）。
- 技能目录（模型可见）刷新后无 firecrawl/gstack-careful；其余条目与清理前一致。

## 如何还原

**技能**（PowerShell，解压回 `C:\Users\dell\.agents\skills`）：

```powershell
Add-Type -AssemblyName System.IO.Compression.FileSystem
[IO.Compression.ZipFile]::ExtractToDirectory(
  'E:\WorkPlace\DSHWork\_backup\skills-plugins-prune-20261231\skills-removed.zip',
  'C:\Users\dell\.agents\skills')
```

**单个插件**（先确认版本与启用状态；复制后需重启 DSH，或按原安装方式重装）：

```powershell
# 例：恢复 dsh-remotion@0.15.0 目录
Copy-Item -Recurse 'E:\WorkPlace\DSHWork\_backup\skills-plugins-prune-20261231\plugins\dsh-remotion' `
  'C:\Users\dell\.dsh\profiles\desktop\node_modules\dsh-remotion'
```

如果 DSH 的 profile `package.json` 依赖，还需把对应条目加回（`dsh-remotion@0.15.0`、`dsh-cuigengji-plugin@0.8.2`、`dsh-novel-forge@1.15.19`），或直接通过插件管理器/`npm install` 重装。`plugin_manager` 的 `install_bundle` 可用包名重新安装（需已能访问源）。

**注意**：若只是偶尔想用某个删除项，优先重装原包（比如 `firecrawl` 需要先装 CLI 并配置 key，否则即使还原 skill 也不工作）。还原后记得更新本报告与 `dsh-skill-hub` 文档。

## 未做/边界

- 没有删除任何插件自带技能（superpowers、ppt-master、archlens、blender-modeling 等），它们随插件生命周期管理。
- 没有修改 `@ninkch/dsh-infinite-canvas` 的 disabled 状态（保持原样）。
- 没有清理 `dsh-ppt` 数据（`~/.dsh/plugins/dsh-ppt`），那是用户项目历史。
- 用词与说明以 2026-12-31 的插件版本为准；升级后请核对版本号和新增技能。
