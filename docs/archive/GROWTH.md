# 增长手册（GROWTH）：没有 npm，也能被收录、被安装、被下载

> 写于 2026-12-28。目标：让 `dsh-deai` 在 DSH 社区和通用 Skill 社区被找到、被安装，并让下载/安装数据可见。
> 核心判断：**npm 只影响“npm 下载量”这一个数字**。DSH 市场的 `githubReleaseDownloads`、skills.sh 的安装量排行、ClawHub 的安装/下载数，都不依赖 npm。

## 1. 先看清：下载量到底从哪来

### 热度快照（2026-12-28，来源：各站首页与 LinklyAI/best-skills 每日榜单）

| 社区 | 最新可查数据 | 分发方式 | 结论 |
|---|---|---|---|
| **skills.sh**（全球） | 榜首 find-skills **4,930,457** 次安装；agent-browser 2,273,176；hyperframes-cli 2,065,444；`skills` CLI npm 周下载约 960 万（2026-06 快照） | `npx skills add <owner>/<repo>`，事实标准 | **主渠道**，已上线（当前 1 skill / 0 installs） |
| **awesome-dsh-plugin**（DSH 社区） | 仓库 **27,223 stars / 12,908 forks / 1,326 open issues**（GitHub API） | 合入条目 → dsh-market / Discover / awesome-dsh-plugin.com | **主渠道**，PR #27600 等仓库满 1 天自动放行 |
| **腾讯 SkillHub**（国内） | 榜首 tencent-docs **3,371,254** 安装；self-improving-agent 2,052,202 | 网页/Agent/CLI 发布；**个人需实名认证（腾讯云人脸核身）+ 三线安全审核** | 国内流量最大，但需作者本人实名；可选 |
| **LobeHub Skills** | 首页 **335,124 Skills**（2026-12-28） | 自动索引 GitHub | 被动收录，无需操作 |
| **SkillsMP** | 约 401 万 SKILL.md 文件索引（2026-11） | 自动索引；需仓库 ≥2 stars | 被动收录，无需操作 |
| ClawHub（OpenClaw 生态） | 榜首 self-improving-agent **501,467** 安装（2026-12-28）；13,000+ 已发布（2026-03） | `clawhub skill publish`（需设备码登录） | 仍活跃但属 OpenClaw 生态，**按用户决定不发布** |

**渠道优先级**：skills.sh（已上线）→ awesome-dsh-plugin（已提 PR）→ 腾讯 SkillHub（已提交，slug `qu-ai-wei`，安全审核中）→ 内容平台导流 → 被动索引站。ClawHub 放弃。

| 渠道 | 用户怎么装 | 数据怎么算 | 我们要做什么 |
|---|---|---|---|
| **awesome-dsh-plugin → dsh-market / Discover / awesome-dsh-plugin.com** | 商店里点安装（默认装 GitHub Release 的 tarball），或复制 `dsh plugin add <tarball>` | 条目无 npm 包也能收录；有 `tarball:` 时商店展示安装按钮；统计 `githubReleaseDownloads`（Release 资产累计下载） | 发 Release（带 `dsh-deai.tgz`）→ 提交条目 PR → 合入后自动同步 |
| **GitHub 直接下载** | `dsh plugin --profile web add https://github.com/zcxshan/dsh-deai/releases/latest/download/dsh-deai.tgz` 或 `npx skills add zcxshan/dsh-deai` | GitHub Release 资产下载数、clone 数（Traffic 页，需登录看） | 每个版本都发 Release；README 第一屏放安装命令 |
| **skills.sh** | `npx skills add zcxshan/dsh-deai` | 首次安装即触发收录；之后按安装量排行 | 仓库含 `skills/de-ai-flavor/SKILL.md`（已有）+ topics + 播种一次安装 |
| **ClawHub** | `clawhub install de-ai-flavor` 或网页 | 平台显示安装/下载数 | `clawhub skill publish skills/de-ai-flavor`（需一次设备码登录） |
| **自动索引站**（SkillsMP、claude-plugins.dev、LobeHub 等） | 跳回 GitHub 安装 | 不直接贡献下载，但贡献曝光和反链 | topics + description + README 可读；SkillsMP 需 ≥2 stars |
| **免登录目录**（skillstore.io、skillsmd.dev、skillbay.sh） | 跳转 GitHub | 同上 | 一条 POST 提交，10 秒完成 |
| **内容平台**（小红书 / 知乎 / V2EX / 即刻 / 掘金 / B 站 / X） | 看文案 → 去 GitHub | 转化的源头；搜索「去AI味」「AI味太重怎么改」的人在这里 | 按下方文案模板发 3–5 条，带 before/after 对比图 |

**先修漏斗再引流**：别人点进来 10 秒内要看到「这是什么、装完什么效果、怎么装」。所以顺序永远是：Release 可下载 → README 第一屏有安装命令和效果示例 → 再谈推广。

## 2. 已就绪 / 待办清单

- [x] 仓库公开：https://github.com/zcxshan/dsh-deai （MIT，README 中英双语，icon，49→53 个单测）
- [x] topics：`ai` `dsh` `dsh-plugin` `dsh-skill` `writing` `agent-skills` `claude-skills` `skill-md` `ai-writing` `humanize-text` `deepseek-harness` `prompt-engineering`
- [x] skill 目录自包含：`skills/de-ai-flavor/` 自带 `lib/cli.js`，脱离 DSH 也能扫描
- [x] 提交条目草稿：`submission/awesome-dsh-plugin-entry.yml`（category 已修正为合法值 `skill`，带 `icon` 与 `tarball`）
- [x] 发布工作流：`.github/workflows/release.yml`（推 `v*` tag 自动跑测试、打包、建 Release、传 `dsh-deai-0.1.0.tgz` + `dsh-deai.tgz`）
- [x] 推 tag `v0.1.0` → Release 资产 `dsh-deai.tgz`、`dsh-deai-0.1.0.tgz` 可下载（HTTP 200，~72 KB）
- [x] 提交 awesome-dsh-plugin PR：[#27600](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/27600)。PR check 通过；Submission gate 结论 `failure` 但摘要写明**只有仓库年龄一项**（0.0 days old，约 23 小时后自动重跑放行，无需重提/推送）
- [x] 播种 skills.sh：`npx skills add zcxshan/dsh-deai -y --agent claude-code` 成功（1 skill `de-ai-flavor`），目录页已上线 https://www.skills.sh/zcxshan/dsh-deai
- [x] ~~ClawHub 发布~~：按用户决定放弃（平台仍活跃但偏 OpenClaw 生态）；设备登录任务已终止
- [x] 免登录目录：skillstore.io 已提交（`success:true`，status pending，submission_id `fdb27a5b-34c0-4b15-9e61-57df5a901738`，约 5–10 分钟出结果）；skillsmd.dev 连接失败（HTTP 000，跳过）；skillbay.sh 需邮箱未提交
- [ ] 内容平台首发 3 条（小红书 + 知乎 + V2EX 或 即刻）

## 3. 各渠道操作

### 3.1 DSH 社区（awesome-dsh-plugin）
1. Fork https://github.com/awesome-dsh-plugin/awesome-dsh-plugin
2. 在默认分支新增**一个**文件 `data/plugins/zcxshan__dsh-deai.yml`，内容 = 本仓库 `submission/awesome-dsh-plugin-entry.yml`（去掉注释行）。
3. 提 PR，标题 `Add zcxshan/dsh-deai (de-ai-flavor skill + zero-LLM scanner)`，正文说明：无 npm 包，tarball 指向 Release 的 `dsh-deai.tgz`。
4. CI 检查项：文件名 slug、GitHub url、合法 category（`skill`）、`dsh.bundle.patch`、`dsh-plugin` topic、仓库满 1 天、真实代码、描述准确。**不要求 npm**。
5. 合入后自动进入 awesome-dsh-plugin.com、dsh-market、Discover 索引；发新版时推新 tag 重新打包上传，再提一个小 PR 把条目里的 `tarball` 改成新 tag 的版本化附件（目录从钉住的 tag 读取版本号；`latest/download/` 链接无法探测版本）。README 里的安装命令用版本无关的 `latest/download/dsh-deai.tgz`，永远指向最新版。

### 3.2 skills.sh（通用 skill 社区）
- 收录条件：公开仓库 + `skills/<name>/SKILL.md`（已有）+ topics `agent-skills` / `claude-skills` / `skill-md`。
- 无提交表单；**第一次有人运行安装命令后**仓库获得目录页并进入安装量排行：
  ```bash
  npx skills add zcxshan/dsh-deai
  ```
  自己跑一次属于正常首发（作者自用），不算刷量；之后靠内容平台导流。

### 3.3 ClawHub
```bash
npx -y clawhub login --device          # 打开打印出的 URL，用浏览器完成授权
npx -y clawhub skill publish skills/de-ai-flavor --slug de-ai-flavor --version 0.1.0 \
  --source-repo https://github.com/zcxshan/dsh-deai --source-commit <main 的 commit>
```
- ClawHub Skill 默认 MIT-0，不支持单 Skill 付费；新 Skill 从 1.0.0 起步也可以，用 `--version` 指定。
- 发布后会有安全扫描（pending 状态属正常），过审后可见。

### 3.4 免登录目录（一条 POST）
```powershell
# skillstore.io
Invoke-RestMethod -Method Post -Uri 'https://skillstore.io/api/submit' -ContentType 'application/json' `
  -Body '{"github_url":"https://github.com/zcxshan/dsh-deai","notify_via_github":false,"notes":"DSH plugin + portable Agent Skill; MIT; zero-dependency scanner"}'

# skillsmd.dev（只吃 owner/repo）
Invoke-RestMethod -Method Post -Uri 'https://skillsmd.dev/api/submit' -ContentType 'application/json' `
  -Body '{"repo":"zcxshan/dsh-deai"}'
```
- 第三方接口与状态随时会变；失败就跳过，不要卡在这里。skillbay.sh 要求联系人邮箱，用作者本人邮箱。

### 3.5 GitHub 自身
- 发 Release（tag `v0.1.0`）→ 资产下载量就是公开可查的安装热度。
- 仓库 About：description 一句话 + topics：`dsh-plugin` `dsh-skill` `agent-skills` `claude-skills` `skill-md` `de-ai-flavor` `humanize-ai-text` `ai-writing` `chinese-writing` `deepseek-harness`。
- 置顶 Issue / Discussions 收反馈；模板：贴一段「改前 / 改后」，收集误报。

## 4. 内容种草：搜索「去AI味」的人在哪里

### 4.1 定位（先让人记住一句话）
> **不是换同义词，是先把 AI 腔查出来，再按「结构 → 句长 → 用词」重写。零模型调用，文本不上传。**

三个可验证的卖点：① 本地扫描器给出分数与命中证据；② 改写前后复扫对比；③ 明确不承诺骗过 AIGC 检测器（反而更可信）。

### 4.2 内容形态（按转化率排）
1. **改前 / 改后对比图**（小红书、即刻、X 最好用）：同一段文字，左边扫描分数 72 高，右边 18 低，标出改了哪三处结构。图里放二维码/仓库名。
2. **「AI 味自测」互动帖**：贴一段典型 AI 腔，让大家猜哪些句子会被扣分，再公布扫描器结果。
3. **踩坑 / 观点帖**：「为什么你越去 AI 味越像 AI」——因为只换词没动结构；顺势引出工具。
4. **教程帖**：在 DSH / Claude Code / Codex 里怎么装、怎么用（GIF 录屏 10 秒）。
5. **英文帖**：Show HN / r/ClaudeAI / r/LocalLLaMA / X：强调 local-only、zero-LLM、no detector-gaming claims。

### 4.3 文案模板

**小红书**
> 标题：AI 写的稿子一眼假？我做了个「去 AI 味」体检表
> 正文：AI 味重不是词太高级，是结构太整齐：开头必谈时代、段尾必升华、不是…而是…排比。我做了个免费开源小工具，先把模板化信号查出来打分，再教模型按「结构→句长→用词」重写，改完再复扫。本地跑，不联网不上传。DSH 插件 / Claude Code 技能都能装，安装命令放评论区。不承诺过检测，只让文字更像人写的。 #去AI味 #AI写作 #提示词 #开源

**知乎（回答「AI 写的文章怎么去 AI 味」）**
> 先别换同义词。AI 味是一组可观察的习惯：公式化开头结尾、段尾升华、对举排比、句长均匀、抽象名词堆砌。改的顺序应该是结构 → 句长 → 用词，改完再扫一遍确认没引入新套话。我按这个流程做了个开源工具 dsh-deai（扫描器纯本地、零模型调用），仓库链接放这里，欢迎拿自己的稿子测，误报直接提 issue。

**V2EX / 即刻**
> 做了个去 AI 味的小工具：不是一键换词，而是先体检（零模型调用的本地扫描器，中英双语，八类模板化信号）→ 再按 skill 重写 → 复扫对比分数。DSH 插件，也能作为独立 skill 装进 Claude Code / Codex。MIT，仓库：github.com/zcxshan/dsh-deai 。求试用反馈，尤其想收集误报案例。

**X / Reddit（英文）**
> I built dsh-deai: a "de-AI-flavor" skill + a zero-LLM bilingual scanner. It scores templated writing signals (formulaic openings, paragraph-final elevation, rule-of-three parallelism, uniform rhythm, stock phrases), then the skill rewrites structure → rhythm → wording and rescans. Local-only, no uploads, no detector-gaming claims. Works as a DSH plugin or a portable Agent Skill: `npx skills add zcxshan/dsh-deai`. Feedback welcome.

### 4.4 节奏（冷启动 14 天）
- Day 0：发 Release、提交 awesome-dsh-plugin PR、播种 skills.sh、提交免登录目录。
- Day 1–3：小红书 + 即刻 + V2EX 各 1 条（不同角度：自测互动 / 对比图 / 观点）。
- Day 4–7：知乎回答 2–3 个相关问题；B 站/抖音 30 秒录屏（可选）。
- Week 2：根据 issue/评论做一次小版本（误报修复、英文例句扩充），发 v0.1.1 Release，再用「更新日志」二次曝光。
- 每周记录：GitHub stars、Release 资产下载、skills.sh 排名、ClawHub 安装数、各目录收录状态。**只看趋势，不和别人比绝对值。**

## 5. 红线
- 不刷量、不买下载；播种一次自己的安装即可。
- 不写「100% 过 AIGC 检测」「0% AI 率」——工具本身就不承诺，文案也别承诺。
- 不把别人的文章当 before/after 案例，除非获得授权；用自己的文字或公开经典段落做演示。
- 不伪造用户评价或数据。
