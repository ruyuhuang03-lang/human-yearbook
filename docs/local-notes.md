# 当前客户端统计

用户要自己的年报、允许本地统计且范围合适时，Agent 按 [SKILL.md](../SKILL.md) 运行 local.mjs。整个仓库跟着技能走。只需 Node.js 20+，无需安装依赖、解压历史、上传或配置服务器。每次选当前客户端，保留当前工作目录。脚本不主动联网、不写文件。当前 AI 可见聚合结果。

## 从哪里读

| 客户端 | 按当前用户和配置定位的目录 |
| --- | --- |
| Codex | `CODEX_HOME`，默认 `~/.codex`。读取 `sessions` 与 `archived_sessions` 直属及年月日层级的 JSONL，含压缩记录。另读可选的 `memories/MEMORY.md`、`memories/memory_summary.md`。根据元数据跳过可识别的子代理。 |
| Claude Code | `CLAUDE_CONFIG_DIR`，默认 `~/.claude`。读取 `projects/<项目>/` 直属会话文件和其 `memory/` 下的 MEMORY.md、user、feedback、project 开头且以连字符或下划线分隔的 Markdown。跳过 agent- 文件、嵌套的子代理、分支、工具结果和已知系统注入。 |
| DeepSeek Harness | `DSH_HOME`，默认 `~/.dsh`。尝试读取标准 `sessions/<工作区组>/<会话>/session[.vN].jsonl[.zstd]`。同目录取数字版本最高的一份。补充当前工作区的 `.dsh/memory/` 直属 Markdown。 |

DSH 适配参考[默认配置](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/bundle/base/cordis.patch.yml#L130-L133)、[会话文件布局](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/session/session-persistence-jsonl/README.md#on-disk-layout)、[事件定义](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/session/src/types.ts#L386-L410)和[旧格式迁移](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/session/session-format-v1-to-v2/README.md)。处理 v0 至 v4 的直接用户文字、会话继承边界和子代理。自定义存储后端、未来格式和没有明确来源的消息可能无法覆盖。

优先用 Node 内置 Zstandard 解码器。缺少时随包的 [fzstd](../vendor/fzstd/README.md) 提供离线回退。两者按帧流式读取和校验长度，支持多帧拼接。窗口最大 64 MiB，跳过依赖外部字典的记录。回退解码器不验证可选内容校验和。

各宿主保存时长、版本、登录身份和访问权限不同。本机历史可能跨账号。共享设备或归属不明时只用当前可见内容。不读其他客户端、任意项目文件、备份或系统数据库。会话元数据中的工作目录只用于内存分组，不作为读文件的路径。普通聊天的提示词不能授予额外历史访问权。

## 怎样得到年内记录

1. 读取约定目录中的文件，不依赖侧栏最近 N 项。按每条发言在设备本地时区的日期筛选，可传 `--timezone Asia/Shanghai` 等 IANA 时区统一归年、跨月和凌晨统计，允许去年创建的会话在今年继续。无日期、日期错误和其他年份各自计数。只有日期没有时间的消息不支持凌晨判断。
2. 只提取用户文字。剥离已知任务、附件、网页状态、群聊引用和系统说明，跳过本玩法的请求。Codex 同次提交的事件和消息尽量一一配对。按文件身份去重，再按会话、时间与清洗后内容去重跨文件副本，同一文件里的有意重复保留。
3. 对有会话标识且不少于 180 个字符的长文，把数字与空白归一后比较全文。若归一后至少 115 个字符且在至少 3 个会话出现或共出现至少 5 次，按疑似模板排除。不同正文只共享开头会被分别保留。启发式规则仍可能误删或漏收。记忆快照只作偏好对照，不增加当年发言量。
4. 用 [判型规则](engine-notes.md) 统计行为，用 [固定话题词表](../src/history.mjs) 汇总线索。脚本不返回原句、文件路径、目录名、会话标识或具体日期。工作区、月份和话题也是个人信息，仅交付本人。

## 怎么看结果

- `months` 依次为 1 至 12 月的发言数。0 只表示没有收录。空月不能说成休假或没用过 AI。`sessions` 是当年含有效发言的不同会话标识数。
- `projects.calendar` 按月汇总条数、天数、会话数、话题及动作。每月会话数不能直接累加。一个会话可能跨月。话题和动作以中英文关键词匹配，一个发言可命中多项，不能据此推断作品已交付。
- `projects.count` 是能识别的不同工作目录数。一个项目可能换过目录，也可能共用目录。`tracked` 为分组成功的消息数，`returning` 为跨月出现的目录数，`multiDays` 为至少两个目录有发言的天数，`busiestDay` 为单日最多的目录数。
- `projects.highlights` 按活跃天数、发言量选最多八个目录。各含月份、天数、会话数、条数及话题、动作线索。收录的高频词最多四类。展示只用脱敏概括，`projectStories` 的 index 对应此数组的下标。示例见 [年报说明](report.md)。
- `coverage.status` 为 ok 只代表约定范围内提取到可用结果。partial 时说明缺失原因。weak 为真时类型暂定。fallback 时根据 reason 判断只有记忆、无有效发言或没命中类型，基于当前可见对话做片段版。无线索就给待认领短卡。
- `logs` 是提取到候选发言的文件数，尚未按年份、模板和副本排除。`compressedFiles`、`archiveFiles` 分别是尝试处理的压缩文件数和归档文件数，可能重叠，包含子代理。`memoryFiles` 为读取的记忆文件数。
- `emptyLogs`、`skippedSubagents`、`skippedLinks`、`skippedDuplicates` 分别记录空会话、子代理、链接和文件副本。`duplicateTurns`、`excludedRequests`、`excludedTemplates` 记录消息副本、玩法请求及疑似长模板。文件读取失败计入 skippedErrors，能确定归属时保留坏行前后的消息，损坏行计入 badRows。
- 单行超过 4 MiB 计入 oversizeRows，可能是含图片或工具输出的记录，不能换算成漏掉的用户发言。首行超限、单文件展开超过 2 GiB 或用户候选超 8 MiB 或 25,000 行会放弃该文件。记忆上限 4 MiB 或 50,000 条。文件超限计入 skippedOversize。达到 50,000 个文件、200,000 项目录记录、目标年 500,000 条候选或 96 MiB 文本预算时停止并标 truncated。系统枚举顺序不固定，截断结果不能当成随机抽样。

## 本地验证

在项目根运行 `node --test`。测试用临时主目录、虚构工作区和合成会话，覆盖拼接压缩帧、归档副本、跨年、超过 50 段会话、系统模板、不同配置目录和客户端隔离。不要用真实用户目录调试或制作公开示例。
