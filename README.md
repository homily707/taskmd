# taskmd

DSH Home 中的任务大纲与关联会话。点击有会话的任务直接进入最近的会话，无会话的任务打开正文。任务只有「归档 / 未归档」两种可见性，不记录待办、进行中、已完成这类状态；Agent 跑没跑由 DSH 的会话状态显示，两者互不写入。

## 安装与更新

在 DSH 插件管理器中按 npm 包名 `@homily/taskmd` 安装，更新也在插件管理器里检查版本。也支持 `github:homily707/taskmd` 直装，但不会自动切换成 Registry 更新。需要 DSH `>=0.2.2-rc.3 <0.3.0`、Node.js 22+。

## 使用

1. 启用 taskmd，在任务面板选一个 DSH Workspace 作为 Home，任务目录默认 `./tasks`。
2. 用插件 UI 或 `taskmd` Agent 工具创建任务；任务就是一个文件夹。
3. 任务正文是文件夹里的 `README.md`，可用编辑器或文件工具直接改；UI 会监听变化、保留草稿，冲突时显示磁盘上的最新正文。
4. 把 JSON 会话请求放进 `<tasksDirectory>/inbox/` 会自动创建一个 Session（一次性领取，重启不重复）；格式见下文「会话收件箱」。
5. 任务关联在输入框工具行里完成：权限选择右边的「关联任务」按钮打开任务列表，可搜索、选择、改绑或解除关联，会话开始后同样可用。新会话选择任务时还会把三行任务 Prompt（标题、任务目录、「请先阅读该目录下的 README.md 与其中的材料」）填入原生输入框供编辑，不自动发送、不创建第二个 Session；已有内容的输入框不会被覆盖。已有其他关联时可直接改绑。

## 任务文件

一个任务是一个目录，同名冲突时目录名追加 `--<短ID>`。顶层任务在 `<Home>/<tasksDirectory>/<标题>`；子任务的整个目录直接放进父任务目录，逐层嵌套：

```
tasks/
  调度研究/
    README.md
    data/
    公共前缀识别/
      README.md
```

身份以目录内 `.task.json` 的完整 `id` 为准：

```json
{
  "taskmd": 1,
  "id": "0f4c…",
  "parent": null,
  "order": 0,
  "archived": false,
  "summary": "可选：一句话摘要"
}
```

- 正文是目录内的 `README.md`；没有正文时不创建该文件。目录名就是标题，重命名目录即改标题，`id`、父子关系和 Session 关联不变。
- 目录下的其他文件（脚本、数据、图片）都是任务材料；`.task.json` 只放元数据。
- `parent` 表示大纲层级，不可引用不存在的父级或成环；同级按 `order`、标题排序。改父级会把任务目录整体搬到新父级目录下（改回顶层则搬回 `<tasksDirectory>/`），子任务随父目录一起移动。
- 归档隐藏当前任务及其子树，可随时恢复；删除会把任务目录连同整个子树移到 `<Home>/<tasksDirectory>/deleted/`（重名时目录名追加短 ID），需二次确认，恢复时把目录移回任务目录即可。
- 一个任务可关联多个 Session；一个 Session 在一个任务空间内最多绑定一个主任务，重新绑定会改绑。
- 附件用相对任务目录的路径引用，规范化后须留在 Home 内；支持安全图片/文本预览，附件上限 8 MiB，正文上限 1 MiB。

`tasks/` 下只有带 `.task.json` 的非隐藏目录才会被识别为任务；扫描严格只读，不会为缺少 `.task.json` 的目录自动补写元数据，避免云盘多端同步时在空目录窗口抢写冲突副本。手工创建任务请通过 UI / Agent 工具，或先写入包含完整 `id` 的 `.task.json`；嵌套目录同样只有带 `.task.json` 时才算子任务，其余都是父任务的普通材料。目录中出现 `.task (1).json`、`.sync-conflict-*.json` 等同步冲突副本时，扫描会在「文件提示」中告警，请先手动合并或清理冲突副本。不读旧的 `<标题>--<短ID>.md` 文件。

Home 设置与 Session 绑定保存在当前 DSH profile 的 `data/taskmd/` 本机 JSON。更新/删除需 `expectedVersion`，冲突后重读并合并。

## 会话收件箱

在 `<Home>/<tasksDirectory>/inbox/` 放一个 `*.json` 文件，会创建一个**会话**。处理完的请求移入 `done/` 或 `failed/`，并写同名 `<名字>.result.json` 记录 `sessionId`、`applied` 阶段和错误。

```json
{
  "version": 1,
  "workspaceId": "工作区 ID",
  "agentPreset": "可选 preset",
  "model": { "provider": "magpie", "model": "workbuddy/deepseek-v4.1-flash", "reasoningEffort": "high" },
  "taskId": "可选：创建后绑定到该任务",
  "prompt": "可选：初始消息"
}
```

- `workspaceId` 与 `cwd`（绝对路径）二选一；也可给 `cwd` 直接指定目录。
- `taskId` 不存在时直接失败、不创建会话；`prompt` 省略得到空白会话。
- 会话标题由 DSH 自动生成；收件箱不接受 `title` 字段，也不调用重命名。
- `inbox/` 只认 `*.json`；旧的 `*.md` 不再自动导入，会原样留在原地。
- 进程中断时，`processing/` 中的请求标为结果不明并移入 `failed/`，不会重复创建。

## Agent 工具

`taskmd` 工具只保留任务结构与 Session 相关操作；任务正文和元数据的读取/修改由文件工具直接完成，效率更高。

| action | 用途 |
| --- | --- |
| `create` / `delete` | 创建任务 / 级联删除子树（`delete` 可省略 `expectedVersion`，省略时用当前文件哈希） |
| `configure` | 设置 Home 与相对任务目录 |
| `bindings` / `bind` / `unbind` | 查询/修改本机会话关联 |
| `attachment` | 读取任务中的相对附件 |

`read`、`update`、`list` 已从 Agent 工具中关闭（实现仍保留在核心与 UI remote，需要时再打开）。正文、`summary` 以及标题、层级、排序、归档等元数据都直接编辑任务目录里的文件；工具不隐式创建任务或向 Session 发消息。

## 边界

不兼容旧数据，也不自动迁移旧任务；删除只做移动，不清理任务目录下的 `deleted/`，需要时自行删除；不提供 task graph、依赖边、Ready、repo 字段、Asset 实体和独立 Web 入口，也不内建「新建 Session」启动器。安装不会改写旧任务目录。

## 开发

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm build
pnpm test
pnpm peers check
```

构建生成 `lib/index.js`（Host）和 `lib/client.js`（Client），随仓库分发；改源码后必须构建。Host 的 Cordis、DSH 协议与工具包，以及 Client 的 React、client-store 由宿主提供。发布流程见 [docs/publishing.md](docs/publishing.md)。
