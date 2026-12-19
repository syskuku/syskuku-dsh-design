<p align="center">
  <img src="assets/hero.png" alt="Syskuku Designer for DSH" width="380">
</p>

# Syskuku Designer for DSH

DSH 侧栏 App UI 设计器：复刻 Claude Design、Figma，无损转 HTML、Flutter（Dart）代码——多页面、组合、系统字体、设计需求/design.md、HTML/ZIP 导出与 Agent 同步。

DSH sidebar App UI designer recreating Claude Design and Figma: lossless conversion to HTML and Flutter (Dart) code, with multi-page support, groups, system fonts, design requirements/design.md, HTML/ZIP export, and Agent sync.

## 界面一览

<p align="center"><sub>第一排是插件实机界面，其余来自配套功能演示画面；点击图片可以看原图。</sub></p>

<table>
<tr>
<td width="50%" align="center" valign="top">
  <a href="assets/screenshots/overview.png"><img src="assets/screenshots/overview.png" alt="实机界面：双画板画布与 Ask AI 工具条" width="100%"></a>
  <p><b>双画板画布 · 实机</b><br><sub>同一份设计稿里并排编辑多个画板，底部随时 Ask AI。</sub></p>
</td>
<td width="50%" align="center" valign="top">
  <a href="assets/screenshots/export-menu.png"><img src="assets/screenshots/export-menu.png" alt="实机界面：顶部导出菜单" width="100%"></a>
  <p><b>一键导出 · 实机</b><br><sub>顶部导出菜单，HTML、SVG、PNG、PDF、Flutter 代码都能下载。</sub></p>
</td>
</tr>
<tr>
<td width="50%" align="center" valign="top">
  <a href="assets/screenshots/design-md.jpg"><img src="assets/screenshots/design-md.jpg" alt="设计要求生成 design.md" width="100%"></a>
  <p><b>设计要求 → design.md</b><br><sub>写下色调、字体和风格要求，生成可复用的设计系统，之后 AI 会遵守它。</sub></p>
</td>
<td width="50%" align="center" valign="top">
  <a href="assets/screenshots/comments.jpg"><img src="assets/screenshots/comments.jpg" alt="组件评论与待发送队列" width="100%"></a>
  <p><b>评论与队列</b><br><sub>评论自动记录组件和父级，普通要求一起进队列，最后一次交给 AI。</sub></p>
</td>
</tr>
<tr>
<td width="50%" align="center" valign="top">
  <a href="assets/screenshots/ai-canvas.jpg"><img src="assets/screenshots/ai-canvas.jpg" alt="AI 与你在同一张画布上协作" width="100%"></a>
  <p><b>AI 同稿协作</b><br><sub>AI 通过 designer 工具直接改同一张画布，改完实时同步。</sub></p>
</td>
<td width="50%" align="center" valign="top">
  <a href="assets/screenshots/flutter.jpg"><img src="assets/screenshots/flutter.jpg" alt="设计稿与 Flutter 页面对比" width="100%"></a>
  <p><b>设计稿 → Flutter</b><br><sub>同一份设计，换一种语言，布局、字体、颜色和圆角照样还原。</sub></p>
</td>
</tr>
</table>

## 为什么选它

**比 Figma 更适合国内用户**

- **中文界面，开箱就用**：不用对着英文界面猜，也不需要为了打开一个设计稿先折腾网络。
- **打开快、加载快**：设计稿就存在本地，点开右侧栏马上能画。
- **AI 连接不用买 MCP**：不用额外付费购买 MCP，也不用通过 REST API 把设计稿搬来搬去。
- **和 DSH 原生相连**：画布和对话就在同一个窗口，没有割裂感；设计稿、选中的图层、评论和 `design.md` 都是当前 AI 的上下文。
- **转代码几乎无损**：导出的 HTML 保留原来的文字、字体、颜色、圆角、图片和布局坐标，可以直接当页面代码使用。
- **Flutter / Dart 工程一键导出**：导出菜单支持生成完整的 Flutter 工程代码（ZIP）——每个画板一个独立 Widget 类，含 `lib/main.dart`、`pubspec.yaml`、图片资源和冒烟测试，支持 SVG 图片、文字样式、圆角、阴影、透明度；AI 也可以直接向设计器获取这份代码。
- **支持 DSH 链接式体验**：作为 DSH 插件原生运行，从右侧栏、会话标题栏直接进入。

**比 OpenDesign 更轻、更稳**

- **不依赖云端**：设计稿保存在本机，不把工作交到远端加载队列里。
- **占用小、启动快**：轻量插件，不用等一个庞大的云端工具加载。
- **持续更新，修复及时**：跟着 DSH 生态持续迭代。

**最核心的一点：AI 真的和你坐在同一张画布上**

AI 不是拿一张截图来“猜”你的设计。它通过 `designer` 工具直接读写同一份设计稿，改完以后画布自动刷新——不用导出、不用复制粘贴、不用刷新。

要写 Flutter / Dart 代码时，**直接让 DSH 里的 AI 向设计器要代码**：例如说“把这个设计稿转成 Flutter 代码”。AI 会调用 `designer` 工具的 `flutter` 动作，拿到当前画板的完整工程源码、每个画板的类名和资源清单，再继续帮你保存或改写项目代码；也可以传入单个画板 id 只取指定的那一页。

## 安装

在终端（cmd / PowerShell）里执行这一条命令：

```
pnpm add github:syskuku/syskuku-dsh-design
```

这条命令全平台通用（Windows / macOS / Linux）。

执行完后请**手动重启 DeepSeek Harness**，新版本才会生效。

如果报错：

- 提示找不到 `git` → 到 https://git-scm.com/downloads 下载安装 Git，重开终端再试。
- 提示找不到 `pnpm` → 先安装 Node.js（自带 npm），再执行 `npm install -g pnpm`，然后重试。
- 不想自己折腾 → 直接把上面这条命令交给 DeepSeek Harness，让它帮你安装。

## 打开

- 右侧栏的 **+** / 起始页里点 **Syskuku Designer for DSH**。
- 或者在对话标题栏点设计器图标。

## 怎么用

- **让 AI 改稿**：点画布底部的 **Ask AI**，工具条上方会出现 AI 输入框。写下要求（也可以先在画布上选中图层），点发送或按回车；AI 会直接改这块画布，改完实时出现在你眼前。
- **评论与队列**：点 AI 框左边的气泡按钮（或选中内容浮条上的评论按钮），再点画布上的位置，会弹出评论框——它会自动认出你点的是哪个组件、它的父级组件。提交后进入 AI 框下面的「队列」。输入框旁的「加入队列」也能把当前输入存进队列；队列可以逐条删，最后点发送一次性交给 AI。
- **设计要求与 design.md**：在「设计要求」里写下想法，点「保存」；点「AI 生成 design.md」会先保存，再把当前写的要求交给 AI 生成设计系统。以后每次提问，AI 都会记得遵守 `design.md`。
- **快速出稿模式**：**默认开启**。向 AI 提问和生成 `design.md` 时都会自动加上“尽快出稿、减少反复思考”的约束；不想用时可以在设置里关闭。
- **逐级选择**：鼠标移到画面上会先框出最外层的画板/组合；点一下选中并显示变形工具（缩放控制点和上方小工具条）。选中画板或组合后，鼠标在里面移动会框出下一层子块；点一下进入这一层，再继续深入；按 **Esc** 逐级退回。
- **图层与属性**：顶部工具栏的「图层」「属性」图标点一下展开对应面板，再点一下收起。图层面板里的子图层用竖线缩进显示，并显示子图层数量；画布上选中深层对象时，会自动展开并滚动到对应行。
- **页面与缩放**：页面标签和撤销/重做在同一行，点 **＋** 新建页面；页面多到放不下会自动收成当前页的下拉框（可切换、改名、删除、新建）。点百分比可以选 50%–800% 或「适应」；旁边的方框按钮是全屏。放大到 700% 及以上时，画布会显示像素细线。
- **通用模式 / 动态模式**：新建画板时，在尺寸按钮下方切换。通用模式用图层和常规设计工具搭界面；动态模式的画板整页就是 HTML（可以使用 CSS、JavaScript、动画和状态交互），在右侧画布中静态显示。动态模式只保留选择、抓手、评论队列和 Ask AI 等与 AI 修改有关的操作，普通绘图工具只对通用模式生效；选中动态画板后可以直接在属性面板编辑 HTML 源码，也可以让 AI 修改这份 HTML。
- **按元素问 AI**：动态模式下点选画板内的按钮、标题等 HTML 元素后，选框和操作浮条会贴到该元素上，可直接「向 AI 提问这个元素」或添加评论；问题会自动带上 HTML 元素选择器。按 Esc 可先返回整块画板。
- **播放动态画板**：每个画板右上角的下载按钮左边新增了播放按钮。点击后会单独在浏览器中运行该画板的 HTML，按钮、输入和脚本状态都能直接操作；继续修改 HTML 时，播放页面也会实时更新。
- **导出**：顶部下载图标可以导出整份设计（HTML、ZIP、JSON、SVG、PNG、PDF、Flutter 代码 ZIP 和可重新导入的设计文件）；每个画板右上角也有一个下载图标，可以只导出那一个画板（HTML / ZIP / PNG / PDF / SVG / JSON / Flutter）。动态模式下只保留 HTML 导出与实时预览。
- **实时预览工作台**：顶部导出菜单里的「实时预览」会在本机开启一个实时预览页，并在 DSH 内置浏览器中打开。左侧可搜索并切换「整体预览」或任意画板，支持明暗主题、缩放和键盘快捷切换；每张画板都有独立直链，可直接在浏览器打开，刷新后仍停在当前画板。继续在画布上修改时，只更新发生变化的画板，不重建当前预览舞台，缩放状态也会保留。
- **Flutter 代码**：点「Flutter 代码 (ZIP)」会下载一个可直接用于 Flutter 项目的包：`lib/main.dart` 入口、`lib/artboards/artboard_01.dart` 等每个画板一个 Widget 类、`lib/widgets/design_stage.dart` 适配组件、`test/smoke_test.dart` 冒烟测试、`assets/images/`、`pubspec.yaml`。SVG 图片会自动使用 `flutter_svg`。

## 功能一览

- 一个工作区一份设计稿，同一工作区的多个会话共享；支持多页面，页面可命名、切换、删除。
- 桌面 / 手机 / 平板 / 方形画板；手机画板默认「高度随内容」，内容变多会自动往下长。
- 选择、拖动、八向缩放、Ctrl / Shift 多选、方向键微调、对齐、图层顺序、显示/隐藏/锁定。
- 图层树支持拖拽排序、拖进画板或分组、拖回画布顶层；属性面板可以直接修改「父级容器」或「移出当前父级」。
- 多选后可以组合（不同层级的图层也能组合，位置不变）；选中后的浮动工具条可以锁定/解锁、组合/取消组合、复制、删除、打开图层/属性面板，或进入评论模式。
- 字体：字体下拉自动读取本机已安装字体，也可自定义；字重按字体提供的固定值或 100–900（50 一档）滑杆调节；圆角 0–200 滑杆实时预览。滑杆右边的数字可以直接点进去输入具体数字。
- **默认字体**：设置里可设默认字体；新建文本自动使用它，修改默认字体会同步更新所有正在使用默认字体的文本。
- 评论自动记录**组件 + 父级组件**，不只是坐标；普通要求和评论统一进入队列，一次统一发给 AI。
- Ctrl / Shift 多选图层后，点选中浮条上的评论按钮，可以把这些图层作为同一个问题交给 AI。
- 矩形、椭圆、画框和路径支持图片填充，可选择居中、填充或伸缩；阴影可调偏移、模糊、扩展、颜色与透明度；描边粗细用滑杆和数字输入。
- 钢笔工具单击落点、拖动拉出曲线手柄；多边形工具逐点单击连线，点回起点、双击或按 Enter 闭合，按 Esc 取消，拖动顶点旁拉杆可以调整圆角。
- **透明填充**：属性 → 填充点「透明」，画布预览以及导出的 HTML / SVG / PNG 都会正确显示透明。
- 设计文件带格式版本信息：旧版本文件可继续打开；遇到格式版本高于当前插件的文件，会提示先更新插件。
- 快速出稿模式、本机字体读取、页面标签自动折叠、选中浮条评论按钮等细节。
- 启动时和之后每 30 分钟检查 GitHub 最新版本；有新版本会弹窗给出一键复制的更新命令，提醒安装完手动重启 DeepSeek Harness。

## 数据存在哪

设计稿按工作区保存在 `~/.dsh/designer/` 下，不写进聊天记录。同一个工作区的多个会话共用同一份设计稿；换一个工作区就是另一份设计。

## 开源许可证

本项目采用 MIT License，详见 [LICENSE](LICENSE)。
