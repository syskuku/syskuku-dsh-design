# UI 设计器

一个带右侧栏入口的 DSH 插件：在会话右侧打开一块类似 Figma 的画布，直接画界面、拖拽修改，并把选中的图层和问题交给当前会话的 AI。

## 打开

- 右侧栏的 **+** / 起始页里点 **UI 设计器**。
- 或者在对话标题栏点画笔图标。

## 能做什么

- 一个画布可放多个界面（Desktop / Mobile / Tablet / Square），矩形、椭圆、文本、图片。
- 手机界面默认“高度随内容”，内容超过 844 会继续向下长，不受固定高度限制。
- 文本字体只保留一个选择框：打开时自动读取本机已安装字体并列进去（需要浏览器支持 Local Font Access）；也可以直接在下方输入自定义字体名。
- 选中、拖动、八向缩放、多选移动、对齐、图层顺序、显示/隐藏/锁定。
- 选中图层后，画布上方会出现浮动工具条：锁定/解锁、组合、取消组合、复制、删除。
- 工具栏会记住上次用的工具（鼠标/抓手/矩形等），下次打开沿用。
- 抓手是第一个工具，也是默认工具；用抓手时只能平移画布，不会选中或拖动任何图层。
- 评论工具（C 或工具栏气泡图标）：在画布上点位置写评论，编号钉显示；右侧属性面板列出本页评论，可一次性发给 AI 逐条改稿。
- 工具栏最右的设置图标里有“关于”：项目主页、GitHub 仓库、个人网站、哔哩哔哩，以及 Star / 关注入口。
- 位置、尺寸、填充、圆角、描边、透明度、文字样式。
- 撤销/重做、复制/粘贴、方向键微调、缩放/平移、适应画布。
- 导出 HTML、ZIP（含 `index.html` + `design.json`）、JSON、SVG、PNG；复制 JSON。
- 导出 `.dshdesign` 设计文件，或在“设计文件”菜单里重新导入；设计文件包含画布、设计要求和 design.md。
- 设计需求面板：导入 `.md`、直接在面板里加要求；点“AI 生成 design.md”让当前会话生成设计系统，生成后自动回到面板，可继续编辑或导出 `design.md`。
- ZIP 会附带 `design.md`（如有）和 `requirements.md`（如有）。
- 导出菜单里可以“检查更新”：读取 GitHub 最新 release，有新版本时打开 release 页。
- 底部提问栏：把当前选中图层和问题发给 AI；AI 可以直接用 `designer` 工具改稿，Host 通过实时事件流把改动推到画布，不需要手动刷新。

## 数据

设计稿按工作区保存在 `~/.dsh/designer/` 下，不写进会话记录。每个工作区一份设计稿，同一工作区的多个会话共享。

## 安装

插件目录本身可以直接安装；打包产物在 `dist/`：

- `dsh-design-studio-<version>.tgz`：npm 包形式，交给 DSH 的插件安装器即可。
- `dsh-design-studio-<version>.zip`：解压后按本地目录安装。

安装后重启或刷新 DSH 页面；右侧栏起始页/标题栏会出现“设计器”。

### 从 GitHub 安装

```
plugin_manager install_bundle
target: github:syskuku/dsh-design-studio#a1e4d9d2ff6a2b768aa1b09f8c25bdf6d8d0a01b
```

或命令行：

```
dsh plugin --profile desktop install "github:syskuku/dsh-design-studio#a1e4d9d2ff6a2b768aa1b09f8c25bdf6d8d0a01b"
```

也可以从 [Releases](https://github.com/syskuku/dsh-design-studio/releases/latest) 下载
`local-dsh-design-studio-0.1.5.tgz` 或 `dsh-design-studio-0.1.5.zip` 安装。

## 限制

- 不是完整的 Figma：没有组件、变体、自动布局、原型交互、多人协作、Figma 文件导入。
- 没有多画布；同一页面里可以放多个画板，也可以分成多个页面（页面可命名）。
- 图片以 data URL 内嵌，单张建议不超过 2 MB；ZIP/HTML 导出会把图片一起打包，不依赖外部文件。
- 提问栏依赖当前会话的 AI；没有实时连接时会在对话里排队。
