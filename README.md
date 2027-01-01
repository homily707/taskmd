# taskmd

在 DSH 的 Home 中管理 Markdown 任务。每个任务可以指定一个主会话。点击任务可直达当前 Profile 的有效主会话，点任务代号随时查看或编辑正文。没有主会话、主会话不可达或属于另一个 Profile 时，点击任务只打开资料。

## 安装与更新

在 DSH 插件管理器中按 npm 包名 `@homily/taskmd` 安装，更新也在插件管理器里检查版本。也支持 `github:homily707/taskmd` 直装，但不会自动切换成 Registry 更新。需要 DSH `>=0.3.0-0 <0.4.0`、Node.js 22+。会话接口已在 `0.3.0-rc.2` 上验证。

## 使用

1. 启用 taskmd，在任务面板选一个 DSH Workspace 作为 Home，任务目录默认 `./tasks`。
2. 用插件 UI 或 `taskmd` Agent 工具创建任务；任务就是一个文件夹。
3. 任务正文是文件夹里的 `README.md`，可用编辑器或文件工具直接改；UI 会监听变化、保留草稿，冲突时显示磁盘上的最新正文。
4. 用 `dshctl` 从本机命令行创建、跟进或读取 DSH 会话，见下文。
5. 在输入框点「关联任务」，选已有任务或输入标题新建并关联。新会话和已有对话都会预填主会话 Prompt，检查并补充需求后手动发送。

## 主会话 Prompt

- **新建任务。** 发送预填内容和具体需求后，Agent 会按指导为新任务初始化摘要与正文。
- **接手已有任务。** 可以先说「把刚才的讨论建成任务」，拿到代号与链接后再手动关联。预填内容会引导 Agent 先读任务材料，再按已有决策继续推进、维护证据与准备交接。
- **预填和补填。** 在输入框、会话侧栏和任务资料里指定或替换主会话都会触发预填。目标输入框尚未挂载时，在本页下次打开该会话时核对关联后填入，刷新页面会取消待填请求。若正在输入、有选区或无法安全替换旧提示，保留原稿。点输入框里的任务代号，选择「填入主会话 Prompt」可随时补填。已发送的历史不变。CLI 和 Agent 工具只更新关联。
- **个人模板。** 在 DSH 插件设置的 `mainSessionPromptFile` 填写 UTF-8 文本文件的绝对路径或 `~/` 路径。关联、改绑和手动补填时都会重新读取。可用 `{{code}}`、`{{title}}`、`{{path}}` 插入任务代号、标题和目录。文件缺失、空白或无法读取时保留绑定和草稿，修复后重新填入即可。
- **多端共用。** 在本机 `~/.taskmd/config.json` 添加下列字段，保留已有设置。AGY 使用这个路径。DSH 优先使用当前 Profile 的 `mainSessionPromptFile`，其次是 `mainSessionPrompt` 文本，两项都留空才读取本机配置。都未指定时使用精简的内置模板。

```json
{ "mainSessionPromptFile": "~/prompts/task-main.md" }
```

修改文件后下次填入即生效，无需重启。插件不会主动改写草稿或已发送的消息。草稿中若有手改过的旧模板，请先整理再补填。

## 指定或更换主会话

- 本机的 DSH Web、Desktop 指向同一任务目录时共用关联。每项任务最多有一个主会话，每个会话最多关联一项任务。不同 Profile 即使使用相同会话 ID，也会分别识别。
- 任务大纲和侧栏在标题右侧显示本端主会话的状态灯。AGY 或其他 DSH Profile 接手后，状态灯换成对应的端名，窄栏也会保留。悬停标题可查看完整归属。上方「最近会话」独立显示本端对话的实时状态。
- 在目标会话中选择任务，或在任务资料中指定本端会话，立即生效。比如将 T7 从会话 A 改绑到会话 B，T7 就指向 B。如果 B 原来关联 T8，T8 同时解除关联。多个窗口操作时以最后一次成功写入为准。
- Fork 出来的会话默认没有任务。更换主会话、解除关联以及归档任务都保留原对话和消息。归档会解除任务及所有子任务的会话关联，恢复后需重新指定。

## 任务文件

一个任务是一个目录，同名冲突时目录名追加 `--<代号>`。顶层任务在 `<Home>/<tasksDirectory>/<标题>`；子任务的整个目录直接放进父任务目录，逐层嵌套：

```
tasks/
  调度研究/
    README.md
    data/
    公共前缀识别/
      README.md
```

`.task.json` 中唯一必填的字段是 `code`，在当前任务根目录下忽略大小写唯一。手工创建时最简可写 `{"code":"T7"}`，排序默认 0，归档默认关闭。插件写入示例如下。

```json
{
  "code": "T7",
  "order": 0,
  "archived": false,
  "summary": "可选：一句话摘要"
}
```

- 在任务面板修改代号，关联会跟随新代号。直接编辑元数据前请先解绑，手动改号后重新绑定。缺号、重号会在文件提示里报告。重号任务及其子树暂不显示，修正后恢复。
- 正文是目录内的 `README.md`。目录名就是标题，重命名目录不会改变关联。
- 目录下的其他文件（脚本、数据、图片）都是任务材料；`.task.json` 只放元数据。
- 父子关系只看目录。工具的 `parent` 参数指定创建或移动的目标父目录，读取时由路径推导。父级改号不改子任务代号，移动任务目录时子树随之移动。同级按 `order`、标题、代号排序。
- 归档会将完整任务目录移到 `<Home>/<tasksDirectory>/archived/`，删除经二次确认后移到同级 `deleted/`。重名时依次追加 `--代号`、`--代号-随机串`。这两个目录不参与扫描，子树内的代号可复用。
- 恢复前先确认子树代号未被占用，再将目录移回原位置。仍在任务目录内且标有 `archived: true` 的旧归档保留原位并占用代号。仅存在这类任务时显示「旧归档」筛选，勾选后可在详情中恢复。
- 附件用相对任务目录的路径引用，规范化后须留在 Home 内；支持安全图片/文本预览，附件上限 8 MiB，正文上限 1 MiB。

`tasks/` 下只有带 `.task.json` 的非隐藏目录才会被识别为任务；扫描严格只读，不会为缺少 `.task.json` 的目录自动补写元数据，避免云盘多端同步时在空目录窗口抢写冲突副本。手工创建任务请通过 UI / Agent 工具，或先写入包含唯一 `code` 的 `.task.json`；嵌套目录同样只有带 `.task.json` 时才算子任务，其余都是父任务的普通材料。目录中出现 `.task (1).json`、`.sync-conflict-*.json` 等同步冲突副本时，扫描会在「文件提示」中告警，请先手动合并或清理冲突副本。

Home 设置仍保存在当前 DSH Profile 的 `data/taskmd/`。从 0.17 起，DSH 主会话关联单独保存在本机 `~/.taskmd/main-sessions.json`，按任务根目录的真实路径隔离。首次关联时写入，不读取或迁移旧的 `bindings.json`。旧 AGY 尚未适配新版元数据，升级前请勿用它编辑新版任务。更新或删除任务时用 `expectedVersion` 检查冲突。

## 本机会话 CLI

从 0.13 起停止消费 `tasks/inbox/*.json`。旧目录保留，历史请求和结果均不移动。原有调用方改用 `dshctl create`，将 `taskId` 换成 `--task`，`cwd` 或 `workspaceId` 换成 `--cwd` 或 `--workspace-id`，用 `--prompt-file -` 从标准输入读取原始提示文本。DSH 需要正在运行。

插件管理器安装后，终端仍需配置 CLI。可在已安装的 profile（示例为 web）下链接同版入口。源码安装时把链接目标换成仓库的 `$PWD/lib/dshctl.js`。AGY 的 `dsh-collab` 技能由全局技能目录单独管理。

```sh
mkdir -p ~/.local/bin
ln -s ~/.dsh/profiles/web/node_modules/@homily/taskmd/lib/dshctl.js ~/.local/bin/dshctl
export PATH="$HOME/.local/bin:$PATH"
dshctl --help
```

### 用 ask 派发并回收一轮

`ask` 复用现有 socket。使用仓库构建的 CLI 可直接连接 0.15.0 Host，无需重载。可以把整条命令交给宿主作为后台 job，完成通知由宿主提供。省略 `--json` 可直接看文本。

```sh
export DSH_PROFILE=web
dshctl ask --prompt '请只回复 OK' --json
# 续聊时把 SID 换成上次返回的 sessionId
printf '%s\n' '请列出还没验证的假设' | dshctl ask --session SID --prompt-file - --timeout 600 --json
```

`ask` 和 `create` 新建会话时，`--workspace-id ID` 优先于 `--cwd DIR`，同时传入时使用工作区的目录。仅传 `--cwd` 时沿用指定目录。两者都省略时，CLI 在选定的 profile 中使用 `meta` 返回的 `homeWorkspaceId`，允许多个工作区共用 Home 目录。已保存的 ID 不存在或对应目录与 Home 不符时，创建前报错。只有未保存 ID 或旧版 Host 未返回此字段时，才按 Home 目录查找唯一匹配的工作区。续聊和恢复沿用原会话。

新建时可选 `--task CODE`、`--agent-preset NAME`、`--model PROVIDER/MODEL` 和配套的 `--reasoning-effort LEVEL`。默认不绑任务。`--request-id` 默认为新 UUID。每次新提问使用新 ID。派发一次后固定 profile，每片最多等 300 秒，默认持续等待。`--timeout` 限制派发回执后的等待和读取总秒数。

- `0` 表示已按 `requestId` 找到本轮用户消息、成功的 `turn/end` 和最终 `answer`。另返回 `profile`、`sessionId`、`sessionRef`、`baseSeq`、`lastSeq`、`status`、本轮 `userInstructions` 和尽力提取的 `touchedFiles`。`truncated` 表示内容已截断，长答案可用 `dshctl read SID --seq ANSWER_SEQ` 按 `answerSeq` 取回。
- `2` 时把 `interaction` 转给用户在 DSH 处理。`124` 表示总等待超时。两者都不取消会话，执行返回的 `resume` 命令只等待和读取，不再发送。手工恢复要保留原 profile、请求 ID 和派发前的 **baseSeq**，不要改用 `lastSeq`。

```sh
dshctl --profile web ask --resume --session SID --after-seq -1 --request-id KEY --json
```

- `1` 时看标准错误。回合失败、中断、仅入队或空闲但无法确认结果均不会交付旧答案。已收到回执后断线可用 `resume`。写入回执丢失或 `partially_applied` 时先按返回的 profile、requestId 和已知 sessionId 核对 `sessions`、`read`，不要盲目重发。

### 分步调用

以下示例用 `jq` 读取回执。等待返回 `2` 或 `124` 时先处理待办或继续等待，保留本次派发的游标。

```sh
export DSH_PROFILE=web
dshctl meta --json
task_dir=$(dshctl sessions --task T7 --json | jq -er .task.path)
first=$(dshctl create --cwd "$PWD" --task T7 --prompt "只读梳理 $task_dir/README.md 中的任务约束" --json)
sid=$(printf '%s' "$first" | jq -er .sessionId)
base=$(printf '%s' "$first" | jq -er .baseSeq)
if dshctl wait "$sid" --after-seq "$base" --timeout 300 --json; then
  dshctl read "$sid" --after-seq "$base" --view compact
fi
```

核对首轮结果后，可向同一个会话追问。

```sh
next=$(dshctl send "$sid" --prompt '请列出尚未验证的假设' --json)
base=$(printf '%s' "$next" | jq -er .baseSeq)
if dshctl wait "$sid" --after-seq "$base" --timeout 300 --json; then
  dshctl read "$sid" --after-seq "$base"
fi
```

- `--profile` 优先于 `DSH_PROFILE`。两者均未指定时优先连接 web，只有 web 的套接字不存在或拒绝连接时才尝试 desktop。多步协作建议固定 profile。仅使用当前系统用户可访问的 Unix socket `<profile>/data/taskmd/control.sock`（0600），同一系统账户下的本地进程有权读会话、发送消息和中断回合。不要转发该接口。
- `bind T7 SID` 指定主会话，`unbind T7 SID` 解除本端关联。所有任务参数只接受已保存的代号。`bind` 和带 `--task` 的新建操作都直接覆盖，回执用 `taskCode` 标识任务。`sessions --task T7` 仅返回当前 Profile 的会话。
- `create` 省略提示词时会创建空白会话。`fork <sid>` 复制至最近完成的回合，子会话不继承关联。`cancel <sid>` 中断当前回合。
- 创建和发送可用 `--request-id`。插件仅在本次加载期间保留最近 1024 条带标识的回执，重试会返回原游标。DSH 另按会话持久去重消息。丢失创建响应时应先查会话，部分成功的错误会带上 `sessionId`。请求体上限 1 MiB。
- `wait` 使用 Host 原生等待，`--after-seq` 限定摘要范围。退出码 `0` 表示已空闲，`2` 表示等审批、提问或评审，`124` 表示超时，等待结束不会取消会话。其他错误返回 `1`。加 `--json` 时结果写标准输出，错误写标准错误。
- `read` 默认读取全部对话。`--last` 只看最后一次最终回复，`--last-turn` 和 `--tail N` 按回合截取，`--after-seq N` 不含 N，`--seq N` 或 `--seq N..M` 包含端点。`--view compact` 加入工具摘要和已知文件，冷会话可能缺少仅由 shell 修改的文件。`--view full` 保留未截断事件，默认过滤思考块。`--include-thinking` 仅适用于 full。工具原文可能含敏感数据。无任务过滤的 `sessions` 对冷会话返回缓存游标（`cached`），精确增量同步使用 `read` 返回的 `lastSeq`。

## Agent 工具

`taskmd` 工具只保留任务结构与 Session 相关操作；任务正文和元数据的读取/修改由文件工具直接完成，效率更高。

| action | 用途 |
| --- | --- |
| `create` / `delete` | `parent` 用父任务代号，`code` 留空时自动分配。按 `code` 级联删除，省略 `expectedVersion` 时使用当前文件哈希 |
| `configure` | 设置 Home 与相对任务目录 |
| `bindings` / `bind` / `unbind` | 按 `code` 查询，或用 `code` 和 `sessionId` 直接绑定、解绑 |
| `attachment` | 按 `code` 和相对路径 `href` 读取任务附件 |

`read`、`update`、`list` 已从 Agent 工具中关闭（实现仍保留在核心与 UI remote，需要时再打开）。正文、`summary` 以及标题、层级、排序等可直接编辑任务目录里的文件，归档请用任务面板；工具不隐式创建任务或向 Session 发消息。

## 边界

不兼容旧数据，也不自动迁移旧任务；删除只做移动，不清理任务目录下的 `deleted/`，需要时自行删除；不提供 task graph、依赖边、Ready、repo 字段、Asset 实体和独立 Web 入口，也不内建「新建 Session」启动器。安装不会改写旧任务目录。

## 开发

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm build:dsh
pnpm test
pnpm peers check
```

`pnpm build:dsh` 只生成 DSH 使用的 `lib/index.js`（Host）、`lib/dshctl.js`（CLI）和 `lib/client.js`（Client）。完整的 `pnpm build` 还会重建 AGY 插件。Host 的 Cordis、DSH 协议与工具包，以及 Client 的 React、client-store 由宿主提供。发布流程见 [docs/publishing.md](docs/publishing.md)。
