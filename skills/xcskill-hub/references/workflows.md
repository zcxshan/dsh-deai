# 组合工作流

一个任务里常常要串好几个技能。下面的组合按场景给出「先加载谁 → 再加载谁 → 产出什么」，每一行的名字都在 `skills.md` 里，且都在 `~/.agents/skills/` 下装好。
任何一条流程都从 `xcskill-hub` 开始：先用它路由，再按顺序加载命中的技能；每一步如果发现另一项能力，回到路由再查一次即可。

## 1. 从一个模糊想法到可开工的计划

1. `grilling`：连环追问，逼出目标、边界、验收标准与取舍。
2. `office-hours` 或 `plan-ceo-review`：检验这事值不值得做、有没有更小的切入点。
3. `plan-eng-review`：对照现有代码找遗漏（已有数据、并行运行、半失败步骤）。
4. `autoplan`：想一次过掉多视角评审并拿到一个可拍板的计划。
5. 可选 `prototype`：不确定的地方先做一个可丢弃的原型验证。

产出：一份边界清楚、可直接开工的计划或结论。

## 2. 大改动从立项到合并

1. `grilling` → `autoplan`（或只跑 `plan-eng-review`）。
2. `codebase-design` / `domain-modeling`：需要决定模块接口、术语与边界时。
3. 实现与自测（按任务自身过程）。
4. `code-review`（规范 + 规格两轴）→ `review`（落地前挑会炸的 bug）。
5. `pr` 写 PR 正文 → `gstack-ship` 提交 PR、按需合并并复查上线。

产出：可审查、可合并的改动与 PR。

## 3. 读懂一个陌生代码库

1. `graphify`：生成持久知识图谱，问架构、文件关系、社群、关键路径。
2. `archify`：把结构或流程画成可交付的图或独立 HTML。
3. `codebase-design`：要动接口或找接缝时，用深模块词汇做设计判断。

产出：一张图、一份结构解读与下一步建议。

## 4. 把一次改动讲给团队

1. `code-review` 或 `review` 先过一遍改动。
2. `archify-pr`：把 diff / 分支 / PR 变成架构、流程、时序或 ERD 图。
3. `pr`：写成 PR 正文。

产出：图 + 文字，评审者不用先读完整 diff 也能懂。

## 5. 做/改一个网页、落地页或产品界面

1. `grilling` 明确目标用户、页面目的与验收标准。
2. 有参考站时 `firecrawl-website-design-clone`：把对方的视觉系统提炼成 DESIGN.md，不照抄品牌。
3. `impeccable`：设计、改版、评审、排版、配色、动效、可访问性与响应式。
4. 做完后 `firecrawl-seo-audit`（页面与技术的 SEO 问题）与 `firecrawl-qa`（链接、表单、移动端、控制台错误）。
5. 需要发布片、演示片时接第 7 条视频流程。

产出：可上线的页面、DESIGN.md、SEO 与 QA 报告。

## 6. 做一个产品或课程的演示/讲解视频

1. `style-sampling`（学一种已验证的风格）或 `reverse-any-video`（照着给定视频复刻）。
2. `media-use`：找或做音乐、音效、图片、图标、配音、转场素材与调色。
3. `hyperframes`：先读渲染契约；`hyperframes-cli` 处理脚手架、预览、渲染、排错；`hyperframes-registry` 找现成方块与转场。
4. 有 Figma 设计时 `figma` 取资产与分镜；有 Remotion 等旧工程时 `remotion-to-hyperframes` 迁移。
5. 要现场讲而不是放视频时 `slideshow`；年度回顾类内容用 `agent-wrapped`。

产出：可渲染、可复刻、逐帧对照校验过的视频或现场演示。

## 7. 论文、文献与深度调研

1. `firecrawl-research-index`：语义检索论文索引（生物医学与生命科学为主，含 arXiv 的 CS、物理、数学）。
2. `firecrawl-research-papers`：找并综合论文、白皮书、PDF 与技术报告。
3. `firecrawl-deep-research`：需要执行摘要、反方观点、开放问题与完整来源的正式报告时。
4. `research`：把结论落成仓库里的 Markdown 研究报告。
5. 可选 `de-ai-flavor`：如果报告要公开给人读，扫描并改写套话与公式化结构。

产出：带引用的综合报告或研究文档。

## 8. 市场、竞品与线索

- 市场与数字：`firecrawl-search` → `firecrawl-market-research`（当前有引用的事实：规模、增长、趋势、财务）。
- 竞品盯盘：`firecrawl-competitive-intel` → 要周期性提醒时 `firecrawl-monitor`。
- 线索：`firecrawl-company-directories`（从一个页面或站点提公司名单）→ `firecrawl-lead-gen`（筛选目标客户）→ `firecrawl-lead-research`（补全人物与公司背景）→ `firecrawl-business-contacts`（公开商务联系方式）。
- 岗位：`firecrawl-job-postings`。
- 仪表盘数字：`firecrawl-dashboard-reporting`。

产出：排序且带来源的清单、对比表或带引用的结论。

## 9. 网页抓取、整站与监控

1. 先定位：`firecrawl-search`（查来源）、`firecrawl-map`（列站点 URL）、`firecrawl-alexandria`（有没有现成工作流/数据源）。
2. 再提取：`firecrawl-scrape`（已知页面）→ 需要翻页/填表/登录时 `firecrawl-interact` → 跨多页时 `firecrawl-crawl` → 要整站离线存档时 `firecrawl-download`。
3. 自动化：`firecrawl-workflows`（成套主题工作流）、`firecrawl-agent`（需自主导航跨页时）。
4. 长期跟踪：`firecrawl-monitor`。
5. 本地文件：`firecrawl-parse`（PDF、DOCX、XLSX、HTML 转 Markdown 或就内容问答）。

产出：页面内容、站点清单、离线存档、变化告警或运行的工作流结果。

## 10. 文档站变知识库

1. `firecrawl-knowledge-ingest`（文档门户、帮助中心、API 参考站，含 JS 渲染、折叠导航、分页）或 `firecrawl-map` + `firecrawl-crawl`。
2. `firecrawl-knowledge-base`：把抓到的内容做成 RAG 分块、微调数据集、文档镜像或主题语料（LLM 友好 Markdown）。
3. 零散本地文件用 `firecrawl-parse`。
4. 遇到库、API、报错、版本问题先用 `firecrawl-developer-index` 查最新文档。

产出：本地 Markdown / JSON 语料或可直接入库的知识库。

## 11. 把 Firecrawl 集成进产品代码

1. `firecrawl-build-onboarding`：拿 `FIRECRAWL_API_KEY`、写 `.env`、选首个 SDK、查文档。
2. `firecrawl-build`：总览“在应用里写需要网页数据的代码”。
3. 按功能选一个子技能：
   - 单页提取：`firecrawl-build-scrape`
   - 从查询开始搜索：`firecrawl-build-search`
   - 需要点击、填表、翻页、登录态：`firecrawl-build-interact`
4. 写完按任务自身流程自测；细节问题用 `firecrawl-developer-index`。

产出：带 Firecrawl 集成的产品代码与接入说明。

## 12. 写一个技能或 agent 文档

1. `writing-for-agents`：先读技能与 AGENTS.md/CLAUDE.md 的写法与校验。
2. `grilling`：先把触发场景、边界和验收问清。
3. 落地到对应文件并跑 repository 里已有的校验与测试。
4. `writing-for-agents` 复审：是否容易被正确触发、是否有无用套话。

产出：通过校验、描述准确的技能或 agent 文档。

## 13. 公开文本去 AI 味

1. `de-ai-flavor` 的扫描（`node <技能目录>/lib/cli.js scan <文件>`）先量化模板化程度与命中证据。
2. 必要时 `research` 核对事实，避免改写时改变含义。
3. 按“结构 → 节奏 → 用词”重写，再跑一次 `scan` 复扫对比。
4. 要写进 PR 时用 `pr` 组织正文。

产出：复扫分数下降、含义未变的稿件。

## 14. 逆向工程与二进制分析

1. `reverse-engineer-anything`：逆向原生、托管、Electron/JavaScript、打包、固件与浏览器目标，按证据区分观察、推导、推断与未知。
2. 需要把调用关系或结构讲清楚时 `archify`。
3. 需要抓该目标的网页端/文档时 `firecrawl-search` 或 `firecrawl-developer-index`。

产出：带证据出处的行为解释、对比或还原结果。

## 说明

- 标「仅手动」的 6 个技能（`handoff`、`setup-matt-pocock-skills`、`teach`、`to-spec`、`to-tickets`、`wait-what`）不会出现在路由结果里；需要其中的能力时请提示用户自己输入 `/技能名`。
- 组合不是固定顺序：路由给出的命中是「先加载什么」的建议，后续步骤按实际输出再路由即可。
- 画面、媒体、第三方站点抓取都可能要凭据或外部服务；缺什么就先向用户说明并征求同意，不要替用户做需要账号或付费的决定。
