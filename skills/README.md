# skills/ —— 本仓库发布的所有 Agent Skills

每个子目录是一个独立、自包含的 skill：`SKILL.md`（frontmatter 里的 `name` 必须等于目录名）+ 可选的 `references/`、`scripts/`、`lib/`。`npx skills add zcxshan/dsh-deai` 会一次安装这里的全部 skill，`--list` 可以先看清单，`--skill <name>` 只装其中一个。

| skill | 用途 | 单独安装 | 说明 |
|---|---|---|---|
| [de-ai-flavor](./de-ai-flavor/SKILL.md) | 去 AI 味：先体检 → 按「结构 → 句长 → 用词」改写 → 复扫对照 | `npx skills add zcxshan/dsh-deai --skill de-ai-flavor` | `lib/` 由 `scripts/sync-skill-lib.mjs` 从仓库根 `lib/` 同步，不手改；`references/rewrite-patterns.md` 是中英改写范式 |
| [dsh-skill-hub](./dsh-skill-hub/SKILL.md) | DeepSeek Harness 技能与插件总入口与自动路由器：60 条路由规则、任务匹配脚本、逐个说明、组合工作流、清理与还原 | `npx skills add zcxshan/myall-skills --skill dsh-skill-hub` | `references/routing.json` 自动路由表、`scripts/route.mjs` 零依赖路由脚本；`references/` 下另有 plugins.md、skills.md、workflows.md、cleanup-report.md |

## 新增一个 skill

```bash
node scripts/new-skill.mjs <name> --zh "中文名" --en "English name"
```

然后：

1. 把 `skills/<name>/SKILL.md` 里的占位符换成真实内容：`description` 写清「什么时候用」；
2. 脚本、参考文档都放进 `skills/<name>/` 内，**不要引用 `../../lib`**（`npx skills add` 只拷贝 skill 目录本身）；
3. 在根 `README.md`、`README.en.md` 的「产物目录」和本文件的一览表里加一行；
4. 跑 `npm test`，需要上架时把 `skills/<name>/` 整个目录打成 zip 上传到 SkillHub。

更完整的仓库约定（多 skill、多 DSH 插件的布局）见 [docs/REPO-PLAN.md](../docs/REPO-PLAN.md)，贡献清单见 [CONTRIBUTING.md](../CONTRIBUTING.md)。
