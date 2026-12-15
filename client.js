window.__ModuleLoader__.load({
  id: '@local/dsh-design-studio',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useRef, useState } = React
    const useSyncExternalStore = React.useSyncExternalStore
      ?? function fallbackStore(subscribe, getSnapshot) {
        const [, force] = useState(0)
        useEffect(() => subscribe(() => force((n) => n + 1)), [subscribe])
        return getSnapshot()
      }

    const API = '/dsh-designer'
    const MIN_ZOOM = 0.05
    const MAX_ZOOM = 4
    const WIDE_AT = 760

    const ZH = {
      title: '设计器',
      guide: 'UI 设计器',
      guideDesc: '画界面、直接改，随时问 AI',
      open: '打开 UI 设计器',
      loading: '正在读取设计稿…',
      error: '设计器暂时打不开',
      retry: '重试',
      emptyTitle: '开始一个设计',
      emptyText: '选一个画板尺寸，或从左侧工具栏画起。',
      desktop: '桌面',
      mobile: '手机',
      tablet: '平板',
      square: '方形',
      blank: '空白',
      layers: '图层',
      properties: '属性',
      noLayers: '还没有图层',
      select: '选择',
      frame: '画板',
      rect: '矩形',
      ellipse: '椭圆',
      text: '文本',
      image: '图片',
      hand: '抓手',
      undo: '撤销',
      redo: '重做',
      fit: '适应画布',
      zoomFit: '适应',
      fullscreen: '全屏编辑',
      export: '导出',
      exportHtml: '下载 HTML',
      exportZip: '下载 ZIP',
      exportDesign: '导出设计文件',
      importDesign: '导入设计文件',
      designExported: '已导出 .syskukudesign 设计文件',
      designExportFail: '导出设计文件失败',
      designExportTitle: '导出设计文件（.syskukudesign）',
      designExportDesc: '会导出为未压缩的 .syskukudesign 压缩包（本质是 ZIP）：design.json、图片（assets/images/）、字体（如包含）分开放置。',
      designExportFontsFound: '当前设计用到的字体：{list}',
      designExportNoFonts: '当前设计没有使用可嵌入的字体（默认字体或系统通用字体不会嵌入）',
      designExportWithoutFonts: '不包含字体',
      designExportWithFonts: '包含当前字体',
      checkUpdate: '检查更新',
      checkingUpdate: '正在检查更新…',
      upToDate: '已是最新版本',
      updateAvailable: '发现新版本',
      updateCheckFail: '检查更新失败',
      updateTitle: '发现新版本',
      updateNow: '复制安装命令',
      updateCopied: '已复制',
      updateLater: '稍后',
      updateCurrent: '当前 v{from} → 最新 v{to}',
      updateNotes: '更新说明',
      updateHowTo: '打开终端（cmd / PowerShell），执行这条命令更新，全平台通用：',
      updateRestart: '安装完成后，请手动重启 DeepSeek Harness，新版本才会生效。',
      updateMissingTitle: '如果提示找不到 git 或 pnpm：',
      updateMissingPnpm: '没有 pnpm → 先安装 Node.js（自带 npm），再执行 npm install -g pnpm',
      updateMissingGit: '没有 git → 到 https://git-scm.com/downloads 下载安装 Git，重开终端后再试',
      updateGitMissing: '或者直接把上面的命令交给 DeepSeek Harness，让它帮你安装。',
      updateCmdPreparing: '正在获取最新版本…',
      exportJson: '下载 JSON',
      exportSvg: '下载 SVG',
      exportPng: '下载 PNG',
      exportPdf: '下载 PDF',
      pdfExported: '已导出 PDF（{n} 页）',
      exportPdfFail: '导出 PDF 失败',
      copyJson: '复制 JSON',
      doc: '设计稿',
      untitled: '未命名设计',
      canvas: '画布',
      background: '背景',
      position: '位置与尺寸',
      x: 'X',
      y: 'Y',
      w: '宽',
      h: '高',
      fill: '填充',
      transparentFill: '透明',
      stroke: '描边',
      radius: '圆角',
      opacity: '不透明度',
      visible: '显示',
      locked: '锁定',
      duplicate: '复制',
      group: '组合',
      ungroup: '取消组合',
      groupNeedTwo: '至少选中两个图层才能组合',
      groupSameLevel: '只能组合同一层级的图层',
      addPage: '新建页面',
      renamePage: '重命名页面',
      pageDeleteConfirm: '删除这个页面？',
      pageKeepOne: '至少保留一个页面',
      lockSelection: '锁定',
      unlockSelection: '解锁',
      remove: '删除',
      forward: '上移一层',
      backward: '下移一层',
      hierarchy: '层级',
      parentLayer: '父级容器',
      rootCanvas: '画布顶层（最外层）',
      outdent: '移出当前父级',
      layerDropHint: '拖动图层可调整顺序；拖到画板或组合上可移入其中',
      alignLeft: '左对齐',
      alignCenter: '水平居中',
      alignRight: '右对齐',
      alignTop: '顶对齐',
      alignMiddle: '垂直居中',
      alignBottom: '底对齐',
      textContent: '文字',
      fontSize: '字号',
      fontWeight: '字重',
      lineHeight: '行高',
      align: '对齐',
      valign: '垂直',
      color: '颜色',
      imageSrc: '图片',
      chooseImage: '选择图片',
      fitCover: '裁剪填充',
      fitContain: '完整显示',
      fitFill: '拉伸',
      clip: '裁剪内容',
      shadow: '阴影',
      name: '名称',
      selection: '已选',
      noSelection: '未选中图层',
      askPlaceholder: '向AI提要求即可',
      askAi: 'Ask AI',
      defaultFont: '默认字体',
      defaultFontHint: '新建的文本图层会默认用这个字体；已经存在的文字不受影响。',
      fastMode: '快速出稿',
      fastModeLabel: '快速出稿模式',
      exportBoard: '导出画板',
      askSelection: '针对选中的 {n} 个图层提问',
      askSend: '发送',
      askQueued: '已发给 AI，回答会出现在左侧对话',
      askFail: '发送失败',
      comment: '评论',
      commentPlaceholder: '写下这里要改什么，比如：按钮颜色偏暗，改成主色',
      commentAdd: '添加评论',
      commentCancel: '取消',
      commentSend: '一次性发给 AI',
      commentSent: '评论已发给 AI',
      commentEmpty: '还没有评论',
      commentClear: '清空评论',
      commentCount: '{n} 条评论',
      commentPrompt: '我在这份设计上留了几条评论，请按评论逐条修改稿子。',
      commentList: '本页评论',
      commentTarget: '评论组件',
      commentPick: '选择要评论的组件',
      commentPickActive: '评论中：请点击画布上的组件',
      commentPickPlaceholder: '点击画布上的组件，选中后再写要求',
      queueAdd: '加入队列',
      queueTitle: '待发送队列',
      queueNoTarget: '未指定组件',
      queueNeedText: '先写下要求，再加入队列',
      cancel: '取消',
      settings: '设置',
      about: '关于',
      aboutDesc: 'DSH UI 设计器 · 在右侧栏直接画界面、改稿，并随时让 AI 一起改。',
      aboutHome: '项目主页',
      aboutRepo: 'GitHub 仓库',
      aboutSite: '个人网站',
      aboutBili: '哔哩哔哩',
      aboutStar: '如果这个插件帮到了你，去仓库点个 Star、关注一下作者吧。',
      aboutAuthor: '作者 Syskuku',
      designImported: '设计文件已导入',
      designImportFail: '设计文件导入失败',
      designImportReplace: '导入会替换当前设计稿，继续吗？',
      notDesignFile: '不是有效的设计文件',
      brief: '设计需求',
      briefDesc: '导入或编辑设计要求 Markdown，生成设计要点并导出。',
      briefImport: '导入 MD',
      briefAdd: '添加要求',
      briefGenerate: 'AI 生成 design.md',
      briefExport: '导出 design.md',
      briefSaveClose: '保存并关闭',
      briefSave: '保存',
      briefPreview: 'design.md 预览',
      briefDesignTitle: 'design.md（设计系统）',
      briefDesignHint: '由 AI 根据上面需求生成；也可以直接编辑',
      briefGenerating: '已发给 AI，生成后会自动出现在这里',
      briefNoDesign: '还没有 design.md，点“AI 生成 design.md”',
      briefExportEmpty: '还没有 design.md，先让 AI 生成或手动填写',
      designSynced: 'design.md 已同步到对话',
      briefPlaceholder: '# 设计要求\n\n- 目标用户：…\n- 风格：…\n- 必须包含：…',
      briefImported: '设计要求已导入',
      briefImportFail: '设计要求导入失败',
      briefImportReplace: '导入会替换当前设计要求，继续吗？',
      close: '关闭',
      saved: '已保存',
      saving: '保存中…',
      unsaved: '未保存',
      remoteUpdate: 'AI 更新了设计稿',
      loadRemote: '载入',
      conflict: '设计稿在别处被修改',
      useMine: '保留我的版本',
      useTheirs: '载入最新版本',
      presetReplace: '这会替换当前设计稿，确定吗？',
      clear: '清空画布',
      clearConfirm: '确定清空画布？',
      imageTooLarge: '图片太大（最多 2 MB）',
      sendFirst: '先写一句问题',
      addLayer: '新增界面',
      addScreen: '新增界面',
      screens: '界面',
      shapeCount: '个图形',
      count: '{n} 个图层',
      zoom: '缩放',
      noDoc: '没有设计稿',
      fontFamily: '字体',
      systemFonts: '系统字体（本机已安装）',
      readSystemFonts: '读取系统字体',
      readingFonts: '读取中…',
      fontInputHint: '也可以直接输入字体名，比如：方正小标宋简体',
      fontCustomOption: '自定义字体…',
      fontReadUnsupported: '当前浏览器不支持读取系统字体；直接输入字体名也可以使用',
      fontReadFailed: '读取系统字体失败',
      fontReadEmpty: '没有读到系统字体；直接输入字体名也可以',
      fontReadDone: '已读取 {n} 个系统字体',
      autoHeight: '高度随内容',
      minHeight: '最小高度',
    }

    const EN = {
      title: 'Designer',
      guide: 'UI designer',
      guideDesc: 'Draw, edit, and ask the agent',
      open: 'Open UI designer',
      loading: 'Loading design…',
      error: 'The designer could not open',
      retry: 'Retry',
      emptyTitle: 'Start a design',
      emptyText: 'Pick a frame size, or draw with the tools on the left.',
      desktop: 'Desktop',
      mobile: 'Mobile',
      tablet: 'Tablet',
      square: 'Square',
      blank: 'Blank',
      layers: 'Layers',
      properties: 'Properties',
      noLayers: 'No layers yet',
      select: 'Select',
      frame: 'Frame',
      rect: 'Rectangle',
      ellipse: 'Ellipse',
      text: 'Text',
      image: 'Image',
      hand: 'Hand',
      undo: 'Undo',
      redo: 'Redo',
      fit: 'Fit',
      zoomFit: 'Fit',
      fullscreen: 'Fullscreen',
      export: 'Export',
      exportHtml: 'Download HTML',
      exportZip: 'Download ZIP',
      exportDesign: 'Export design file',
      importDesign: 'Import design file',
      designExported: 'Exported .syskukudesign design file',
      designExportFail: 'Could not export design file',
      designExportTitle: 'Export design file (.syskukudesign)',
      designExportDesc: 'Exports an uncompressed .syskukudesign archive (a ZIP): design.json, images under assets/images/, and fonts (if included) are stored as separate files.',
      designExportFontsFound: 'Fonts used by this design: {list}',
      designExportNoFonts: 'This design uses no embeddable fonts (default/system generic fonts are not embedded)',
      designExportWithoutFonts: 'Without fonts',
      designExportWithFonts: 'Include current fonts',
      checkUpdate: 'Check for updates',
      checkingUpdate: 'Checking for updates…',
      upToDate: 'You are up to date',
      updateAvailable: 'New version available',
      updateCheckFail: 'Could not check for updates',
      updateTitle: 'Update available',
      updateNow: 'Copy install command',
      updateCopied: 'Copied',
      updateLater: 'Later',
      updateCurrent: 'Current v{from} → latest v{to}',
      updateNotes: 'Release notes',
      updateHowTo: 'Open a terminal (cmd / PowerShell) and run this command to update. It works on every platform:',
      updateRestart: 'After it finishes, manually restart DeepSeek Harness so the new version takes effect.',
      updateMissingTitle: 'If git or pnpm is not found:',
      updateMissingPnpm: 'No pnpm -> install Node.js (which includes npm), then run npm install -g pnpm',
      updateMissingGit: 'No git -> install Git from https://git-scm.com/downloads, reopen the terminal, then try again',
      updateGitMissing: 'Or hand the command above to DeepSeek Harness and let it install for you.',
      updateCmdPreparing: 'Fetching the latest version…',
      exportJson: 'Download JSON',
      exportSvg: 'Download SVG',
      exportPng: 'Download PNG',
      exportPdf: 'Download PDF',
      pdfExported: 'Exported PDF ({n} pages)',
      exportPdfFail: 'Could not export PDF',
      copyJson: 'Copy JSON',
      doc: 'Design',
      untitled: 'Untitled design',
      canvas: 'Canvas',
      background: 'Background',
      position: 'Position and size',
      x: 'X',
      y: 'Y',
      w: 'W',
      h: 'H',
      fill: 'Fill',
      transparentFill: 'Transparent',
      stroke: 'Stroke',
      radius: 'Radius',
      opacity: 'Opacity',
      visible: 'Visible',
      locked: 'Locked',
      duplicate: 'Duplicate',
      group: 'Group',
      ungroup: 'Ungroup',
      groupNeedTwo: 'Select at least two layers to group',
      groupSameLevel: 'Only layers at the same level can be grouped',
      addPage: 'New page',
      renamePage: 'Rename page',
      pageDeleteConfirm: 'Delete this page?',
      pageKeepOne: 'At least one page is required',
      lockSelection: 'Lock',
      unlockSelection: 'Unlock',
      remove: 'Delete',
      forward: 'Bring forward',
      backward: 'Send backward',
      hierarchy: 'Hierarchy',
      parentLayer: 'Parent container',
      rootCanvas: 'Canvas root (top level)',
      outdent: 'Move out of parent',
      layerDropHint: 'Drag layers to reorder; drop onto a frame or group to move inside it',
      alignLeft: 'Align left',
      alignCenter: 'Align center',
      alignRight: 'Align right',
      alignTop: 'Align top',
      alignMiddle: 'Align middle',
      alignBottom: 'Align bottom',
      textContent: 'Text',
      fontSize: 'Size',
      fontWeight: 'Weight',
      lineHeight: 'Line height',
      align: 'Align',
      valign: 'Vertical',
      color: 'Color',
      imageSrc: 'Image',
      chooseImage: 'Choose image',
      fitCover: 'Cover',
      fitContain: 'Contain',
      fitFill: 'Fill',
      clip: 'Clip content',
      shadow: 'Shadow',
      name: 'Name',
      selection: 'Selected',
      noSelection: 'No layer selected',
      askPlaceholder: 'Ask AI to make changes',
      askAi: 'Ask AI',
      defaultFont: 'Default font',
      defaultFontHint: 'New text layers use this font by default; existing text is unchanged.',
      fastMode: 'Fast draft',
      fastModeLabel: 'Fast draft mode',
      exportBoard: 'Export artboard',
      askSelection: 'Ask about {n} selected layers',
      askSend: 'Send',
      askQueued: 'Sent to the agent; the answer appears in the conversation',
      askFail: 'Could not send',
      comment: 'Comment',
      commentPlaceholder: 'What should change here? e.g. the button is too dark, use the brand color',
      commentAdd: 'Add comment',
      commentCancel: 'Cancel',
      commentSend: 'Send all to the agent',
      commentSent: 'Comments sent to the agent',
      commentEmpty: 'No comments yet',
      commentClear: 'Clear comments',
      commentCount: '{n} comments',
      commentPrompt: 'I left comments on this design; please change the design to address each one.',
      commentList: 'Comments on this page',
      commentTarget: 'Commenting on',
      commentPick: 'Pick a component to comment on',
      commentPickActive: 'Comment mode: click a component on the canvas',
      commentPickPlaceholder: 'Click a component on the canvas, then type the change',
      queueAdd: 'Add to queue',
      queueTitle: 'Queued requests',
      queueNoTarget: 'No component selected',
      queueNeedText: 'Type a request first, then add it to the queue',
      cancel: 'Cancel',
      settings: 'Settings',
      about: 'About',
      aboutDesc: 'DSH UI designer: sketch and edit interfaces in the right sidebar, with the agent alongside.',
      aboutHome: 'Project home',
      aboutRepo: 'GitHub repository',
      aboutSite: 'Personal site',
      aboutBili: 'Bilibili',
      aboutStar: 'If this plugin helps you, star the repo and follow the author.',
      aboutAuthor: 'By Syskuku',
      designImported: 'Design file imported',
      designImportFail: 'Could not import the design file',
      designImportReplace: 'Importing replaces the current design. Continue?',
      notDesignFile: 'Not a valid design file',
      brief: 'Design brief',
      briefDesc: 'Import or edit a requirements Markdown, then summarize and export the design brief.',
      briefImport: 'Import MD',
      briefAdd: 'Add requirement',
      briefGenerate: 'AI generate design.md',
      briefExport: 'Export design.md',
      briefSaveClose: 'Save and close',
      briefSave: 'Save',
      briefPreview: 'design.md preview',
      briefDesignTitle: 'design.md (design system)',
      briefDesignHint: 'Generated by AI from the requirements above; editable',
      briefGenerating: 'Sent to the agent; it will appear here when generated',
      briefNoDesign: 'No design.md yet. Generate it with AI or type it.',
      briefExportEmpty: 'No design.md yet. Generate or write it first.',
      designSynced: 'design.md synced to the conversation',
      briefPlaceholder: '# Requirements\n\n- Audience: …\n- Style: …\n- Must include: …',
      briefImported: 'Design brief imported',
      briefImportFail: 'Could not import the design brief',
      briefImportReplace: 'Importing replaces the current brief. Continue?',
      close: 'Close',
      saved: 'Saved',
      saving: 'Saving…',
      unsaved: 'Unsaved',
      remoteUpdate: 'The agent updated the design',
      loadRemote: 'Load',
      conflict: 'The design changed elsewhere',
      useMine: 'Keep mine',
      useTheirs: 'Load latest',
      presetReplace: 'This replaces the current design. Continue?',
      clear: 'Clear canvas',
      clearConfirm: 'Clear the canvas?',
      imageTooLarge: 'Image is too large (max 2 MB)',
      sendFirst: 'Write a question first',
      addLayer: 'Add screen',
      addScreen: 'Add screen',
      screens: 'Screens',
      shapeCount: 'shapes',
      count: '{n} layers',
      zoom: 'Zoom',
      noDoc: 'No design',
      fontFamily: 'Font',
      systemFonts: 'Installed system fonts',
      readSystemFonts: 'Read system fonts',
      readingFonts: 'Reading…',
      fontInputHint: 'Or type a font name, e.g. Source Han Sans SC',
      fontCustomOption: 'Custom font…',
      fontReadUnsupported: 'This browser cannot read system fonts; typing the name still works',
      fontReadFailed: 'Could not read system fonts',
      fontReadEmpty: 'No system fonts found; typing the name still works',
      fontReadDone: 'Read {n} system fonts',
      autoHeight: 'Auto height',
      minHeight: 'Min height',
    }

    const dictionaries = { zh: ZH, en: EN }

    const FONT_OPTIONS = [
      ['', '默认 / Default'],
      ['system-ui, -apple-system, "Segoe UI", sans-serif', '系统无衬线 / System sans'],
      ['"Microsoft YaHei", "PingFang SC", sans-serif', '微软雅黑 / 苹方'],
      ['"Noto Sans SC", sans-serif', '思源黑体 / Noto Sans SC'],
      ['"SimSun", serif', '宋体 / SimSun'],
      ['"KaiTi", serif', '楷体 / KaiTi'],
      ['Arial, sans-serif', 'Arial'],
      ['Georgia, serif', 'Georgia'],
      ['"Cascadia Code", Consolas, monospace', '等宽 / Monospace'],
    ]

    const FONT_WEIGHT_CACHE = { families: [], weights: {}, variable: {} }
    const COMMON_WEIGHTS = [100, 200, 300, 400, 500, 600, 700, 800, 900]

    function familyOfFontStack(stack) {
      const value = String(stack || '').trim()
      const first = value.split(',')[0].trim().replace(/^["']|["']$/g, '')
      return first
    }

    function weightsForFamily(stack) {
      const family = familyOfFontStack(stack)
      if (!family) return null
      const known = FONT_WEIGHT_CACHE.weights[family]
      if (!known || !known.length) return null
      return known
    }

    const SYSTEM_FONTS = { families: [], status: 'idle', listeners: new Set() }

    function notifyFonts() {
      for (const listener of SYSTEM_FONTS.listeners) listener()
    }

    async function loadSystemFonts(force = false) {
      if (!force && (SYSTEM_FONTS.status === 'loading' || SYSTEM_FONTS.status === 'ready')) return
      if (SYSTEM_FONTS.status === 'unsupported' && !force) return
      if (typeof window.queryLocalFonts !== 'function') {
        SYSTEM_FONTS.status = 'unsupported'
        notifyFonts()
        return
      }
      SYSTEM_FONTS.status = 'loading'
      notifyFonts()
      try {
        const fonts = await window.queryLocalFonts()
        SYSTEM_FONTS.fontData = fonts
        const families = [...new Set(fonts.map((font) => font.family).filter(Boolean))]
          .sort((left, right) => String(left).localeCompare(String(right), 'zh'))
        for (const font of fonts) {
          const family = font.family
          if (!family) continue
          const weight = Number(font.weight) || 400
          const bucket = FONT_WEIGHT_CACHE.weights[family] || (FONT_WEIGHT_CACHE.weights[family] = [])
          if (!bucket.includes(weight)) bucket.push(weight)
        }
        for (const family of Object.keys(FONT_WEIGHT_CACHE.weights)) {
          FONT_WEIGHT_CACHE.weights[family].sort((left, right) => left - right)
        }
        SYSTEM_FONTS.families = families
        SYSTEM_FONTS.status = 'ready'
      } catch {
        SYSTEM_FONTS.status = 'failed'
      }
      notifyFonts()
    }

    function useSystemFonts() {
      const [, force] = useState(0)
      useEffect(() => {
        const listener = () => force((value) => value + 1)
        SYSTEM_FONTS.listeners.add(listener)
        loadSystemFonts()
        return () => SYSTEM_FONTS.listeners.delete(listener)
      }, [])
      return SYSTEM_FONTS
    }

    function clone(value) {
      return value === undefined ? value : JSON.parse(JSON.stringify(value))
    }

    function clamp(value, min, max) {
      return Math.min(max, Math.max(min, value))
    }

    function newId(prefix) {
      return `${prefix}_${Math.random().toString(36).slice(2, 9)}`
    }

    function api(path, options) {
      const init = { credentials: 'same-origin', ...options }
      if (init.body && !init.headers) init.headers = { 'content-type': 'application/json' }
      return fetch(`${API}${path}`, init).then(async (response) => {
        const raw = await response.text()
        let data = null
        try { data = raw ? JSON.parse(raw) : null } catch { data = { message: raw } }
        if (!response.ok) {
          const error = new Error((data && data.message) || `HTTP ${response.status}`)
          error.status = response.status
          error.data = data
          throw error
        }
        return data
      })
    }

    function findNode(nodes, id, parent = null) {
      for (let index = 0; index < nodes.length; index += 1) {
        const node = nodes[index]
        if (node.id === id) return { node, parent, siblings: nodes, index }
        if (node.type === 'frame' || node.type === 'group') {
          const found = findNode(node.children, id, node)
          if (found) return found
        }
      }
      return undefined
    }

    function walk(nodes, visit, parent = null) {
      for (const node of nodes) {
        visit(node, parent)
        if (node.type === 'frame' || node.type === 'group') walk(node.children, visit, node)
      }
    }

    function absoluteMap(nodes) {
      const map = {}
      const visit = (list, ox, oy, parent) => {
        for (const node of list) {
          const abs = { x: ox + node.x, y: oy + node.y, w: node.w, h: node.h, node, parent }
          map[node.id] = abs
          if (node.type === 'frame' || node.type === 'group') visit(node.children, abs.x, abs.y, node)
        }
      }
      visit(nodes, 0, 0, null)
      return map
    }

    function absoluteOf(nodes, id) {
      return absoluteMap(nodes)[id]
    }

    function isContainer(node) {
      return Boolean(node) && (node.type === 'frame' || node.type === 'group')
    }

    /** Remove every id anywhere in the tree (frames and groups both recurse). */
    function removeNodesByIds(nodes, ids) {
      let changed = false
      for (let i = nodes.length - 1; i >= 0; i -= 1) {
        if (ids.has(nodes[i].id)) {
          nodes.splice(i, 1)
          changed = true
        } else if (isContainer(nodes[i]) && removeNodesByIds(nodes[i].children, ids)) {
          changed = true
        }
      }
      return changed
    }

    /** A group that lost all of its children would become an invisible trap; drop it. */
    function pruneEmptyGroups(nodes) {
      for (let i = nodes.length - 1; i >= 0; i -= 1) {
        const node = nodes[i]
        if (!isContainer(node)) continue
        pruneEmptyGroups(node.children)
        if (node.type === 'group' && node.children.length === 0) nodes.splice(i, 1)
      }
    }

    function collectIds(node, into = new Set()) {
      into.add(node.id)
      if (isContainer(node)) for (const child of node.children) collectIds(child, into)
      return into
    }

    /** Re-fit group bounds to their children without moving anything on screen. */
    function fitGroupsBottomUp(nodes) {
      for (const node of nodes) {
        if (!isContainer(node)) continue
        fitGroupsBottomUp(node.children)
        if (node.type !== 'group' || node.children.length === 0) continue
        let minX = Infinity
        let minY = Infinity
        let maxX = -Infinity
        let maxY = -Infinity
        for (const child of node.children) {
          minX = Math.min(minX, child.x)
          minY = Math.min(minY, child.y)
          maxX = Math.max(maxX, child.x + child.w)
          maxY = Math.max(maxY, child.y + child.h)
        }
        for (const child of node.children) {
          child.x -= minX
          child.y -= minY
        }
        node.x += minX
        node.y += minY
        node.w = Math.max(1, Math.round(maxX - minX))
        node.h = Math.max(1, Math.round(maxY - minY))
      }
    }

    /**
     * Move one node under another frame/group (or the canvas root when parentId is null),
     * keeping its on-screen position. Returns false when the move is impossible.
     */
    function reparentNode(nodes, id, parentId) {
      const found = findNode(nodes, id)
      if (!found) return false
      let target = null
      if (parentId) {
        target = findNode(nodes, parentId)
        if (!target || !isContainer(target.node)) return false
        if (parentId === id || collectIds(found.node).has(parentId)) return false
        if (found.parent && found.parent.id === parentId) return false
      } else if (!found.parent) {
        return false
      }
      const abs = absoluteOf(nodes, id)
      const parentAbs = target ? absoluteOf(nodes, parentId) : { x: 0, y: 0 }
      found.siblings.splice(found.index, 1)
      found.node.x = Math.round(abs.x - parentAbs.x)
      found.node.y = Math.round(abs.y - parentAbs.y)
      if (target) target.node.children.push(found.node)
      else nodes.push(found.node)
      return true
    }

    /**
     * Move a dropped layer relative to a target row:
     *  - 'inside': append to that frame/group's children (top of its stack)
     *  - 'before' / 'after': become a sibling right above / below the target row
     */
    function dropLayerNode(nodes, dragId, targetId, position) {
      if (!dragId || !targetId || dragId === targetId) return false
      const source = findNode(nodes, dragId)
      const target = findNode(nodes, targetId)
      if (!source || !target) return false
      if (collectIds(source.node).has(targetId)) return false
      if (position === 'inside') {
        if (!isContainer(target.node)) return false
        return reparentNode(nodes, dragId, targetId)
      }
      const targetParentId = target.parent ? target.parent.id : null
      if (targetParentId === dragId) return false
      const abs = absoluteOf(nodes, dragId)
      const parentAbs = target.parent ? absoluteOf(nodes, targetParentId) : { x: 0, y: 0 }
      source.siblings.splice(source.index, 1)
      const after = findNode(nodes, targetId)
      if (!after) return false
      // The layer panel lists the top-most layer first, and the array is drawn bottom → top.
      const at = after.index + (position === 'before' ? 1 : 0)
      source.node.x = Math.round(abs.x - parentAbs.x)
      source.node.y = Math.round(abs.y - parentAbs.y)
      after.siblings.splice(at, 0, source.node)
      return true
    }

    function visibleNodesInPaintOrder(nodes, out = []) {
      for (const node of nodes) {
        if (node.visible === false) continue
        out.push(node)
        if (isContainer(node)) visibleNodesInPaintOrder(node.children, out)
      }
      return out
    }

    /** The component under a canvas point: top-most, deepest visible layer. */
    function nodeAtPoint(nodes, point) {
      const map = absoluteMap(nodes)
      const ordered = visibleNodesInPaintOrder(nodes)
      for (let i = ordered.length - 1; i >= 0; i -= 1) {
        const node = ordered[i]
        const box = map[node.id]
        if (!box) continue
        if (point.x >= box.x && point.x <= box.x + box.w && point.y >= box.y && point.y <= box.y + box.h) return node
      }
      return null
    }

    /** The comment target: the component itself plus its direct parent component. */
    function componentTargetAt(nodes, point) {
      const node = nodeAtPoint(nodes, point)
      if (!node) return { nodeId: '', nodeName: '', parentId: '', parentName: '' }
      const found = findNode(nodes, node.id)
      const parent = found ? found.parent : null
      return {
        nodeId: node.id,
        nodeName: node.name || node.id,
        parentId: parent ? parent.id : '',
        parentName: parent ? (parent.name || parent.id) : '',
      }
    }

    /** Is `id` a descendant of `ancestorId`? */
    function isDescendantOf(nodes, id, ancestorId) {
      let found = findNode(nodes, id)
      while (found && found.parent) {
        if (found.parent.id === ancestorId) return true
        found = findNode(nodes, found.parent.id)
      }
      return false
    }

    function topLevelAncestorOf(nodes, id) {
      let found = findNode(nodes, id)
      if (!found) return null
      let cursor = found.node
      while (found.parent) {
        cursor = found.parent
        found = findNode(nodes, cursor.id)
      }
      return cursor
    }

    /**
     * Figma-like drill-down: outside a scope hover/click picks the top-level object;
     * once a frame/group is selected its scope becomes that container, so the next
     * click picks a direct child of it. Selecting a container child enters it again.
     */
    function scopedTargetOf(nodes, hitId, scopeId) {
      if (!hitId) return null
      const hit = findNode(nodes, hitId)
      if (!hit) return null
      if (scopeId && scopeId !== hitId) {
        const scope = findNode(nodes, scopeId)
        if (scope && isContainer(scope.node) && isDescendantOf(nodes, hitId, scopeId)) {
          let cursor = hit.node
          let found = hit
          while (found.parent && found.parent.id !== scopeId) {
            cursor = found.parent
            found = findNode(nodes, cursor.id)
            if (!found) break
          }
          if (found && found.parent && found.parent.id === scopeId) return cursor
        }
      } else if (scopeId && scopeId === hitId) {
        return hit.node
      }
      return topLevelAncestorOf(nodes, hitId)
    }

    function scopedTargetAtPoint(nodes, point, scopeId) {
      const hit = nodeAtPoint(nodes, point)
      if (!hit) return null
      return scopedTargetOf(nodes, hit.id, scopeId)
    }

    function docBBox(doc) {
      if (!doc || !doc.nodes.length) return null
      let minX = Infinity
      let minY = Infinity
      let maxX = -Infinity
      let maxY = -Infinity
      for (const node of doc.nodes) {
        minX = Math.min(minX, node.x)
        minY = Math.min(minY, node.y)
        maxX = Math.max(maxX, node.x + node.w)
        maxY = Math.max(maxY, node.y + node.h)
      }
      return { x: minX, y: minY, w: Math.max(1, maxX - minX), h: Math.max(1, maxY - minY) }
    }

    function ensurePages(doc) {
      if (!Array.isArray(doc.pages) || doc.pages.length === 0) {
        doc.pages = [{ id: newId('page'), name: '页面 1', nodes: Array.isArray(doc.nodes) ? doc.nodes : [] }]
      }
      if (!doc.pages.some((page) => page.id === doc.activePageId)) doc.activePageId = doc.pages[0].id
      return doc.pages
    }

    function syncActivePage(doc) {
      const pages = ensurePages(doc)
      const page = pages.find((item) => item.id === doc.activePageId)
      if (page) page.nodes = doc.nodes
      return doc
    }

    function reflowFrames(doc) {
      const visit = (node) => {
        if (node.type !== 'frame' && node.type !== 'group') return
        for (const child of node.children) visit(child)
        if (node.type === 'frame' && node.autoHeight) {
          const bottom = node.children.reduce((max, child) => Math.max(max, child.y + child.h), 0)
          node.h = Math.max(1, Math.round(Math.max(node.minHeight || 0, bottom)))
        }
      }
      for (const node of doc.nodes) visit(node)
    }

    function defaultNode(type, x, y) {
      const base = {
        id: newId(type),
        type,
        name: { frame: '画板', rect: '矩形', ellipse: '椭圆', text: '文本', image: '图片' }[type] || '图层',
        x: Math.round(x),
        y: Math.round(y),
        w: type === 'text' ? 220 : type === 'ellipse' ? 120 : type === 'frame' ? 320 : 160,
        h: type === 'text' ? 44 : type === 'ellipse' ? 120 : type === 'frame' ? 240 : 120,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
      }
      if (type === 'frame') Object.assign(base, { fill: '#ffffff', radius: 12, clip: true, shadow: false, children: [] })
      if (type === 'rect') Object.assign(base, { fill: '#d7dce5', radius: 8, stroke: '', strokeWidth: 1, shadow: false })
      if (type === 'ellipse') Object.assign(base, { fill: '#d7dce5', stroke: '', strokeWidth: 1 })
      if (type === 'text') Object.assign(base, { text: '文本', fontFamily: '', fontSize: 16, fontWeight: 400, lineHeight: 1.4, color: '#1f2328', align: 'left', valign: 'top' })
      if (type === 'image') Object.assign(base, { src: '', fit: 'cover', radius: 0 })
      return base
    }

    function createPreset(preset) {
      const config = {
        desktop: [1440, 900, '桌面 1'],
        mobile: [390, 844, '手机 1'],
        tablet: [768, 1024, '平板 1'],
        square: [800, 800, '画板 1'],
      }[preset] || [1440, 900, '桌面 1']
      const [w, h, name] = config
      return {
        schema: 1,
        version: 1,
        title: '未命名设计',
        canvas: { background: '#eef0f3' },
        nodes: [{
          id: newId('frame'), type: 'frame', name, x: 0, y: 0, w, h,
          rotation: 0, opacity: 1, visible: true, locked: false,
          fill: '#ffffff', radius: 16, clip: true, shadow: false,
          autoHeight: preset === 'mobile', minHeight: preset === 'mobile' ? h : 0,
          children: [],
        }],
      }
    }

    function normalizeHex(value, fallback) {
      if (typeof value !== 'string') return fallback
      const v = value.trim()
      if (/^#[0-9a-f]{6}$/i.test(v)) return v
      if (/^#[0-9a-f]{3}$/i.test(v)) return `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}`
      return fallback || '#000000'
    }

    function fontStack(name) {
      const value = String(name || '').trim()
      if (!value) return ''
      if (/[,"]/.test(value)) return value
      return `"${value}", sans-serif`
    }

    function isEditable(target) {
      if (!target) return false
      const tag = target.tagName
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
    }

    /** A fill that should export/render as fully transparent. */
    function isTransparentFill(value) {
      const v = String(value ?? '').trim().toLowerCase()
      if (v === 'transparent' || v === 'none') return true
      if (/^#[0-9a-f]{8}$/.test(v)) return v.slice(7) === '00'
      if (/^#[0-9a-f]{4}$/.test(v)) return v.endsWith('0')
      const rgba = /^rgba?\(([^)]+)\)$/.exec(v)
      if (rgba) {
        const parts = rgba[1].split(/[,\s/]+/).filter(Boolean)
        if (parts.length === 4 && Number(parts[3]) === 0) return true
      }
      return false
    }

    function escapeXml(value) {
      return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
    }

    function docToSvg(doc) {
      const box = docBBox(doc) || { x: 0, y: 0, w: 800, h: 600 }
      const pad = 24
      const width = Math.ceil(box.w + pad * 2)
      const height = Math.ceil(box.h + pad * 2)
      const parts = [
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${box.x - pad} ${box.y - pad} ${width} ${height}">`,
      ]
      let clipIndex = 0
      const render = (node, ox, oy) => {
        if (!node.visible) return
        const opacity = node.opacity ?? 1
        const transform = `translate(${ox + node.x} ${oy + node.y})${node.rotation ? ` rotate(${node.rotation} ${node.w / 2} ${node.h / 2})` : ''}`
        const open = `<g transform="${transform}"${opacity < 1 ? ` opacity="${opacity}"` : ''}>`
        if (node.type === 'frame') {
          parts.push(open)
          if (!isTransparentFill(node.fill)) {
            parts.push(`<rect x="0" y="0" width="${node.w}" height="${node.h}" rx="${node.radius || 0}" fill="${escapeXml(node.fill || '#ffffff')}"/>`)
          }
          const clip = node.clip === false ? '' : ` clip-path="url(#clip${clipIndex})"`
          if (node.clip !== false) {
            parts.push(`<defs><clipPath id="clip${clipIndex}"><rect x="0" y="0" width="${node.w}" height="${node.h}" rx="${node.radius || 0}"/></clipPath></defs>`)
            clipIndex += 1
          }
          parts.push(`<g${clip}>`)
          for (const child of node.children) render(child, 0, 0)
          parts.push('</g></g>')
        } else if (node.type === 'group') {
          parts.push(open)
          for (const child of node.children) render(child, 0, 0)
          parts.push('</g>')
        } else if (node.type === 'text') {
          parts.push(open)
          const lines = String(node.text || '').split('\n')
          const anchor = node.align === 'center' ? 'middle' : node.align === 'right' ? 'end' : 'start'
          const x = node.align === 'center' ? node.w / 2 : node.align === 'right' ? node.w : 0
          let y = node.fontSize
          if (node.valign === 'middle') y = (node.h - lines.length * node.fontSize * (node.lineHeight || 1.4)) / 2 + node.fontSize
          if (node.valign === 'bottom') y = node.h - (lines.length - 1) * node.fontSize * (node.lineHeight || 1.4)
          parts.push(`<text x="${x}" y="${y}" font-family="${escapeXml(node.fontFamily || 'system-ui, -apple-system, \'Segoe UI\', sans-serif')}" font-size="${node.fontSize || 16}" font-weight="${node.fontWeight || 400}" fill="${escapeXml(node.color || '#1f2328')}" text-anchor="${anchor}">`)
          lines.forEach((line, index) => parts.push(`<tspan x="${x}" dy="${index === 0 ? 0 : (node.fontSize || 16) * (node.lineHeight || 1.4)}">${escapeXml(line)}</tspan>`))
          parts.push('</text></g>')
        } else if (node.type === 'ellipse') {
          parts.push(open)
          const fill = isTransparentFill(node.fill) ? 'none' : escapeXml(node.fill || '#d7dce5')
          parts.push(`<ellipse cx="${node.w / 2}" cy="${node.h / 2}" rx="${node.w / 2}" ry="${node.h / 2}" fill="${fill}"${node.stroke ? ` stroke="${escapeXml(node.stroke)}" stroke-width="${node.strokeWidth || 1}"` : ''}/>`)
          parts.push('</g>')
        } else if (node.type === 'image') {
          parts.push(open)
          const fit = node.fit === 'contain' ? 'xMidYMid meet' : node.fit === 'fill' ? 'none' : 'xMidYMid slice'
          parts.push(`<image x="0" y="0" width="${node.w}" height="${node.h}" href="${escapeXml(node.src || '')}" preserveAspectRatio="${fit}"/>`)
          parts.push('</g>')
        } else {
          parts.push(open)
          const fill = isTransparentFill(node.fill) ? 'none' : escapeXml(node.fill || '#d7dce5')
          parts.push(`<rect x="0" y="0" width="${node.w}" height="${node.h}" rx="${node.radius || 0}" fill="${fill}"${node.stroke ? ` stroke="${escapeXml(node.stroke)}" stroke-width="${node.strokeWidth || 1}"` : ''}/>`)
          parts.push('</g>')
        }
      }
      for (const node of doc.nodes) render(node, 0, 0)
      parts.push('</svg>')
      return parts.join('')
    }

    function escapeHtml(value) {
      return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
    }

    function docToHtml(doc) {
      const box = docBBox(doc) || { x: 0, y: 0, w: 800, h: 600 }
      const pad = 40
      const width = Math.ceil(box.w + pad * 2)
      const height = Math.ceil(box.h + pad * 2)
      const render = (node, ox, oy) => {
        if (!node.visible) return ''
        const left = ox + node.x - box.x + pad
        const top = oy + node.y - box.y + pad
        let style = `position:absolute;left:${left}px;top:${top}px;width:${node.w}px;height:${node.h}px;box-sizing:border-box;`
        if ((node.opacity ?? 1) < 1) style += `opacity:${node.opacity};`
        if (node.rotation) style += `transform:rotate(${node.rotation}deg);`
        let inner = ''
        if (node.type === 'frame') {
          if (!isTransparentFill(node.fill)) style += `background:${node.fill || '#fff'};`
          style += `border-radius:${node.radius || 0}px;overflow:${node.clip === false ? 'visible' : 'hidden'};`
          if (node.shadow) style += 'box-shadow:0 12px 30px rgba(15,23,42,.12);'
          // Children are absolute-positioned inside this node's div, so their coordinates
          // are local to the parent — no canvas padding / bbox origin may leak in.
          inner = node.children.map((child) => render(child, box.x - pad, box.y - pad)).join('')
        } else if (node.type === 'group') {
          inner = node.children.map((child) => render(child, box.x - pad, box.y - pad)).join('')
        } else if (node.type === 'text') {
          const justify = node.valign === 'middle' ? 'center' : node.valign === 'bottom' ? 'flex-end' : 'flex-start'
          style += `color:${node.color || '#1f2328'};font-family:${escapeHtml(node.fontFamily || 'system-ui, -apple-system, "Segoe UI", sans-serif')};font-size:${node.fontSize || 16}px;font-weight:${node.fontWeight || 400};line-height:${node.lineHeight || 1.4};text-align:${node.align || 'left'};display:flex;flex-direction:column;justify-content:${justify};white-space:pre-wrap;word-break:break-word;`
          inner = `<div style="width:100%">${escapeHtml(node.text || ' ')}</div>`
        } else if (node.type === 'image') {
          style += `overflow:hidden;border-radius:${node.radius || 0}px;`
          if (node.src) inner = `<img src="${escapeHtml(node.src)}" style="display:block;width:100%;height:100%;object-fit:${node.fit || 'cover'};">`
        } else if (node.type === 'ellipse') {
          if (!isTransparentFill(node.fill)) style += `background:${node.fill || '#d7dce5'};`
          style += 'border-radius:50%;'
          if (node.stroke) style += `border:${node.strokeWidth || 1}px solid ${node.stroke};`
        } else {
          if (!isTransparentFill(node.fill)) style += `background:${node.fill || '#d7dce5'};`
          style += `border-radius:${node.radius || 0}px;`
          if (node.stroke) style += `border:${node.strokeWidth || 1}px solid ${node.stroke};`
          if (node.shadow) style += 'box-shadow:0 8px 22px rgba(15,23,42,.12);'
        }
        return `<div style="${style}">${inner}</div>`
      }
      const nodes = doc.nodes.map((node) => render(node, 0, 0)).join('')
      return [
        '<!doctype html>',
        '<html lang="zh-CN">',
        '<head>',
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1">',
        `<title>${escapeHtml(doc.title || 'Design')}</title>`,
        '<style>',
        'html,body{margin:0;padding:0;}',
        'body{min-height:100vh;overflow-x:hidden;overflow-y:auto;background:#e9edf2;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased;}',
        `.canvas{position:relative;width:${width}px;height:${height}px;margin:24px auto;background:${escapeHtml(doc.canvas.background || '#eef0f3')};}`,
        '.canvas img{display:block;}',
        '</style>',
        '</head>',
        '<body>',
        '<div class="canvas">',
        nodes,
        '</div>',
        '<script>',
        '(function () {',
        '  var canvas = document.querySelector(".canvas");',
        '  function fit() {',
        '    canvas.style.transform = "";',
        '    canvas.style.marginLeft = "";',
        '    var available = Math.max(280, window.innerWidth - 24);',
        '    var scale = Math.min(1, available / canvas.offsetWidth);',
        '    if (scale < 0.999) {',
        '      canvas.style.transformOrigin = "top left";',
        '      canvas.style.transform = "scale(" + scale + ")";',
        '      canvas.style.marginLeft = "12px";',
        '    }',
        '  }',
        '  fit();',
        '  window.addEventListener("resize", fit);',
        '})();',
        '</script>',
        '</body>',
        '</html>',
      ].join('')
    }

    let CRC_TABLE = null
    function crc32(bytes) {
      if (CRC_TABLE === null) {
        CRC_TABLE = new Uint32Array(256)
        for (let index = 0; index < 256; index += 1) {
          let value = index
          for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
          CRC_TABLE[index] = value >>> 0
        }
      }
      let crc = 0xffffffff
      for (let index = 0; index < bytes.length; index += 1) crc = CRC_TABLE[(crc ^ bytes[index]) & 0xff] ^ (crc >>> 8)
      return (crc ^ 0xffffffff) >>> 0
    }

    function zipStore(files) {
      const encoder = new TextEncoder()
      const local = []
      const central = []
      let offset = 0
      const dosTime = 0
      const dosDate = 0x21
      for (const file of files) {
        const name = encoder.encode(file.name)
        const data = typeof file.data === 'string' ? encoder.encode(file.data) : file.data
        const checksum = crc32(data)
        const header = new Uint8Array(30 + name.length)
        const view = new DataView(header.buffer)
        view.setUint32(0, 0x04034b50, true)
        view.setUint16(4, 20, true)
        view.setUint16(6, 0x0800, true)
        view.setUint16(8, 0, true)
        view.setUint16(10, dosTime, true)
        view.setUint16(12, dosDate, true)
        view.setUint32(14, checksum, true)
        view.setUint32(18, data.length, true)
        view.setUint32(22, data.length, true)
        view.setUint16(26, name.length, true)
        view.setUint16(28, 0, true)
        header.set(name, 30)
        local.push(header, data)
        central.push({ name, checksum, size: data.length, offset })
        offset += header.length + data.length
      }
      const directory = []
      let directorySize = 0
      for (const entry of central) {
        const header = new Uint8Array(46 + entry.name.length)
        const view = new DataView(header.buffer)
        view.setUint32(0, 0x02014b50, true)
        view.setUint16(4, 20, true)
        view.setUint16(6, 20, true)
        view.setUint16(8, 0x0800, true)
        view.setUint16(10, 0, true)
        view.setUint16(12, dosTime, true)
        view.setUint16(14, dosDate, true)
        view.setUint32(16, entry.checksum, true)
        view.setUint32(20, entry.size, true)
        view.setUint32(24, entry.size, true)
        view.setUint16(28, entry.name.length, true)
        view.setUint16(30, 0, true)
        view.setUint16(32, 0, true)
        view.setUint16(34, 0, true)
        view.setUint16(36, 0, true)
        view.setUint32(38, 0, true)
        view.setUint32(42, entry.offset, true)
        header.set(entry.name, 46)
        directory.push(header)
        directorySize += header.length
      }
      const end = new Uint8Array(22)
      const endView = new DataView(end.buffer)
      endView.setUint32(0, 0x06054b50, true)
      endView.setUint16(4, 0, true)
      endView.setUint16(6, 0, true)
      endView.setUint16(8, central.length, true)
      endView.setUint16(10, central.length, true)
      endView.setUint32(12, directorySize, true)
      endView.setUint32(16, offset, true)
      endView.setUint16(20, 0, true)
      return new Blob([...local, ...directory, end], { type: 'application/zip' })
    }

    /** Build a minimal PDF: one page per JPEG image (DCTDecode), rasterized at export time. */
    function pdfFromJpegPages(pages) {
      if (!Array.isArray(pages) || pages.length === 0) throw new Error('pdf needs at least one page')
      const encoder = new TextEncoder()
      const total = 2 + pages.length * 3
      const offsets = new Array(total + 1).fill(0)
      const parts = []
      let length = 0
      const write = (chunk) => {
        const bytes = typeof chunk === 'string' ? encoder.encode(chunk) : chunk
        parts.push(bytes)
        length += bytes.length
      }
      const writeObject = (id, chunks) => {
        offsets[id] = length
        write(`${id} 0 obj\n`)
        for (const chunk of chunks) write(chunk)
        write('\nendobj\n')
      }
      write('%PDF-1.4\n')
      writeObject(1, ['<< /Type /Catalog /Pages 2 0 R >>'])
      const kids = pages.map((_, index) => `${3 + index * 3} 0 R`)
      writeObject(2, [`<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${pages.length} >>`])
      pages.forEach((page, index) => {
        const pageId = 3 + index * 3
        const contentId = pageId + 1
        const imageId = pageId + 2
        const commands = encoder.encode(`q\n${page.pageWidth} 0 0 ${page.pageHeight} 0 0 cm\n/Im0 Do\nQ\n`)
        writeObject(pageId, [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${page.pageWidth} ${page.pageHeight}] /Resources << /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>`])
        writeObject(contentId, [`<< /Length ${commands.length} >>\nstream\n`, commands, '\nendstream'])
        writeObject(imageId, [`<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpeg.length} >>\nstream\n`, page.jpeg, '\nendstream'])
      })
      const xrefOffset = length
      let xref = `xref\n0 ${total + 1}\n0000000000 65535 f \n`
      for (let id = 1; id <= total; id += 1) {
        xref += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`
      }
      write(xref)
      write(`trailer\n<< /Size ${total + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`)
      const output = new Uint8Array(length)
      let cursor = 0
      for (const part of parts) { output.set(part, cursor); cursor += part.length }
      return output
    }

    /** Rasterize a document's SVG rendering into a JPEG page (white paper background). */
    function rasterizeDocToJpeg(doc, scale = 1.5) {
      return new Promise((resolve, reject) => {
        const svg = docToSvg(doc)
        const box = docBBox(doc) || { x: 0, y: 0, w: 800, h: 600 }
        const width = Math.max(1, Math.ceil((box.w + 48) * scale))
        const height = Math.max(1, Math.ceil((box.h + 48) * scale))
        const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
        const image = new Image()
        image.onload = () => {
          try {
            const canvas = document.createElement('canvas')
            canvas.width = width
            canvas.height = height
            const context = canvas.getContext('2d')
            if (!context) throw new Error('canvas unavailable')
            context.fillStyle = '#ffffff'
            context.fillRect(0, 0, width, height)
            context.drawImage(image, 0, 0, width, height)
            URL.revokeObjectURL(url)
            const dataUrl = canvas.toDataURL('image/jpeg', 0.92)
            const jpeg = bytesFromBase64(dataUrl.slice(dataUrl.indexOf(',') + 1))
            resolve({
              jpeg, width, height,
              pageWidth: Math.round((box.w + 48) * 0.75 * 100) / 100,
              pageHeight: Math.round((box.h + 48) * 0.75 * 100) / 100,
            })
          } catch (error) {
            URL.revokeObjectURL(url)
            reject(error)
          }
        }
        image.onerror = () => {
          URL.revokeObjectURL(url)
          reject(new Error('svg raster failed'))
        }
        image.src = url
      })
    }

    const DESIGN_FORMAT = 'dsh-design'

    function encodeDesignFile(doc) {
      return JSON.stringify({
        format: DESIGN_FORMAT,
        schema: 1,
        app: 'dsh-design-studio',
        exportedAt: new Date().toISOString(),
        doc,
      }, null, 2)
    }

    function decodeDesignFile(text) {
      let parsed
      try {
        parsed = JSON.parse(text)
      } catch {
        throw new Error('not-json')
      }
      const doc = parsed && parsed.format === DESIGN_FORMAT ? parsed.doc : parsed
      if (!doc || typeof doc !== 'object' || !Array.isArray(doc.nodes)) throw new Error('invalid-design')
      return doc
    }

    /* ---- .syskukudesign：未压缩 ZIP 容器，内容拆成多个文件，图片和字体放在里面 ---- */
    const SYSKUKU_DESIGN_FORMAT = 'syskukudesign'
    const SYSKUKU_MANIFEST = 'syskukudesign.json'
    const SYSKUKU_DOCUMENT = 'design.json'

    function bytesFromBase64(value) {
      const binary = atob(String(value || '').replace(/\s+/g, ''))
      const bytes = new Uint8Array(binary.length)
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
      return bytes
    }

    function dataUrlFromBytes(bytes, mime) {
      let binary = ''
      const chunk = 0x8000
      for (let i = 0; i < bytes.length; i += chunk) {
        binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk))
      }
      return `data:${mime || 'application/octet-stream'};base64,${btoa(binary)}`
    }

    function extensionForMime(mime) {
      const value = String(mime || '').toLowerCase()
      if (value.includes('svg')) return 'svg'
      if (value.includes('jpeg') || value.includes('jpg')) return 'jpg'
      if (value.includes('webp')) return 'webp'
      if (value.includes('gif')) return 'gif'
      if (value.includes('bmp')) return 'bmp'
      if (value.includes('woff2')) return 'woff2'
      if (value.includes('woff')) return 'woff'
      if (value.includes('otf')) return 'otf'
      if (value.includes('ttf')) return 'ttf'
      if (value.includes('collection')) return 'ttc'
      if (value.startsWith('image/')) return value.slice(6).replace(/[^a-z0-9]/g, '') || 'png'
      return 'png'
    }

    function fontExtension(bytes, mime) {
      const tag = String.fromCharCode(...bytes.slice(0, 4))
      if (tag === 'wOF2') return 'woff2'
      if (tag === 'wOFF') return 'woff'
      if (tag === 'OTTO') return 'otf'
      if (tag === 'ttcf') return 'ttc'
      const fromMime = extensionForMime(mime)
      if (['woff2', 'woff', 'otf', 'ttf', 'ttc'].includes(fromMime)) return fromMime
      return 'ttf'
    }

    function safeFilePart(value, fallback) {
      return String(value || '').replace(/[\\/:*?"<>|\s]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || fallback
    }

    /** Replace base64 image data URLs with files under assets/images/. */
    function splitImagesIntoFiles(doc) {
      const files = []
      const assets = []
      let count = 0
      const visit = (nodes) => {
        for (const node of nodes) {
          if (node.type === 'image' && typeof node.src === 'string') {
            const match = /^data:([^;,]+);base64,(.+)$/is.exec(node.src)
            if (match) {
              count += 1
              const mime = match[1].toLowerCase()
              const path = `assets/images/img-${String(count).padStart(2, '0')}.${extensionForMime(mime)}`
              files.push({ name: path, data: bytesFromBase64(match[2]) })
              assets.push({ path, mime, nodeId: node.id })
              node.src = path
            }
          }
          if (Array.isArray(node.children)) visit(node.children)
        }
      }
      visit(doc.nodes || [])
      return { files, assets }
    }

    function usedFontFamilies(doc) {
      const used = new Map()
      const visit = (nodes) => {
        for (const node of nodes) {
          if (node.type === 'text') {
            const family = familyOfFontStack(node.fontFamily)
            if (family && !['system-ui', '-apple-system', 'sans-serif', 'serif', 'monospace'].includes(family.toLowerCase())) {
              const key = family.toLowerCase()
              const entry = used.get(key) || { family, weights: new Set() }
              entry.weights.add(Number(node.fontWeight) || 400)
              used.set(key, entry)
            }
          }
          if (Array.isArray(node.children)) visit(node.children)
        }
      }
      visit(doc.nodes || [])
      return used
    }

    /** Collect local (or previously embedded) font files for the families used by the document. */
    async function collectDesignFonts(doc, extraFonts = []) {
      const used = usedFontFamilies(doc)
      if (!used.size) return { files: [], fonts: [] }
      let localFonts = Array.isArray(SYSTEM_FONTS.fontData) ? SYSTEM_FONTS.fontData : []
      if (!localFonts.length && typeof window !== 'undefined' && typeof window.queryLocalFonts === 'function') {
        try {
          localFonts = await window.queryLocalFonts()
          SYSTEM_FONTS.fontData = localFonts
        } catch { localFonts = [] }
      }
      const files = []
      const fonts = []
      const names = new Set()
      for (const entry of used.values()) {
        const candidates = [...localFonts, ...extraFonts].filter((font) => font && String(font.family || '').toLowerCase() === entry.family.toLowerCase())
        const picked = new Set()
        for (const weight of entry.weights) {
          const ranked = candidates.slice().sort((a, b) => Math.abs((Number(a.weight) || 400) - weight) - Math.abs((Number(b.weight) || 400) - weight))
          const font = ranked.find((candidate) => !picked.has(candidate))
          if (!font) continue
          picked.add(font)
          let bytes = font.bytes
          let mime = font.mime || font.type || 'font/ttf'
          if (!bytes && typeof font.blob === 'function') {
            try {
              const blob = await font.blob()
              bytes = new Uint8Array(await blob.arrayBuffer())
              mime = blob.type || mime
            } catch { bytes = undefined }
          }
          if (!bytes || !bytes.length) continue
          const ext = fontExtension(bytes, mime)
          let path = `fonts/${safeFilePart(font.family || entry.family, 'font')}/${safeFilePart(font.postscriptName || font.fullName || `${font.family}-${font.weight || weight}`, 'font')}.${ext}`
          let n = 1
          while (names.has(path)) { n += 1; path = path.replace(/\.([a-z0-9]+)$/i, `-${n}.$1`) }
          names.add(path)
          files.push({ name: path, data: bytes })
          fonts.push({
            family: font.family || entry.family,
            weight: Number(font.weight) || weight,
            style: font.style || 'normal',
            fullName: font.fullName || '',
            postscriptName: font.postscriptName || '',
            file: path,
            mime,
          })
        }
      }
      return { files, fonts }
    }

    /** Build the new .syskukudesign archive (uncompressed zip). */
    async function buildSyskukuDesignArchive(doc, options = {}) {
      const copy = JSON.parse(JSON.stringify(doc))
      const { files: imageFiles, assets } = splitImagesIntoFiles(copy)
      let fontFiles = []
      let fonts = []
      if (options.includeFonts) {
        const collected = await collectDesignFonts(copy, options.extraFonts || [])
        fontFiles = collected.files
        fonts = collected.fonts
      }
      const manifest = {
        format: SYSKUKU_DESIGN_FORMAT,
        schema: 1,
        app: 'dsh-design-studio',
        exportedAt: new Date().toISOString(),
        compression: 'store',
        includesFonts: fonts.length > 0,
        document: SYSKUKU_DOCUMENT,
        assets,
        fonts,
      }
      return zipStore([
        { name: SYSKUKU_MANIFEST, data: JSON.stringify(manifest, null, 2) },
        { name: SYSKUKU_DOCUMENT, data: JSON.stringify(copy, null, 2) },
        ...imageFiles,
        ...fontFiles,
      ])
    }

    /** Read a store-only zip into a Map of name → Uint8Array. */
    function unzipStore(input) {
      const bytes = input instanceof Uint8Array ? input : new Uint8Array(input)
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
      let eocd = -1
      for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 22 - 65535); i -= 1) {
        if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break }
      }
      if (eocd < 0) throw new Error('not-zip')
      const count = view.getUint16(eocd + 10, true)
      const directoryOffset = view.getUint32(eocd + 16, true)
      const decoder = new TextDecoder()
      const entries = new Map()
      let position = directoryOffset
      for (let index = 0; index < count; index += 1) {
        if (view.getUint32(position, true) !== 0x02014b50) throw new Error('not-zip')
        const method = view.getUint16(position + 10, true)
        const size = view.getUint32(position + 20, true)
        const nameLength = view.getUint16(position + 28, true)
        const extraLength = view.getUint16(position + 30, true)
        const commentLength = view.getUint16(position + 32, true)
        const localOffset = view.getUint32(position + 42, true)
        const name = decoder.decode(bytes.subarray(position + 46, position + 46 + nameLength))
        if (method !== 0) throw new Error('unsupported-compression')
        if (view.getUint32(localOffset, true) !== 0x04034b50) throw new Error('not-zip')
        const localNameLength = view.getUint16(localOffset + 26, true)
        const localExtraLength = view.getUint16(localOffset + 28, true)
        const start = localOffset + 30 + localNameLength + localExtraLength
        entries.set(name, bytes.slice(start, start + size))
        position += 46 + nameLength + extraLength + commentLength
      }
      return entries
    }

    async function unpackSyskukuDesignArchive(input) {
      const entries = unzipStore(input)
      const decoder = new TextDecoder()
      const manifestBytes = entries.get(SYSKUKU_MANIFEST)
      if (!manifestBytes) throw new Error('invalid-design')
      let manifest
      try { manifest = JSON.parse(decoder.decode(manifestBytes)) } catch { throw new Error('invalid-design') }
      if (!manifest || manifest.format !== SYSKUKU_DESIGN_FORMAT) throw new Error('invalid-design')
      const documentBytes = entries.get(manifest.document || SYSKUKU_DOCUMENT)
      if (!documentBytes) throw new Error('invalid-design')
      let doc
      try { doc = JSON.parse(decoder.decode(documentBytes)) } catch { throw new Error('invalid-design') }
      if (!doc || typeof doc !== 'object' || !Array.isArray(doc.nodes)) throw new Error('invalid-design')
      const assetByPath = new Map((manifest.assets || []).map((asset) => [asset.path, asset]))
      const restore = (nodes) => {
        for (const node of nodes) {
          if (node.type === 'image' && typeof node.src === 'string') {
            const data = entries.get(node.src)
            if (data) {
              const asset = assetByPath.get(node.src)
              const mime = asset && asset.mime ? asset.mime : 'image/png'
              node.src = dataUrlFromBytes(data, mime)
            }
          }
          if (Array.isArray(node.children)) restore(node.children)
        }
      }
      restore(doc.nodes)
      const embeddedFonts = []
      for (const font of Array.isArray(manifest.fonts) ? manifest.fonts : []) {
        const data = entries.get(font.file)
        if (!data) continue
        embeddedFonts.push({ ...font, bytes: data })
      }
      return { doc, embeddedFonts, manifest }
    }

    function registerEmbeddedFonts(fonts) {
      if (!Array.isArray(fonts) || !fonts.length) return
      if (typeof FontFace === 'undefined' || typeof document === 'undefined' || !document.fonts) return
      for (const font of fonts) {
        try {
          const face = new FontFace(font.family, font.bytes.slice(), {
            weight: String(font.weight || 400),
            style: font.style || 'normal',
          })
          face.load().then((loaded) => { document.fonts.add(loaded) }).catch(() => {})
        } catch { /* ignore fonts the browser cannot parse */ }
      }
    }

    function summaryMarkdown(doc, briefText) {
      const brief = typeof briefText === 'string' ? briefText : (doc.brief && doc.brief.text) || ''
      const frames = doc.nodes.filter((node) => node.type === 'frame')
      const counts = { frame: 0, rect: 0, ellipse: 0, text: 0, image: 0, total: 0 }
      const texts = []
      const colors = new Set()
      const visit = (nodes) => {
        for (const node of nodes) {
          counts[node.type] = (counts[node.type] || 0) + 1
          counts.total += 1
          if (node.type === 'text' && node.text) texts.push(String(node.text).replace(/\s+/g, ' ').trim())
          for (const value of [node.fill, node.color, node.stroke]) {
            if (typeof value === 'string' && value.startsWith('#')) colors.add(value)
          }
          if (node.type === 'frame' || node.type === 'group') visit(node.children)
        }
      }
      visit(doc.nodes)
      const requirementLines = brief.split('\n').map((line) => line.trim()).filter(Boolean)
      const bullets = requirementLines
        .filter((line) => /^([-*+]|\d+[.)])\s+/.test(line))
        .map((line) => line.replace(/^([-*+]|\d+[.)])\s+/, '').trim())
      const points = []
      points.push(`- 界面：${frames.length} 个${frames.length ? `（${frames.map((frame) => `${frame.name} ${frame.w}×${frame.h}`).join('、')}）` : ''}`)
      points.push(`- 图层：${counts.total} 个（文本 ${counts.text}、图片 ${counts.image}、形状 ${counts.rect + counts.ellipse}）`)
      const autoFrames = frames.filter((frame) => frame.autoHeight)
      if (autoFrames.length) {
        points.push(`- 自动高度：${autoFrames.map((frame) => frame.name).join('、')} 会随内容向下增长`)
      }
      if (bullets.length) {
        points.push(`- 需求条目：${bullets.length} 条；${bullets.slice(0, 3).join('；')}${bullets.length > 3 ? '…' : ''}`)
      }
      if (texts.length) points.push(`- 关键文案：${texts.slice(0, 5).join(' / ')}${texts.length > 5 ? '…' : ''}`)
      if (colors.size) points.push(`- 用色：${[...colors].slice(0, 8).join('、')}`)
      return [
        `# ${doc.title || '未命名设计'} · 设计要点`,
        '',
        `> 由 DSH UI 设计器生成 · ${new Date().toLocaleString('zh-CN')}`,
        '',
        '## 设计要求',
        '',
        brief.trim() || '_还没有填写设计要求。_',
        '',
        '## 设计要点总结',
        '',
        ...points,
        '',
        '## 画布结构',
        '',
        ...(frames.length
          ? frames.map((frame) => `- **${frame.name}**：${frame.w}×${frame.h}${frame.autoHeight ? '（自动高）' : ''}，${frame.children.length} 个子图层`)
          : ['- 还没有画板。']),
        '',
      ].join('\n')
    }

    function downloadBlob(name, blob) {
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = name
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    }

    function clampNodeSize(node) {
      node.w = Math.max(4, Math.round(node.w))
      node.h = Math.max(4, Math.round(node.h))
      node.x = Math.round(node.x)
      node.y = Math.round(node.y)
      node.opacity = clamp(Number(node.opacity ?? 1), 0, 1)
      return node
    }

    const TOOL_IDS = ['select', 'frame', 'rect', 'ellipse', 'text', 'image', 'hand']

    function readStoredTool() {
      try {
        const saved = localStorage.getItem('dsh.designer.tool') || ''
        return TOOL_IDS.includes(saved) ? saved : 'hand'
      } catch {
        return 'hand'
      }
    }

    function readStoredDefaultFont() {
      try {
        return localStorage.getItem('dsh.designer.defaultFont') || ''
      } catch {
        return ''
      }
    }

    function readStoredFlag(key) {
      try {
        return localStorage.getItem(key) === '1'
      } catch {
        return false
      }
    }

    const FAST_DRAFT_CONSTRAINT = '请尽快出稿，减少思考轮数，不要长且反复地考虑问题，限制思考轮数为3，若已经重复思考3回请完成该思考轮数后直接开始执行，不必继续纠结。'

    class EditorStore {
      constructor(sessionId) {
        this.sessionId = sessionId
        this.clientId = globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function'
          ? globalThis.crypto.randomUUID()
          : `c_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
        this.listeners = new Set()
        this.dismissedUpdate = ''
        try { this.dismissedUpdate = localStorage.getItem('dsh.designer.update.dismissed') || '' } catch { /* storage may be unavailable */ }
        this.state = {
          status: 'loading',
          doc: null,
          version: 0,
          baseVersion: 0,
          editSeq: 0,
          selection: [],
          hoverId: null,
          scopeId: null,
          tool: readStoredTool(),
          defaultFont: readStoredDefaultFont(),
          fastMode: readStoredFlag('dsh.designer.fastMode'),
          zoom: 1,
          zoomFit: false,
          pan: { x: 40, y: 40 },
          viewport: { w: 0, h: 0 },
          canvas: { w: 0, h: 0 },
          wide: false,
          panelOpen: false,
          panelTab: 'properties',
          editingId: null,
          renamingId: null,
          draggingLayer: null,
          dropTarget: null,
          collapsed: {},
          history: { past: [], future: [] },
          dirty: false,
          saving: false,
          fitPending: false,
          conflict: null,
          incoming: null,
          error: null,
          toast: null,
          askDraft: '',
          askSending: false,
          askOpen: false,
          commentSending: false,
          checkingUpdate: false,
          updateInfo: null,
          spaceHeld: false,
          exportOpen: false,
          frameExportId: null,
          designExportOpen: false,
          briefOpen: false,
          commentMode: false,
          commentDraft: null,
          commentText: '',
          commentPick: false,
          commentTarget: null,
          settingsOpen: false,
          pluginVersion: '',
          guides: [],
        }
        this.disposed = false
        this.embeddedFonts = []
        this.visible = true
        this.saveTimer = null
        this.pollTimer = null
        this.updateTimer = null
        this.toastTimer = null
        this.savingPromise = null
        this.saveQueued = false
        this.events = null
        this.interaction = null
        this.pointerMoveHandler = null
        this.pointerUpHandler = null
      }

      getState = () => this.state

      subscribe = (listener) => {
        this.listeners.add(listener)
        return () => this.listeners.delete(listener)
      }

      patch(partial) {
        if (this.disposed) return
        this.state = { ...this.state, ...partial }
        for (const listener of this.listeners) listener()
      }

      toast(message, kind = 'info') {
        if (this.toastTimer) clearTimeout(this.toastTimer)
        this.patch({ toast: { message, kind } })
        this.toastTimer = setTimeout(() => {
          this.toastTimer = null
          this.patch({ toast: null })
        }, 3200)
      }

      setVisible(visible) {
        this.visible = visible
        if (visible) this.poll()
      }

      setViewportSize(w, h) {
        this.patch({ wide: w >= WIDE_AT, viewport: { w, h } })
      }

      setCanvasSize(w, h) {
        this.patch({ canvas: { w, h } })
        if (this.state.fitPending && w > 20) {
          this.patch({ fitPending: false })
          this.fitView()
        }
      }

      async load() {
        this.patch({ status: 'loading', error: null })
        try {
          const data = await api(`/doc?sessionId=${encodeURIComponent(this.sessionId)}`)
          ensurePages(data.doc)
          this.patch({
            status: 'ready', doc: data.doc, version: data.version, baseVersion: data.version,
            dirty: false, selection: [], history: { past: [], future: [] }, fitPending: true,
          })
          if (this.state.canvas.w > 20) {
            this.patch({ fitPending: false })
            this.fitView()
          }
          this.startPolling()
          this.startEvents()
          this.startUpdateChecks()
        } catch (error) {
          this.patch({ status: 'error', error: error.message })
        }
      }

      startPolling() {
        if (this.pollTimer) return
        this.pollTimer = setInterval(() => this.poll(), 2500)
      }

      startEvents() {
        if (this.events !== null || typeof EventSource === 'undefined') return
        try {
          const source = new EventSource(`${API}/events?sessionId=${encodeURIComponent(this.sessionId)}&clientId=${encodeURIComponent(this.clientId)}`)
          this.events = source
          source.onmessage = (event) => {
            let data = null
            try { data = JSON.parse(event.data) } catch { return }
            if (data && data.doc) this.receiveRemote(data.doc, data.type === 'snapshot')
          }
        } catch {
          // Polling remains the fallback.
        }
      }

      async poll() {
        if (this.disposed || !this.visible || this.state.status !== 'ready' || this.interaction) return
        if (document.visibilityState === 'hidden') return
        try {
          const data = await api(`/doc?sessionId=${encodeURIComponent(this.sessionId)}&since=${this.state.version}`)
          if (!data || data.unchanged) return
          if (data.version === this.state.version) return
          this.receiveRemote(data.doc)
        } catch {
          // A transient poll failure is not worth interrupting the editor.
        }
      }

      receiveRemote(doc, snapshot = false) {
        if (!doc || !Number.isFinite(doc.version) || doc.version <= this.state.version) return
        if (this.interaction || this.state.editingId) {
          this.patch({ incoming: doc })
          return
        }
        this.applyRemote(doc, snapshot ? { announce: false } : { announce: true })
      }

      applyRemote(doc, options = {}) {
        ensurePages(doc)
        reflowFrames(doc)
        const valid = new Set()
        walk(doc.nodes, (node) => valid.add(node.id))
        this.patch({
          doc,
          version: doc.version,
          baseVersion: doc.version,
          dirty: false,
          conflict: null,
          incoming: null,
          selection: this.state.selection.filter((id) => valid.has(id)),
          history: { past: [], future: [] },
          editSeq: this.state.editSeq + 1,
        })
        if (options.announce !== false) this.toast(this.t('remoteUpdate'), 'ok')
      }

      flushIncoming() {
        if (!this.state.incoming || this.interaction || this.state.editingId) return
        this.applyRemote(this.state.incoming)
      }

      scheduleSave() {
        if (this.disposed) return
        if (this.saveTimer) clearTimeout(this.saveTimer)
        this.saveTimer = setTimeout(() => {
          this.saveTimer = null
          this.save()
        }, 550)
      }

      /** Cancel the debounce and wait until the latest document is on the host. */
      async flushSave() {
        if (this.saveTimer) { clearTimeout(this.saveTimer); this.saveTimer = null }
        for (let attempt = 0; attempt < 5; attempt += 1) {
          if (this.savingPromise) {
            try { await this.savingPromise } catch { /* reported by save() */ }
            continue
          }
          if (this.state.dirty || this.saveQueued) {
            try { await this.save() } catch { /* reported by save() */ }
            continue
          }
          break
        }
      }

      async save() {
        if (this.disposed || !this.state.doc) return
        if (this.savingPromise) {
          this.saveQueued = true
          return this.savingPromise
        }
        const editSeq = this.state.editSeq
        const baseVersion = this.state.baseVersion
        this.patch({ saving: true })
        this.savingPromise = api('/doc', {
          method: 'PUT',
          body: JSON.stringify({
            sessionId: this.sessionId,
            clientId: this.clientId,
            doc: this.state.doc,
            baseVersion,
          }),
        }).then((data) => {
          const same = this.state.editSeq === editSeq
          this.patch({
            doc: data.doc,
            version: data.version,
            baseVersion: data.version,
            dirty: same ? false : this.state.dirty,
            saving: false,
            conflict: null,
          })
          if (!same) this.scheduleSave()
        }).catch((error) => {
          if (error.status === 409 && error.data && error.data.doc) {
            this.patch({ saving: false, conflict: { doc: error.data.doc, version: error.data.version } })
            return
          }
          this.patch({ saving: false, error: error.message })
          this.toast(error.message, 'error')
        }).finally(() => {
          this.savingPromise = null
          if (this.saveQueued) {
            this.saveQueued = false
            this.save()
          }
        })
        return this.savingPromise
      }

      acceptRemote() {
        const doc = this.state.conflict ? this.state.conflict.doc : this.state.incoming
        if (!doc) return
        this.applyRemote(doc)
      }

      keepMine() {
        if (!this.state.conflict) return
        const doc = this.state.doc
        this.patch({ conflict: null, saving: true })
        api('/doc', {
          method: 'PUT',
          body: JSON.stringify({ sessionId: this.sessionId, clientId: this.clientId, doc, baseVersion: this.state.baseVersion, force: true }),
        }).then((data) => {
          this.patch({ doc: data.doc, version: data.version, baseVersion: data.version, dirty: false, saving: false })
          this.toast('已保存', 'ok')
        }).catch((error) => {
          this.patch({ saving: false })
          this.toast(error.message, 'error')
        })
      }

      pushHistory(doc) {
        return {
          past: [...this.state.history.past.slice(-59), clone(doc)],
          future: [],
        }
      }

      commit(mutator, options = {}) {
        if (!this.state.doc) return
        const before = this.state.doc
        const doc = clone(before)
        mutator(doc)
        reflowFrames(doc)
        const next = {
          doc,
          dirty: true,
          editSeq: this.state.editSeq + 1,
          guides: [],
        }
        if (options.history !== false) next.history = this.pushHistory(before)
        this.patch(next)
        if (options.save !== false) this.scheduleSave()
      }

      live(mutator) {
        if (!this.state.doc) return
        const doc = clone(this.state.doc)
        mutator(doc)
        reflowFrames(doc)
        this.patch({ doc, dirty: true, editSeq: this.state.editSeq + 1 })
      }

      undo() {
        const { past, future } = this.state.history
        if (!past.length || !this.state.doc) return
        const previous = clone(past[past.length - 1])
        previous.version = this.state.version
        const valid = new Set()
        walk(previous.nodes, (node) => valid.add(node.id))
        this.patch({
          doc: previous,
          history: { past: past.slice(0, -1), future: [clone(this.state.doc), ...future].slice(0, 60) },
          dirty: true,
          editSeq: this.state.editSeq + 1,
          selection: this.state.selection.filter((id) => valid.has(id)),
        })
        this.scheduleSave()
      }

      redo() {
        const { past, future } = this.state.history
        if (!future.length || !this.state.doc) return
        const next = clone(future[0])
        next.version = this.state.version
        const valid = new Set()
        walk(next.nodes, (node) => valid.add(node.id))
        this.patch({
          doc: next,
          history: { past: [...past, clone(this.state.doc)].slice(-60), future: future.slice(1) },
          dirty: true,
          editSeq: this.state.editSeq + 1,
          selection: this.state.selection.filter((id) => valid.has(id)),
        })
        this.scheduleSave()
      }

      setTool(tool) {
        this.patch({ tool, editingId: null, hoverId: null, commentMode: tool === 'comment' ? this.state.commentMode : false })
        try { localStorage.setItem('dsh.designer.tool', tool) } catch { /* storage may be unavailable */ }
      }

      setDefaultFont(font) {
        const value = typeof font === 'string' ? font : ''
        const previous = this.state.defaultFont || ''
        this.patch({ defaultFont: value })
        try { localStorage.setItem('dsh.designer.defaultFont', value) } catch { /* storage may be unavailable */ }
        if (value === previous || !this.state.doc) return
        // Text layers that use the default font follow the new default too.
        let changed = 0
        this.commit((doc) => {
          walk(doc.nodes, (node) => {
            if (node.type === 'text' && (!node.fontFamily || node.fontFamily === previous)) {
              node.fontFamily = value
              changed += 1
            }
          })
        })
        if (changed) this.toast(`已把 ${changed} 个使用默认字体的文本改成新默认字体`, 'ok')
      }

      setFastMode(enabled) {
        const value = Boolean(enabled)
        this.patch({ fastMode: value })
        try { localStorage.setItem('dsh.designer.fastMode', value ? '1' : '0') } catch { /* storage may be unavailable */ }
      }

      fastDraftPrompt(text) {
        if (!this.state.fastMode) return text
        return `${text}\n\n${FAST_DRAFT_CONSTRAINT}`
      }

      togglePanel(tab) {
        const open = this.state.panelOpen && this.state.panelTab === tab
        this.patch({ panelOpen: !open, panelTab: tab })
      }

      /** Open a sidebar tab without closing it (used by the selection bar shortcuts). */
      openPanel(tab) {
        this.patch({ panelOpen: true, panelTab: tab })
      }

      setSelection(ids) {
        const doc = this.state.doc
        const id = ids.length === 1 ? ids[0] : null
        const found = id && doc ? findNode(doc.nodes, id) : null
        let scopeId = null
        if (found) {
          scopeId = isContainer(found.node) ? found.node.id : (found.parent ? found.parent.id : null)
        }
        this.patch({ selection: ids, scopeId, hoverId: null })
      }

      startComment(point) {
        const target = componentTargetAt(this.state.doc ? this.state.doc.nodes : [], point)
        this.patch({
          commentDraft: { x: Math.round(point.x), y: Math.round(point.y), ...target },
          commentText: '',
          selection: [],
        })
      }

      toggleCommentPick() {
        const next = this.state.tool !== 'comment'
        this.patch({ commentPick: next, commentDraft: null, commentText: '' })
        this.setTool(next ? 'comment' : 'select')
      }

      /** Put the current draft at the bottom of the queue. */
      queueRequest() {
        const doc = this.state.doc
        if (!doc) return
        const text = this.state.askDraft.trim()
        if (!text) {
          this.toast(this.t('queueNeedText'), 'warn')
          return
        }
        const comment = {
          id: newId('comment'),
          nodeId: '',
          nodeName: '',
          parentId: '',
          parentName: '',
          text,
          x: 0,
          y: 0,
          pageId: doc.activePageId,
          createdAt: Date.now(),
          order: (doc.comments || []).length,
        }
        this.commit((d) => { d.comments = [...(d.comments || []), comment] })
        this.patch({ askDraft: '' })
      }

      cancelComment() {
        this.patch({ commentDraft: null, commentText: '' })
      }

      saveComment() {
        const draft = this.state.commentDraft
        const text = this.state.commentText.trim()
        if (!draft) return
        if (!text) {
          this.cancelComment()
          return
        }
        const comment = {
          id: newId('comment'),
          nodeId: draft.nodeId || '',
          nodeName: draft.nodeName || '',
          parentId: draft.parentId || '',
          parentName: draft.parentName || '',
          text,
          x: draft.x,
          y: draft.y,
          pageId: this.state.doc ? this.state.doc.activePageId : '',
          createdAt: Date.now(),
          order: (this.state.doc && this.state.doc.comments ? this.state.doc.comments.length : 0),
        }
        const next = [...((this.state.doc && this.state.doc.comments) || []), comment]
        this.patch({ commentDraft: null, commentText: '' })
        this.commit((doc) => { doc.comments = next })
      }

      removeComment(id) {
        this.commit((doc) => {
          doc.comments = (doc.comments || []).filter((comment) => comment.id !== id)
        })
      }

      clearComments() {
        this.commit((doc) => { doc.comments = [] })
      }

      pageComments() {
        const doc = this.state.doc
        if (!doc) return []
        return (doc.comments || []).filter((comment) => !comment.pageId || comment.pageId === doc.activePageId)
      }

      async sendComments() {
        const comments = this.pageComments()
        if (!comments.length) {
          this.toast(this.t('commentEmpty'), 'warn')
          return
        }
        this.patch({ commentSending: true })
        try {
          await api('/ask', {
            method: 'POST',
            body: JSON.stringify({
              sessionId: this.sessionId,
              prompt: this.t('commentPrompt'),
              selectionIds: [],
              comments: comments.map((comment, index) => ({
                index: index + 1,
                nodeId: comment.nodeId,
                nodeName: comment.nodeName,
                parentId: comment.parentId,
                parentName: comment.parentName,
                x: comment.x,
                y: comment.y,
                text: comment.text,
              })),
            }),
          })
          this.patch({ commentSending: false })
          this.toast(this.t('commentSent'), 'ok')
        } catch (error) {
          this.patch({ commentSending: false })
          this.toast(`${this.t('askFail')}: ${error.message}`, 'error')
        }
      }

      toggleSelection(id) {
        const set = new Set(this.state.selection)
        if (set.has(id)) set.delete(id)
        else set.add(id)
        this.patch({ selection: [...set] })
      }

      clearSelection() {
        this.patch({ selection: [], editingId: null, hoverId: null, scopeId: null })
      }

      /** Escape: first go back to the container in scope, then leave that container. */
      escapeSelection() {
        const doc = this.state.doc
        if (!doc) return
        const scopeId = this.state.scopeId
        const selection = this.state.selection
        if (scopeId) {
          const scope = findNode(doc.nodes, scopeId)
          if (scope) {
            if (!(selection.length === 1 && selection[0] === scopeId)) {
              this.patch({ selection: [scopeId] })
              return
            }
            const parentId = scope.parent ? scope.parent.id : null
            if (parentId) {
              const parent = findNode(doc.nodes, parentId)
              this.patch({ selection: [parentId], scopeId: parent && isContainer(parent.node) ? parentId : null })
            } else {
              this.patch({ selection: [], scopeId: null })
            }
            return
          }
        }
        this.patch({ selection: [], scopeId: null })
      }

      updateSelection(patch, options = {}) {
        const ids = this.state.selection
        if (!ids.length) return
        this.commit((doc) => {
          for (const id of ids) {
            const found = findNode(doc.nodes, id)
            if (found) Object.assign(found.node, patch)
          }
        }, options)
      }

      mutateNode(id, patch, options = {}) {
        this.commit((doc) => {
          const found = findNode(doc.nodes, id)
          if (found) Object.assign(found.node, patch)
        }, options)
      }

      deleteSelection() {
        const ids = new Set(this.state.selection)
        if (!ids.size) return
        this.commit((doc) => {
          if (removeNodesByIds(doc.nodes, ids)) {
            pruneEmptyGroups(doc.nodes)
            fitGroupsBottomUp(doc.nodes)
          }
        })
        this.patch({ selection: [] })
      }

      duplicateSelection() {
        const ids = this.state.selection
        if (!ids.length) return
        const created = []
        this.commit((doc) => {
          const copyIds = (node) => {
            node.id = newId(node.type)
            if (node.type === 'frame' || node.type === 'group') node.children.forEach(copyIds)
          }
          for (const id of ids) {
            const found = findNode(doc.nodes, id)
            if (!found) continue
            const copy = clone(found.node)
            copyIds(copy)
            copy.x += 16
            copy.y += 16
            copy.name = `${copy.name} 副本`
            found.siblings.splice(found.index + 1, 0, copy)
            created.push(copy.id)
          }
        })
        this.patch({ selection: created })
      }

      moveSelection(direction) {
        const ids = this.state.selection
        if (!ids.length) return
        this.commit((doc) => {
          for (const id of ids) {
            const found = findNode(doc.nodes, id)
            if (!found) continue
            const [node] = found.siblings.splice(found.index, 1)
            const target = clamp(found.index + direction, 0, found.siblings.length)
            found.siblings.splice(target, 0, node)
          }
        })
      }

      /** Move the selected layers into another container (null = canvas root). */
      reparentSelection(parentId) {
        const ids = this.state.selection.slice()
        if (!ids.length) return
        this.commit((doc) => {
          let changed = false
          for (const id of ids) {
            if (reparentNode(doc.nodes, id, parentId || null)) changed = true
          }
          if (changed) fitGroupsBottomUp(doc.nodes)
        })
      }

      /** Move the selected layers out to their parent's parent (a group's sibling level). */
      moveOutSelection() {
        const ids = this.state.selection.slice()
        if (!ids.length) return
        this.commit((doc) => {
          for (const id of ids) {
            const found = findNode(doc.nodes, id)
            if (!found || !found.parent) continue
            const parentFound = findNode(doc.nodes, found.parent.id)
            const grandParentId = parentFound && parentFound.parent ? parentFound.parent.id : null
            reparentNode(doc.nodes, id, grandParentId)
          }
          fitGroupsBottomUp(doc.nodes)
        })
      }

      /** Layer-panel drag & drop: reorder or move into a frame / group. */
      dropLayer(dragId, targetId, position) {
        if (!dragId || !targetId) return
        this.commit((doc) => {
          if (!dropLayerNode(doc.nodes, dragId, targetId, position)) return
          fitGroupsBottomUp(doc.nodes)
        })
        this.patch({ draggingLayer: null, dropTarget: null })
      }

      /** Drop on the panel background: move the layer to the canvas root. */
      dropLayerToRoot(dragId) {
        if (!dragId) return
        this.commit((doc) => {
          if (reparentNode(doc.nodes, dragId, null)) fitGroupsBottomUp(doc.nodes)
        })
        this.patch({ draggingLayer: null, dropTarget: null })
      }

      alignSelection(edge) {
        const ids = this.state.selection
        if (ids.length < 2) return
        const map = absoluteMap(this.state.doc.nodes)
        const boxes = ids.map((id) => map[id]).filter(Boolean)
        if (!boxes.length) return
        const left = Math.min(...boxes.map((box) => box.x))
        const right = Math.max(...boxes.map((box) => box.x + box.w))
        const top = Math.min(...boxes.map((box) => box.y))
        const bottom = Math.max(...boxes.map((box) => box.y + box.h))
        this.commit((doc) => {
          for (const box of boxes) {
            const found = findNode(doc.nodes, box.node.id)
            if (!found) continue
            if (edge === 'left') found.node.x += left - box.x
            if (edge === 'right') found.node.x += right - (box.x + box.w)
            if (edge === 'center') found.node.x += (left + right) / 2 - (box.x + box.w / 2)
            if (edge === 'top') found.node.y += top - box.y
            if (edge === 'bottom') found.node.y += bottom - (box.y + box.h)
            if (edge === 'middle') found.node.y += (top + bottom) / 2 - (box.y + box.h / 2)
          }
        })
      }

      groupSelection() {
        const ids = this.state.selection
        if (ids.length < 2) {
          this.toast(this.t('groupNeedTwo'), 'warn')
          return
        }
        const doc0 = this.state.doc
        const map = absoluteMap(doc0.nodes)
        const picked = ids.map((id) => findNode(doc0.nodes, id)).filter(Boolean)
        const idSet = new Set(picked.map((item) => item.node.id))
        // If both a container and something inside it are selected, keep the outer one.
        const chosen = picked.filter((item) => {
          let cursor = item.parent
          while (cursor) {
            if (idSet.has(cursor.id)) return false
            const up = findNode(doc0.nodes, cursor.id)
            cursor = up ? up.parent : null
          }
          return true
        })
        if (chosen.length < 2) {
          this.toast(this.t('groupNeedTwo'), 'warn')
          return
        }
        // Layers from different parents are allowed: the group goes into the first layer's
        // parent and every member is converted to that parent's coordinates.
        const parentId = chosen[0].parent ? chosen[0].parent.id : null
        const parentAbs = parentId ? map[parentId] : { x: 0, y: 0 }
        const paintIndex = new Map(visibleNodesInPaintOrder(doc0.nodes).map((node, index) => [node.id, index]))
        chosen.sort((left, right) => (paintIndex.get(left.node.id) || 0) - (paintIndex.get(right.node.id) || 0))
        const boxes = chosen.map((item) => ({
          id: item.node.id,
          abs: map[item.node.id],
          index: item.index,
          parentId: item.parent ? item.parent.id : null,
        })).filter((entry) => entry.abs)
        if (boxes.length < 2) return
        const minX = Math.min(...boxes.map((entry) => entry.abs.x))
        const minY = Math.min(...boxes.map((entry) => entry.abs.y))
        const maxX = Math.max(...boxes.map((entry) => entry.abs.x + entry.abs.w))
        const maxY = Math.max(...boxes.map((entry) => entry.abs.y + entry.abs.h))
        let groupCount = 0
        walk(doc0.nodes, (node) => { if (node.type === 'group') groupCount += 1 })
        const group = {
          id: newId('group'), type: 'group', name: `组合 ${groupCount + 1}`,
          x: Math.round(minX - parentAbs.x), y: Math.round(minY - parentAbs.y),
          w: Math.max(1, Math.round(maxX - minX)), h: Math.max(1, Math.round(maxY - minY)),
          rotation: 0, opacity: 1, visible: true, locked: false, children: [],
        }
        const directIndexes = boxes.filter((entry) => entry.parentId === parentId).map((entry) => entry.index)
        const insertIndex = directIndexes.length ? Math.min(...directIndexes) : null
        this.commit((doc) => {
          let moved = 0
          for (const entry of boxes) {
            const found = findNode(doc.nodes, entry.id)
            if (!found) continue
            const [node] = found.siblings.splice(found.index, 1)
            node.x = Math.round(entry.abs.x - minX)
            node.y = Math.round(entry.abs.y - minY)
            group.children.push(node)
            moved += 1
          }
          if (!moved) return
          const parent = parentId ? findNode(doc.nodes, parentId) : undefined
          const target = parent ? parent.node.children : doc.nodes
          target.splice(insertIndex === null ? target.length : Math.min(insertIndex, target.length), 0, group)
          fitGroupsBottomUp(doc.nodes)
        })
        this.patch({ selection: [group.id] })
      }

      ungroupSelection() {
        if (this.state.selection.length !== 1) return
        const id = this.state.selection[0]
        const found = findNode(this.state.doc.nodes, id)
        if (!found || found.node.type !== 'group') return
        const childIds = found.node.children.map((child) => child.id)
        this.commit((doc) => {
          const target = findNode(doc.nodes, id)
          if (!target || target.node.type !== 'group') return
          const [group] = target.siblings.splice(target.index, 1)
          for (const child of group.children) {
            child.x += group.x
            child.y += group.y
          }
          target.siblings.splice(target.index, 0, ...group.children)
        })
        this.patch({ selection: childIds })
      }

      toggleLockSelection() {
        const ids = this.state.selection
        if (!ids.length) return
        const anyUnlocked = ids.some((id) => {
          const found = findNode(this.state.doc.nodes, id)
          return found && !found.node.locked
        })
        this.updateSelection({ locked: anyUnlocked })
      }

      fitView() {
        const { doc, canvas } = this.state
        if (!doc || canvas.w < 20) return
        const box = docBBox(doc)
        if (!box) {
          this.patch({ zoom: 1, pan: { x: canvas.w / 2, y: canvas.h / 2 } })
          return
        }
        const margin = 56
        // Keep room at the bottom for the floating tool dock (and the AI box above it).
        const bottomClear = 72
        const availableH = Math.max(80, canvas.h - margin - bottomClear)
        const zoom = clamp(Math.min((canvas.w - margin * 2) / box.w, availableH / box.h, 1.5), MIN_ZOOM, 3)
        this.patch({
          zoom,
          zoomFit: true,
          pan: {
            x: (canvas.w - box.w * zoom) / 2 - box.x * zoom,
            y: margin + (availableH - box.h * zoom) / 2 - box.y * zoom,
          },
        })
      }

      zoomAt(factor, sx, sy) {
        const { zoom, pan } = this.state
        const next = clamp(zoom * factor, MIN_ZOOM, MAX_ZOOM)
        const wx = (sx - pan.x) / zoom
        const wy = (sy - pan.y) / zoom
        this.patch({ zoom: next, zoomFit: false, pan: { x: sx - wx * next, y: sy - wy * next } })
      }

      setZoom(value) {
        const next = clamp(value, MIN_ZOOM, MAX_ZOOM)
        const { canvas, pan, zoom } = this.state
        const cx = canvas.w / 2
        const cy = canvas.h / 2
        const wx = (cx - pan.x) / zoom
        const wy = (cy - pan.y) / zoom
        this.patch({ zoom: next, zoomFit: false, pan: { x: cx - wx * next, y: cy - wy * next } })
      }

      screenPoint(event, rect) {
        return {
          x: (event.clientX - rect.left - this.state.pan.x) / this.state.zoom,
          y: (event.clientY - rect.top - this.state.pan.y) / this.state.zoom,
        }
      }

      frameAt(point) {
        const map = absoluteMap(this.state.doc.nodes)
        let best = null
        const roots = this.state.doc.nodes
        for (let i = roots.length - 1; i >= 0; i -= 1) {
          const node = roots[i]
          if (node.type !== 'frame' || !node.visible || node.locked) continue
          const abs = map[node.id]
          if (!abs) continue
          if (point.x >= abs.x && point.x <= abs.x + abs.w && point.y >= abs.y && point.y <= abs.y + abs.h) {
            best = { node, abs }
            const inner = this.frameInChildren(node, abs, point, map)
            if (inner) best = inner
            break
          }
        }
        return best
      }

      frameInChildren(frame, abs, point, map) {
        let best = null
        for (let i = frame.children.length - 1; i >= 0; i -= 1) {
          const child = frame.children[i]
          if (child.type !== 'frame' || !child.visible || child.locked) continue
          const childAbs = map[child.id]
          if (!childAbs) continue
          if (point.x >= childAbs.x && point.x <= childAbs.x + childAbs.w && point.y >= childAbs.y && point.y <= childAbs.y + childAbs.h) {
            best = { node: child, abs: childAbs }
            const nested = this.frameInChildren(child, childAbs, point, map)
            if (nested) best = nested
            break
          }
        }
        return best
      }

      addShape(type, point) {
        if (!this.state.doc) return
        let parentId = null
        let x = point.x
        let y = point.y
        if (type !== 'frame') {
          const hit = this.frameAt(point)
          if (hit) {
            parentId = hit.node.id
            x = point.x - hit.abs.x
            y = point.y - hit.abs.y
          }
        }
        const node = defaultNode(type, x, y)
        if (type === 'text' && this.state.defaultFont) node.fontFamily = this.state.defaultFont
        this.commit((doc) => {
          if (parentId) {
            const parent = findNode(doc.nodes, parentId)
            if (parent && parent.node.type === 'frame') parent.node.children.push(node)
            else doc.nodes.push(node)
          } else {
            doc.nodes.push(node)
          }
        })
        this.patch({ selection: [node.id], tool: 'select', editingId: type === 'text' ? node.id : null })
      }

      addImage(src, naturalWidth, naturalHeight, point) {
        if (!this.state.doc) return
        const hit = this.frameAt(point)
        const max = 360
        const ratio = naturalWidth > 0 ? naturalHeight / naturalWidth : 0.7
        const w = Math.min(max, Math.max(80, naturalWidth || 240))
        const h = Math.max(60, Math.round(w * ratio))
        const node = defaultNode('image', point.x, point.y)
        node.w = Math.round(w)
        node.h = h
        node.src = src
        this.commit((doc) => {
          if (hit) {
            const parent = findNode(doc.nodes, hit.node.id)
            if (parent && parent.node.type === 'frame') {
              parent.node.children.push({ ...node, x: point.x - hit.abs.x, y: point.y - hit.abs.y })
              return
            }
          }
          doc.nodes.push(node)
        })
        this.patch({ selection: [node.id], tool: 'select' })
      }

      addFrame(preset = 'mobile') {
        if (!this.state.doc) return
        const frame = createPreset(preset).nodes[0]
        const maxRight = this.state.doc.nodes.reduce((max, node) => Math.max(max, node.x + node.w), 0)
        frame.x = this.state.doc.nodes.length ? Math.round(maxRight + 80) : 0
        frame.y = 0
        const base = frame.name.replace(/\s+\d+$/, '')
        const count = this.state.doc.nodes.filter((node) => node.type === 'frame' && node.name.startsWith(base)).length + 1
        frame.name = `${base} ${count}`
        this.commit((doc) => { doc.nodes.push(frame) })
        this.patch({ selection: [frame.id], fitPending: false })
        setTimeout(() => {
          if (this.state.doc.nodes.length <= 1) this.fitView()
          else this.focusNode(frame.id)
        }, 20)
      }

      switchPage(id) {
        if (!this.state.doc || id === this.state.doc.activePageId) return
        const doc = clone(this.state.doc)
        const pages = ensurePages(doc)
        syncActivePage(doc)
        const target = pages.find((page) => page.id === id)
        if (!target) return
        doc.activePageId = id
        doc.nodes = target.nodes
        this.patch({
          doc, selection: [], hoverId: null, scopeId: null, history: { past: [], future: [] }, dirty: true, fitPending: true,
        })
        this.scheduleSave()
        setTimeout(() => {
          if (this.state.canvas.w > 20) {
            this.patch({ fitPending: false })
            this.fitView()
          }
        }, 20)
      }

      addPage() {
        if (!this.state.doc) return
        const doc = clone(this.state.doc)
        const pages = ensurePages(doc)
        syncActivePage(doc)
        const page = { id: newId('page'), name: `页面 ${pages.length + 1}`, nodes: [] }
        pages.push(page)
        doc.activePageId = page.id
        doc.nodes = page.nodes
        this.patch({ doc, selection: [], history: { past: [], future: [] }, dirty: true, fitPending: true })
        this.scheduleSave()
        setTimeout(() => {
          if (this.state.canvas.w > 20) {
            this.patch({ fitPending: false })
            this.fitView()
          }
        }, 20)
      }

      renamePage(id, name) {
        const value = String(name || '').trim()
        if (!value) return
        this.commit((doc) => {
          const pages = ensurePages(doc)
          const page = pages.find((item) => item.id === id)
          if (page) page.name = value.slice(0, 120)
          syncActivePage(doc)
        })
      }

      deletePage(id) {
        if (!this.state.doc) return
        const doc = clone(this.state.doc)
        const pages = ensurePages(doc)
        if (pages.length <= 1) {
          this.toast(this.t('pageKeepOne'), 'warn')
          return
        }
        if (!window.confirm(this.t('pageDeleteConfirm'))) return
        syncActivePage(doc)
        const index = pages.findIndex((page) => page.id === id)
        if (index < 0) return
        pages.splice(index, 1)
        if (doc.activePageId === id) {
          const next = pages[Math.min(index, pages.length - 1)]
          doc.activePageId = next.id
          doc.nodes = next.nodes
        }
        this.patch({ doc, selection: [], history: { past: [], future: [] }, dirty: true, fitPending: true })
        this.scheduleSave()
        setTimeout(() => {
          if (this.state.canvas.w > 20) {
            this.patch({ fitPending: false })
            this.fitView()
          }
        }, 20)
      }

      focusNode(id) {
        if (!this.state.doc) return
        const box = absoluteOf(this.state.doc.nodes, id)
        if (!box) return
        const { canvas, zoom } = this.state
        this.patch({
          pan: {
            x: canvas.w / 2 - (box.x + box.w / 2) * zoom,
            y: canvas.h / 2 - (box.y + box.h / 2) * zoom,
          },
        })
      }

      clearCanvas() {
        if (!this.state.doc) return
        if (!window.confirm(this.t('clearConfirm'))) return
        this.commit((doc) => { doc.nodes = [] })
        this.patch({ selection: [] })
      }

      setDocTitle(title) {
        if (!this.state.doc) return
        this.commit((doc) => { doc.title = title })
      }

      beginPan(event) {
        this.interaction = {
          kind: 'pan',
          startX: event.clientX,
          startY: event.clientY,
          pan: { ...this.state.pan },
          moved: false,
        }
        this.attachPointer()
      }

      beginNodeDrag(event, node) {
        if (this.state.tool !== 'select') return
        event.stopPropagation()
        event.preventDefault()
        const target = scopedTargetOf(this.state.doc.nodes, node.id, this.state.scopeId) || node
        const targetId = target.id
        let selection = this.state.selection
        const additive = event.shiftKey || event.ctrlKey || event.metaKey
        if (additive) {
          selection = selection.includes(targetId) ? selection.filter((id) => id !== targetId) : [...selection, targetId]
          this.patch({ selection, editingId: null })
        } else {
          // Drill-down: the first click selects the top-level object. If that object is a
          // frame/group, it becomes the scope, so the next click picks its direct child.
          // Continuing to click containers walks deeper, one level at a time.
          const insideScope = this.state.scopeId && (
            node.id === this.state.scopeId || isDescendantOf(this.state.doc.nodes, node.id, this.state.scopeId)
          )
          const nextScope = isContainer(target)
            ? targetId
            : (insideScope ? this.state.scopeId : null)
          selection = [targetId]
          this.patch({ selection, editingId: null, scopeId: nextScope, hoverId: targetId === node.id ? this.state.hoverId : targetId })
        }
        if (target.locked || additive) return
        const origins = selection.map((id) => {
          const found = findNode(this.state.doc.nodes, id)
          return found ? { id, x: found.node.x, y: found.node.y } : null
        }).filter(Boolean)
        if (!origins.length) return
        this.interaction = {
          kind: 'drag',
          startX: event.clientX,
          startY: event.clientY,
          origins,
          snapshot: clone(this.state.doc),
          moved: false,
          historyPushed: false,
        }
        this.attachPointer()
      }

      topGroupAncestorOf(id) {
        let found = findNode(this.state.doc.nodes, id)
        let top = null
        while (found && found.parent) {
          if (found.parent.type === 'group') top = found.parent
          found = findNode(this.state.doc.nodes, found.parent.id)
        }
        return top
      }

      beginResize(event, handle, id) {
        event.stopPropagation()
        event.preventDefault()
        const found = findNode(this.state.doc.nodes, id)
        if (!found || found.node.locked) return
        this.interaction = {
          kind: 'resize',
          startX: event.clientX,
          startY: event.clientY,
          id,
          handle,
          origin: { x: found.node.x, y: found.node.y, w: found.node.w, h: found.node.h },
          snapshot: clone(this.state.doc),
          moved: false,
          historyPushed: false,
        }
        this.attachPointer()
      }

      attachPointer() {
        this.detachPointer()
        this.pointerMoveHandler = (event) => this.handlePointerMove(event)
        this.pointerUpHandler = (event) => {
          this.handlePointerUp(event)
          this.detachPointer()
        }
        window.addEventListener('pointermove', this.pointerMoveHandler)
        window.addEventListener('pointerup', this.pointerUpHandler)
        window.addEventListener('pointercancel', this.pointerUpHandler)
      }

      detachPointer() {
        if (this.pointerMoveHandler) window.removeEventListener('pointermove', this.pointerMoveHandler)
        if (this.pointerUpHandler) {
          window.removeEventListener('pointerup', this.pointerUpHandler)
          window.removeEventListener('pointercancel', this.pointerUpHandler)
        }
        this.pointerMoveHandler = null
        this.pointerUpHandler = null
      }

      ensureHistory() {
        if (!this.interaction || this.interaction.historyPushed) return
        this.interaction.historyPushed = true
        this.patch({ history: this.pushHistory(this.interaction.snapshot), guides: [] })
      }

      snapDelta(node, parent, dx, dy, zoom) {
        if (!parent) return { dx, dy, guides: [] }
        const threshold = 7 / zoom
        const parentAbs = absoluteMap(this.state.doc.nodes)[parent.id]
        if (!parentAbs) return { dx, dy, guides: [] }
        const siblings = parent.children
        const nx = node.x + dx
        const ny = node.y + dy
        const xs = [0, parent.w / 2, parent.w]
        const ys = [0, parent.h / 2, parent.h]
        for (const item of siblings) {
          if (item.id === node.id) continue
          xs.push(item.x, item.x + item.w / 2, item.x + item.w)
          ys.push(item.y, item.y + item.h / 2, item.y + item.h)
        }
        const edgesX = [nx, nx + node.w / 2, nx + node.w]
        const edgesY = [ny, ny + node.h / 2, ny + node.h]
        let bestX = null
        let bestY = null
        for (const edge of edgesX) {
          for (const target of xs) {
            const delta = target - edge
            if (Math.abs(delta) <= threshold && (bestX === null || Math.abs(delta) < Math.abs(bestX.delta))) {
              bestX = { delta, target }
            }
          }
        }
        for (const edge of edgesY) {
          for (const target of ys) {
            const delta = target - edge
            if (Math.abs(delta) <= threshold && (bestY === null || Math.abs(delta) < Math.abs(bestY.delta))) {
              bestY = { delta, target }
            }
          }
        }
        const guides = []
        if (bestX) guides.push({ vertical: true, x: parentAbs.x + bestX.target, y1: parentAbs.y, y2: parentAbs.y + parentAbs.h })
        if (bestY) guides.push({ vertical: false, y: parentAbs.y + bestY.target, x1: parentAbs.x, x2: parentAbs.x + parentAbs.w })
        return {
          dx: dx + (bestX ? bestX.delta : 0),
          dy: dy + (bestY ? bestY.delta : 0),
          guides,
        }
      }

      handlePointerMove(event) {
        const interaction = this.interaction
        if (!interaction) return
        if (interaction.kind === 'pan') {
          const dx = event.clientX - interaction.startX
          const dy = event.clientY - interaction.startY
          if (Math.abs(dx) + Math.abs(dy) > 2) interaction.moved = true
          this.patch({ pan: { x: interaction.pan.x + dx, y: interaction.pan.y + dy } })
          return
        }
        if (interaction.kind === 'drag') {
          let dx = (event.clientX - interaction.startX) / this.state.zoom
          let dy = (event.clientY - interaction.startY) / this.state.zoom
          if (!interaction.moved && Math.abs(dx) + Math.abs(dy) > 2) {
            interaction.moved = true
            this.ensureHistory()
          }
          if (!interaction.moved) return
          let guides = []
          if (interaction.origins.length === 1 && !event.altKey) {
            const origin = interaction.origins[0]
            const found = findNode(this.state.doc.nodes, origin.id)
            if (found && found.parent) {
              const snapped = this.snapDelta({ ...found.node, x: origin.x, y: origin.y }, found.parent, dx, dy, this.state.zoom)
              dx = snapped.dx
              dy = snapped.dy
              guides = snapped.guides
            }
          }
          this.live((doc) => {
            for (const origin of interaction.origins) {
              const found = findNode(doc.nodes, origin.id)
              if (found) {
                found.node.x = Math.round(origin.x + dx)
                found.node.y = Math.round(origin.y + dy)
              }
            }
          })
          this.patch({ guides })
          return
        }
        if (interaction.kind === 'resize') {
          let dx = (event.clientX - interaction.startX) / this.state.zoom
          let dy = (event.clientY - interaction.startY) / this.state.zoom
          if (!interaction.moved && Math.abs(dx) + Math.abs(dy) > 2) {
            interaction.moved = true
            this.ensureHistory()
          }
          if (!interaction.moved) return
          const o = interaction.origin
          let x = o.x
          let y = o.y
          let w = o.w
          let h = o.h
          if (interaction.handle.includes('w')) { x = o.x + dx; w = o.w - dx }
          if (interaction.handle.includes('e')) w = o.w + dx
          if (interaction.handle.includes('n')) { y = o.y + dy; h = o.h - dy }
          if (interaction.handle.includes('s')) h = o.h + dy
          if (w < 4) { w = 4; if (interaction.handle.includes('w')) x = o.x + o.w - 4 }
          if (h < 4) { h = 4; if (interaction.handle.includes('n')) y = o.y + o.h - 4 }
          if (event.shiftKey && interaction.handle.length === 2) {
            const ratio = o.w / o.h
            if (Math.abs(w / h) > ratio) h = w / ratio
            else w = h * ratio
          }
          this.live((doc) => {
            const found = findNode(doc.nodes, interaction.id)
            if (found) Object.assign(found.node, clampNodeSize({ x, y, w, h, opacity: found.node.opacity }))
          })
        }
      }

      handlePointerUp() {
        const interaction = this.interaction
        this.interaction = null
        this.patch({ guides: [] })
        if (interaction && interaction.moved) this.scheduleSave()
        this.flushIncoming()
      }

      startTextEdit(id) {
        this.patch({ editingId: id, selection: [id] })
      }

      stopTextEdit() {
        this.patch({ editingId: null })
        this.flushIncoming()
      }

      commitText(id, value) {
        const found = findNode(this.state.doc.nodes, id)
        if (!found) return
        if (found.node.text === value) {
          this.patch({ editingId: null })
          return
        }
        this.commit((doc) => {
          const target = findNode(doc.nodes, id)
          if (target) target.node.text = value
        })
        this.patch({ editingId: null })
        this.flushIncoming()
      }

      nudge(dx, dy) {
        const ids = this.state.selection
        if (!ids.length) return
        this.commit((doc) => {
          for (const id of ids) {
            const found = findNode(doc.nodes, id)
            if (found) {
              found.node.x += dx
              found.node.y += dy
            }
          }
        })
      }

      safeName() {
        return ((this.state.doc && this.state.doc.title) || 'design')
          .replace(/[\\/:*?"<>|]+/g, '-')
          .slice(0, 60) || 'design'
      }

      exportJson() {
        if (!this.state.doc) return
        const doc = clone(this.state.doc)
        syncActivePage(doc)
        downloadBlob(`${this.safeName()}.json`, new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' }))
      }

      exportHtml(doc = this.state.doc, name = this.safeName()) {
        if (!doc) return
        downloadBlob(`${name}.html`, new Blob([docToHtml(doc)], { type: 'text/html;charset=utf-8' }))
      }

      exportZip(source = this.state.doc, name = this.safeName()) {
        if (!source) return
        const doc = clone(source)
        syncActivePage(doc)
        const readme = [
          'DSH UI 设计器导出包',
          `设计稿：${doc.title || '未命名设计'}`,
          `版本：${doc.version}`,
          '',
          'index.html  - 可直接在浏览器打开的设计稿',
          'design.json - 设计稿源数据，可重新导入设计器',
          'design.md   - AI 生成的设计系统（如有）',
          'requirements.md - 设计要求（如有）',
        ].join('\n')
        const files = [
          { name: 'index.html', data: docToHtml(doc) },
          { name: 'design.json', data: JSON.stringify(doc, null, 2) },
          { name: 'README.txt', data: readme },
        ]
        if (doc.designSystem && doc.designSystem.trim()) {
          files.push({ name: 'design.md', data: doc.designSystem })
        }
        if (doc.brief && doc.brief.text && doc.brief.text.trim()) {
          files.push({ name: 'requirements.md', data: doc.brief.text })
        }
        downloadBlob(`${name}.zip`, zipStore(files))
      }

      async exportDesign(options = {}) {
        if (!this.state.doc) return
        try {
          const doc = clone(this.state.doc)
          syncActivePage(doc)
          const blob = await buildSyskukuDesignArchive(doc, {
            includeFonts: options.includeFonts === true,
            extraFonts: this.embeddedFonts || [],
          })
          downloadBlob(`${this.safeName()}.syskukudesign`, blob)
          this.toast(this.t('designExported'), 'ok')
        } catch (error) {
          this.toast(`${this.t('designExportFail')}: ${error.message}`, 'error')
        }
      }

      setBrief(text) {
        this.commit((doc) => { doc.brief = { text } })
      }

      setDesignSystem(text) {
        this.commit((doc) => { doc.designSystem = text })
      }

      /** 手动改了 design.md 之后，把它推送进当前对话，让 agent 知道最新版设计系统 */
      async pushDesignToChat(markdown) {
        const content = typeof markdown === 'string' ? markdown.trim() : ''
        if (!content) return false
        try {
          await api('/ask', {
            method: 'POST',
            body: JSON.stringify({
              sessionId: this.sessionId,
              prompt: '我在设计器里更新了 design.md，请遵守 design.md 的要求。',
              selectionIds: [],
              mode: 'design-system-update',
            }),
          })
          this.toast(this.t('designSynced'), 'ok')
          return true
        } catch (error) {
          this.toast(`${this.t('askFail')}: ${error.message}`, 'error')
          return false
        }
      }

      async importDesign(raw, options = {}) {
        if (!raw || typeof raw !== 'object' || !Array.isArray(raw.nodes)) {
          this.toast(this.t('notDesignFile'), 'error')
          return
        }
        if (this.state.doc && this.state.doc.nodes.length && !window.confirm(this.t('designImportReplace'))) return
        try {
          const data = await api('/doc', {
            method: 'PUT',
            body: JSON.stringify({
              sessionId: this.sessionId,
              clientId: this.clientId,
              doc: raw,
              baseVersion: this.state.baseVersion,
              force: true,
            }),
          })
          reflowFrames(data.doc)
          this.embeddedFonts = Array.isArray(options.embeddedFonts) ? options.embeddedFonts : []
          if (this.embeddedFonts.length) registerEmbeddedFonts(this.embeddedFonts)
          this.patch({
            doc: data.doc,
            version: data.version,
            baseVersion: data.version,
            dirty: false,
            selection: [],
            history: { past: [], future: [] },
            conflict: null,
            incoming: null,
            fitPending: true,
          })
          if (this.state.canvas.w > 20) {
            this.patch({ fitPending: false })
            this.fitView()
          }
          this.toast(this.t('designImported'), 'ok')
        } catch (error) {
          this.toast(`${this.t('designImportFail')}: ${error.message}`, 'error')
        }
      }

      async importDesignFile(file) {
        if (!file) return
        try {
          const buffer = await file.arrayBuffer()
          const bytes = new Uint8Array(buffer)
          const isZip = bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04
          if (isZip) {
            const { doc, embeddedFonts } = await unpackSyskukuDesignArchive(bytes)
            await this.importDesign(doc, { embeddedFonts })
          } else {
            // Legacy .dshdesign JSON files remain importable even though the UI now exports the new format.
            const text = new TextDecoder().decode(bytes)
            await this.importDesign(decodeDesignFile(text), { embeddedFonts: [] })
          }
        } catch (error) {
          const message = error && (error.message === 'not-json' || error.message === 'invalid-design')
            ? this.t('notDesignFile')
            : `${this.t('designImportFail')}: ${error.message}`
          this.toast(message, 'error')
        }
      }

      copyJson() {
        if (!this.state.doc) return
        const doc = clone(this.state.doc)
        syncActivePage(doc)
        const text = JSON.stringify(doc, null, 2)
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(
            () => this.toast('已复制 JSON', 'ok'),
            () => this.toast('复制失败', 'error'),
          )
          return
        }
        const area = document.createElement('textarea')
        area.value = text
        document.body.appendChild(area)
        area.select()
        document.execCommand('copy')
        area.remove()
        this.toast('已复制 JSON', 'ok')
      }

      exportSvg(doc = this.state.doc, name = this.safeName()) {
        if (!doc) return
        downloadBlob(`${name}.svg`, new Blob([docToSvg(doc)], { type: 'image/svg+xml' }))
      }

      exportPng(doc = this.state.doc, name = this.safeName()) {
        if (!doc) return
        const svg = docToSvg(doc)
        const box = docBBox(doc) || { w: 800, h: 600 }
        const scale = 2
        const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
        const image = new Image()
        image.onload = () => {
          const canvas = document.createElement('canvas')
          canvas.width = Math.max(1, Math.ceil((box.w + 48) * scale))
          canvas.height = Math.max(1, Math.ceil((box.h + 48) * scale))
          const context = canvas.getContext('2d')
          if (!context) {
            URL.revokeObjectURL(url)
            this.toast('导出失败', 'error')
            return
          }
          context.scale(scale, scale)
          context.drawImage(image, 0, 0, canvas.width / scale, canvas.height / scale)
          canvas.toBlob((blob) => {
            URL.revokeObjectURL(url)
            if (!blob) {
              this.toast('导出失败', 'error')
              return
            }
            downloadBlob(`${name}.png`, blob)
          }, 'image/png')
        }
        image.onerror = () => {
          URL.revokeObjectURL(url)
          this.toast('导出失败', 'error')
        }
        image.src = url
      }

      /** Export PDF: one page per visible frame (raster, white page background). */
      async exportPdf(doc = this.state.doc, name = this.safeName()) {
        if (!doc) return
        try {
          const frames = doc.nodes.filter((node) => node.type === 'frame' && node.visible !== false)
          const sources = frames.length
            ? frames.map((frame) => {
              const sub = clone(doc)
              syncActivePage(sub)
              sub.nodes = [clone(frame)]
              sub.pages = [{ id: sub.activePageId, name: frame.name || '画板', nodes: sub.nodes }]
              sub.title = frame.name || doc.title || '画板'
              return sub
            })
            : [doc]
          const pages = []
          for (const source of sources) pages.push(await rasterizeDocToJpeg(source, 1.5))
          const pdf = pdfFromJpegPages(pages)
          downloadBlob(`${name}.pdf`, new Blob([pdf], { type: 'application/pdf' }))
          this.toast(this.t('pdfExported', { n: pages.length }), 'ok')
        } catch (error) {
          this.toast(`${this.t('exportPdfFail')}: ${error.message}`, 'error')
        }
      }

      /** A one-frame document used by the per-artboard export button. */
      artboardDoc(frameId) {
        const doc = this.state.doc
        if (!doc) return null
        const frame = doc.nodes.find((node) => node.id === frameId && node.type === 'frame')
        if (!frame) return null
        const sub = clone(doc)
        syncActivePage(sub)
        sub.nodes = [clone(frame)]
        sub.pages = [{ id: sub.activePageId, name: frame.name || '画板', nodes: sub.nodes }]
        sub.title = frame.name || doc.title || '画板'
        return sub
      }

      /** Export just one artboard (frame) as html / zip / svg / png / pdf / json. */
      exportArtboard(frameId, format) {
        const doc = this.artboardDoc(frameId)
        if (!doc) return
        const frame = doc.nodes[0]
        const suffix = String(frame.name || 'frame').replace(/[\\/:*?"<>|]+/g, '-').trim().slice(0, 40) || 'frame'
        const name = `${this.safeName()}-${suffix}`
        if (format === 'html') return this.exportHtml(doc, name)
        if (format === 'zip') return this.exportZip(doc, name)
        if (format === 'svg') return this.exportSvg(doc, name)
        if (format === 'png') return this.exportPng(doc, name)
        if (format === 'pdf') return this.exportPdf(doc, name)
        if (format === 'json') {
          downloadBlob(`${name}.json`, new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' }))
        }
      }

      async ask() {
        const prompt = this.state.askDraft.trim()
        const comments = this.pageComments()
        if (!prompt && comments.length === 0) {
          this.toast(this.t('sendFirst'), 'warn')
          return
        }
        this.patch({ askSending: true })
        try {
          await this.flushSave()
          await api('/ask', {
            method: 'POST',
            body: JSON.stringify({
              sessionId: this.sessionId,
              prompt: this.fastDraftPrompt(prompt || this.t('commentPrompt')),
              selectionIds: this.state.selection,
              comments: comments.map((comment, index) => ({
                index: index + 1,
                nodeId: comment.nodeId,
                nodeName: comment.nodeName,
                parentId: comment.parentId,
                parentName: comment.parentName,
                x: comment.x,
                y: comment.y,
                text: comment.text,
              })),
            }),
          })
          const sent = new Set(comments.map((comment) => comment.id))
          if (sent.size) {
            this.commit((doc) => { doc.comments = (doc.comments || []).filter((comment) => !sent.has(comment.id)) })
          }
          this.patch({ askSending: false, askDraft: '', commentPick: false })
          this.toast(this.t('askQueued'), 'ok')
        } catch (error) {
          this.patch({ askSending: false })
          this.toast(`${this.t('askFail')}: ${error.message}`, 'error')
        }
      }

      async askDesignSystem(draft = {}) {
        try {
          await api('/ask', {
            method: 'POST',
            body: JSON.stringify({
              sessionId: this.sessionId,
              prompt: this.fastDraftPrompt('请根据我的设计要求和当前画布，生成一份可直接执行的 design.md 设计系统。'),
              selectionIds: [],
              mode: 'design-system',
              // Send whatever is currently typed in the panel, even if it wasn't saved yet.
              brief: typeof draft.brief === 'string' ? draft.brief : undefined,
            }),
          })
          this.toast('已发给 AI，生成后会自动保存到 design.md', 'ok')
          return true
        } catch (error) {
          this.toast(`${this.t('askFail')}: ${error.message}`, 'error')
          return false
        }
      }

      async checkUpdate() {
        if (this.state.checkingUpdate) return null
        this.patch({ checkingUpdate: true })
        try {
          const data = await api('/update')
          this.patch({ checkingUpdate: false, pluginVersion: data && data.current ? data.current : this.state.pluginVersion })
          if (!data || data.ok === false) return null
          if (data.hasUpdate && data.latest && data.latest !== this.dismissedUpdate) {
            this.patch({ updateInfo: {
              ...data,
              installCommand: data.installCommand || 'pnpm add github:syskuku/syskuku-dsh-design',
            } })
          }
          return data
        } catch (error) {
          this.patch({ checkingUpdate: false })
          return null
        }
      }

      startUpdateChecks() {
        if (this.updateTimer) return
        this.checkUpdate()
        this.updateTimer = setInterval(() => this.checkUpdate(), 30 * 60 * 1000)
      }

      dismissUpdate() {
        const version = this.state.updateInfo && this.state.updateInfo.latest
        if (version) {
          this.dismissedUpdate = version
          try { localStorage.setItem('dsh.designer.update.dismissed', version) } catch { /* storage may be unavailable */ }
        }
        this.patch({ updateInfo: null })
      }

      t(key, vars) {
        const dict = dictionaries[(this.locale || 'zh')] || ZH
        let text = dict[key] || ZH[key] || key
        if (vars) {
          for (const [name, value] of Object.entries(vars)) text = text.replace(`{${name}}`, String(value))
        }
        return text
      }

      dispose() {
        if (this.saveTimer) clearTimeout(this.saveTimer)
        if (this.pollTimer) clearInterval(this.pollTimer)
        if (this.updateTimer) clearInterval(this.updateTimer)
        if (this.toastTimer) clearTimeout(this.toastTimer)
        if (this.events) {
          this.events.close()
          this.events = null
        }
        this.detachPointer()
        if (this.state.dirty) this.save()
        this.disposed = true
        this.listeners.clear()
      }
    }

    const CSS = `
      .dsh-ds-root, .dsh-ds-root * { box-sizing: border-box; }
      .dsh-ds-root {
        --ds-bg: var(--dsw-alias-bg-base);
        --ds-panel: var(--dsw-alias-bg-layer-1);
        --ds-panel-2: var(--dsw-alias-bg-layer-2);
        --ds-line: var(--dsw-alias-border-l1);
        --ds-line-2: var(--dsw-alias-border-l2);
        --ds-text: var(--dsw-alias-label-primary);
        --ds-muted: var(--dsw-alias-label-secondary);
        --ds-accent: var(--dsw-alias-brand-primary);
        --ds-danger: var(--dsw-alias-state-error-primary);
        height: 100%;
        position: relative;
        min-height: 0;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        background: var(--ds-bg);
        color: var(--ds-text);
        font: inherit;
        font-size: 12px;
        line-height: 1.4;
      }
      .dsh-ds-root button { font: inherit; color: inherit; }
      .dsh-ds-root input, .dsh-ds-root textarea, .dsh-ds-root select { font: inherit; color: inherit; }
      .dsh-ds-toolbar {
        display: flex; align-items: center; flex-wrap: wrap; gap: 4px;
        min-height: 38px; padding: 4px 6px;
        border-bottom: 1px solid var(--ds-line);
        background: var(--ds-panel);
        position: relative;
        overflow: visible;
      }
      .dsh-ds-divider { width: 1px; height: 18px; background: var(--ds-line); margin: 0 3px; flex: none; }
      .dsh-ds-pages {
        position: relative; display: flex; align-items: center; gap: 2px; padding: 0;
        overflow-x: auto; overflow-y: hidden; flex: 1 1 0; min-width: 0;
        scrollbar-width: none;
      }
      .dsh-ds-pages::-webkit-scrollbar { display: none; }
      .dsh-ds-pages.compact { overflow: visible; }
      .dsh-ds-pages-measure {
        position: absolute; left: 0; top: 0; display: flex; align-items: center; gap: 2px;
        visibility: hidden; pointer-events: none; white-space: nowrap;
      }
      .dsh-ds-pagecompact { position: relative; flex: none; }
      .dsh-ds-pagecompact-btn {
        display: inline-flex; align-items: center; gap: 4px; height: 24px; max-width: 150px; padding: 0 8px;
        border: 1px solid var(--ds-line); border-radius: 6px; background: var(--ds-bg); color: var(--ds-text);
        font-size: 11px; cursor: pointer; white-space: nowrap;
      }
      .dsh-ds-pagecompact-btn:hover { background: var(--ds-panel-2); }
      .dsh-ds-pagemenu {
        position: absolute; top: calc(100% + 4px); left: 0; z-index: 45;
        display: flex; flex-direction: column; gap: 2px; min-width: 160px; padding: 4px;
        border: 1px solid var(--ds-line); border-radius: 8px; background: var(--ds-panel);
        box-shadow: 0 10px 26px rgba(15,23,42,.2);
      }
      .dsh-ds-pagemenu button {
        display: flex; align-items: center; gap: 4px; height: 26px; padding: 0 8px; border: 0;
        border-radius: 5px; background: transparent; color: var(--ds-text); font-size: 11px;
        text-align: left; cursor: pointer; white-space: nowrap;
      }
      .dsh-ds-pagemenu button:hover { background: var(--ds-panel-2); }
      .dsh-ds-pagemenu button.on { color: var(--ds-accent); }
      .dsh-ds-pagemenu-row { display: flex; align-items: center; gap: 2px; }
      .dsh-ds-pagemenu .dsh-ds-pagemenu-name { flex: 1; min-width: 0; justify-content: flex-start; }
      .dsh-ds-pagemenu .dsh-ds-mini { width: 22px; height: 22px; flex: none; padding: 0; }
      .dsh-ds-pagemenu .dsh-ds-input { width: 110px; flex: 1; min-width: 0; height: 24px; }
      .dsh-ds-page {
        display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 11px;
        border: 1px solid transparent; border-radius: 6px; color: var(--ds-muted);
        cursor: default; white-space: nowrap; flex: none; user-select: none;
      }
      .dsh-ds-page:hover { background: var(--ds-panel-2); color: var(--ds-text); }
      .dsh-ds-page.active { background: var(--ds-panel); border-color: var(--ds-line); color: var(--ds-text); }
      .dsh-ds-page-name { max-width: 140px; overflow: hidden; text-overflow: ellipsis; font-size: 11px; }
      .dsh-ds-page-close {
        width: 16px; height: 16px; padding: 0; border: 0; border-radius: 4px;
        background: transparent; color: var(--ds-muted); cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center;
      }
      .dsh-ds-page-close:hover { background: var(--ds-panel-2); color: var(--ds-danger); }
      .dsh-ds-page-add {
        display: inline-flex; align-items: center; gap: 3px; height: 24px; padding: 0 7px;
        border: 1px dashed var(--ds-line); border-radius: 6px; background: transparent;
        color: var(--ds-muted); cursor: pointer; font-size: 10px; flex: none; white-space: nowrap;
      }
      .dsh-ds-page-add:hover { color: var(--ds-accent); border-color: var(--ds-accent); }
      .dsh-ds-spacer { flex: 1; min-width: 2px; }
      .dsh-ds-iconbtn {
        display: inline-flex; align-items: center; justify-content: center;
        width: 26px; height: 26px; flex: none; padding: 0;
        border: 1px solid transparent; border-radius: 6px;
        background: transparent; color: var(--ds-muted);
        cursor: pointer;
      }
      .dsh-ds-iconbtn:hover { background: var(--ds-panel-2); color: var(--ds-text); }
      .dsh-ds-iconbtn.active { background: var(--ds-panel-2); color: var(--ds-accent); border-color: var(--ds-line); }
      .dsh-ds-iconbtn:disabled { opacity: .38; cursor: default; }
      .dsh-ds-save {
        width: 7px; height: 7px; border-radius: 50%;
        background: var(--dsw-alias-state-success-primary);
        flex: none; margin: 0 4px;
      }
      .dsh-ds-save.dirty { background: var(--dsw-alias-state-warn-primary); }
      .dsh-ds-save.saving { background: var(--ds-accent); animation: dsh-ds-pulse 1s infinite; }
      @keyframes dsh-ds-pulse { 50% { opacity: .35; } }
      .dsh-ds-zoom {
        display: inline-flex; align-items: center; gap: 2px;
        min-width: 38px; height: 24px; padding: 0 4px;
        border: 1px solid transparent; border-radius: 6px;
        background: transparent; color: var(--ds-muted);
        font-variant-numeric: tabular-nums; cursor: pointer;
      }
      .dsh-ds-zoom:hover { background: var(--ds-panel-2); color: var(--ds-text); }
      .dsh-ds-zoomwrap { position: relative; flex: none; }
      .dsh-ds-zoommenu {
        position: absolute; top: calc(100% + 4px); right: 0; z-index: 45;
        display: flex; flex-direction: column; gap: 2px; min-width: 86px; padding: 4px;
        border: 1px solid var(--ds-line); border-radius: 8px; background: var(--ds-panel);
        box-shadow: 0 10px 26px rgba(15,23,42,.2);
      }
      .dsh-ds-zoommenu button {
        height: 24px; padding: 0 8px; border: 0; border-radius: 5px; background: transparent;
        color: var(--ds-text); font-size: 11px; text-align: left; cursor: pointer; white-space: nowrap;
      }
      .dsh-ds-zoommenu button:hover { background: var(--ds-panel-2); color: var(--ds-accent); }
      .dsh-ds-zoommenu-divider { height: 1px; background: var(--ds-line); margin: 2px 4px; }
      .dsh-ds-main { flex: 1; min-height: 0; display: flex; }
      .dsh-ds-panel {
        width: 188px; flex: none; min-height: 0;
        display: flex; flex-direction: column;
        background: var(--ds-panel);
      }
      .dsh-ds-panel.right { width: 232px; border-left: 1px solid var(--ds-line); }
      .dsh-ds-panel.left { border-right: 1px solid var(--ds-line); }
      .dsh-ds-panel-head {
        display: flex; align-items: center; gap: 6px;
        height: 32px; padding: 0 8px 0 10px;
        border-bottom: 1px solid var(--ds-line);
        color: var(--ds-muted); font-size: 11px; font-weight: 600;
        letter-spacing: .02em; text-transform: uppercase;
      }
      .dsh-ds-panel-head .dsh-ds-iconbtn { margin-left: auto; width: 24px; height: 24px; }
      .dsh-ds-scroll { flex: 1; min-height: 0; overflow: auto; }
      .dsh-ds-layers { padding: 4px 0 12px; }
      .dsh-ds-layer {
        display: flex; align-items: center; gap: 4px;
        height: 26px; padding: 0 6px 0 4px;
        cursor: default; user-select: none;
      }
      .dsh-ds-layer:hover { background: var(--ds-panel-2); }
      .dsh-ds-layer.selected { background: color-mix(in srgb, var(--ds-accent) 14%, transparent); }
      .dsh-ds-layer-guides { display: inline-flex; align-self: stretch; flex: none; pointer-events: none; }
      .dsh-ds-layer-guides i { display: block; width: 14px; flex: none; position: relative; }
      .dsh-ds-layer-guides i::before {
        content: ''; position: absolute; left: 6px; top: -6px; bottom: -6px;
        border-left: 1px solid var(--ds-line);
      }
      .dsh-ds-layer-count { flex: none; margin-left: auto; color: var(--ds-muted); font-size: 10px; padding: 0 4px; }
      .dsh-ds-layer.drop-inside { background: color-mix(in srgb, var(--ds-accent) 24%, transparent); box-shadow: inset 0 0 0 1px var(--ds-accent); }
      .dsh-ds-layer.drop-before { box-shadow: inset 0 2px 0 var(--ds-accent); }
      .dsh-ds-layer.drop-after { box-shadow: inset 0 -2px 0 var(--ds-accent); }
      .dsh-ds-droproot {
        margin: 4px 8px 10px; padding: 6px 8px; border: 1px dashed var(--ds-line); border-radius: 6px;
        font-size: 11px; color: var(--ds-muted); text-align: center; line-height: 1.5;
      }
      .dsh-ds-droproot.active { border-color: var(--ds-accent); color: var(--ds-text); }
      .dsh-ds-layer-caret {
        width: 16px; height: 18px; display: inline-flex; align-items: center; justify-content: center;
        border: 0; background: transparent; color: var(--ds-muted); padding: 0; cursor: pointer;
        flex: none;
      }
      .dsh-ds-layer-glyph { width: 16px; height: 16px; display: inline-flex; align-items: center; justify-content: center; color: var(--ds-muted); flex: none; }
      .dsh-ds-layer-name {
        flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        font-size: 12px; color: var(--ds-text);
      }
      .dsh-ds-layer-actions { display: none; align-items: center; gap: 1px; }
      .dsh-ds-layer:hover .dsh-ds-layer-actions,
      .dsh-ds-layer.selected .dsh-ds-layer-actions { display: flex; }
      .dsh-ds-mini {
        width: 18px; height: 18px; padding: 0; border: 0; border-radius: 4px;
        display: inline-flex; align-items: center; justify-content: center;
        background: transparent; color: var(--ds-muted); cursor: pointer;
      }
      .dsh-ds-mini:hover { background: var(--ds-panel-2); color: var(--ds-text); }
      .dsh-ds-mini.on { color: var(--ds-accent); }
      .dsh-ds-canvas {
        position: relative; flex: 1; min-width: 0; min-height: 0; overflow: hidden;
        background-color: var(--ds-bg);
        background-image: radial-gradient(circle, var(--ds-line) 1px, transparent 1px);
        touch-action: none; user-select: none;
      }
      .dsh-ds-canvas.hand { cursor: grab; }
      .dsh-ds-canvas.hand:active { cursor: grabbing; }
      .dsh-ds-scene { position: absolute; left: 0; top: 0; transform-origin: 0 0; will-change: transform; }
      .dsh-ds-node { position: absolute; }
      .dsh-ds-frame-label {
        position: absolute; left: 0; white-space: nowrap; color: var(--ds-muted);
        pointer-events: auto; user-select: none; cursor: default;
      }
      .dsh-ds-sel {
        position: absolute; pointer-events: none;
        border-style: solid; border-color: var(--ds-accent);
        box-shadow: 0 0 0 1px color-mix(in srgb, var(--ds-accent) 25%, transparent);
      }
      .dsh-ds-handle {
        position: absolute; pointer-events: auto;
        background: #fff; border-style: solid; border-color: var(--ds-accent);
        border-radius: 2px; box-shadow: 0 0 0 1px rgba(255,255,255,.65);
      }
      .dsh-ds-handle.nw, .dsh-ds-handle.se { cursor: nwse-resize; }
      .dsh-ds-handle.ne, .dsh-ds-handle.sw { cursor: nesw-resize; }
      .dsh-ds-handle.n, .dsh-ds-handle.s { cursor: ns-resize; }
      .dsh-ds-handle.e, .dsh-ds-handle.w { cursor: ew-resize; }
      .dsh-ds-guide { position: absolute; background: var(--ds-accent); pointer-events: none; opacity: .9; }
      .dsh-ds-hover { position: absolute; pointer-events: none; border: 1px solid color-mix(in srgb, var(--ds-accent) 65%, transparent); }
      .dsh-ds-selection-bar {
        position: absolute; display: flex; align-items: center; gap: 2px;
        padding: 3px; border: 1px solid var(--ds-line); border-radius: 8px;
        background: var(--ds-panel); box-shadow: 0 6px 18px rgba(15,23,42,.16);
        pointer-events: auto; white-space: nowrap;
      }
      .dsh-ds-selection-bar-btn {
        width: 26px; height: 26px; padding: 0; flex: none;
        display: inline-flex; align-items: center; justify-content: center;
        border: 0; border-radius: 6px; background: transparent; color: var(--ds-text); cursor: pointer;
      }
      .dsh-ds-selection-bar-btn:hover { background: var(--ds-panel-2); color: var(--ds-accent); }
      .dsh-ds-selection-bar-btn.danger:hover { color: var(--ds-danger); }
      .dsh-ds-selection-bar-name {
        max-width: 120px; overflow: hidden; text-overflow: ellipsis;
        padding: 0 6px 0 4px; color: var(--ds-muted); font-size: 10px;
      }
      .dsh-ds-pin {
        position: absolute; width: 22px; height: 22px; border-radius: 11px 11px 11px 2px;
        display: flex; align-items: center; justify-content: center;
        background: var(--ds-accent); color: #fff; font-size: 11px; font-weight: 700;
        box-shadow: 0 3px 10px rgba(15,23,42,.28); cursor: default; user-select: none;
        border: 1.5px solid #fff;
      }
      .dsh-ds-comment-draft {
        position: absolute; z-index: 25; display: flex; flex-direction: column; gap: 6px;
        padding: 8px; border: 1px solid var(--ds-line); border-radius: 10px;
        background: var(--ds-panel); box-shadow: 0 14px 36px rgba(15,23,42,.26);
      }
      .dsh-ds-comment-draft-head {
        display: flex; align-items: center; gap: 4px; color: var(--ds-muted); font-size: 10px;
        max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .dsh-ds-comment-draft-actions { display: flex; gap: 4px; }
      .dsh-ds-comment-list { display: flex; flex-direction: column; gap: 4px; }
      .dsh-ds-comment-item {
        display: flex; align-items: flex-start; gap: 6px;
        padding: 6px; border: 1px solid var(--ds-line); border-radius: 8px; background: var(--ds-bg);
      }
      .dsh-ds-comment-index {
        flex: none; width: 16px; height: 16px; border-radius: 8px;
        display: inline-flex; align-items: center; justify-content: center;
        background: var(--ds-accent); color: #fff; font-size: 9px; font-weight: 700;
      }
      .dsh-ds-comment-body { flex: 1; min-width: 0; }
      .dsh-ds-comment-text { font-size: 11px; line-height: 1.45; word-break: break-word; }
      .dsh-ds-comment-target { margin-top: 2px; color: var(--ds-muted); font-size: 10px; }
      .dsh-ds-weight-row { display: flex; align-items: center; gap: 8px; }
      .dsh-ds-range { flex: 1; min-width: 0; accent-color: var(--ds-accent); height: 22px; }
      .dsh-ds-weight-value {
        flex: none; min-width: 28px; text-align: right; font-size: 11px; font-weight: 500;
        font-variant-numeric: tabular-nums;
      }
      input.dsh-ds-weight-value {
        min-width: 0; height: 22px; border: 1px solid var(--ds-line); border-radius: 5px;
        background: var(--ds-bg); color: var(--ds-text); text-align: center; font-family: inherit;
        outline: none;
      }
      input.dsh-ds-weight-value:focus { border-color: var(--ds-accent); background: var(--ds-panel); }
      .dsh-ds-about-links { display: flex; flex-direction: column; gap: 5px; margin-top: 2px; }
      .dsh-ds-about-link {
        display: flex; align-items: center; gap: 7px; height: 30px; padding: 0 9px;
        border: 1px solid var(--ds-line); border-radius: 8px; background: var(--ds-bg);
        color: var(--ds-text); text-decoration: none; font-size: 12px;
      }
      .dsh-ds-about-link:hover { border-color: var(--ds-accent); background: var(--ds-panel-2); }
      .dsh-ds-about-url { margin-left: auto; color: var(--ds-muted); font-size: 10px; }
      .dsh-ds-about-star {
        display: flex; align-items: flex-start; gap: 7px; margin-top: 2px; padding: 8px 9px;
        border: 1px solid color-mix(in srgb, var(--ds-accent) 35%, var(--ds-line));
        border-radius: 8px; background: color-mix(in srgb, var(--ds-accent) 8%, transparent);
        color: var(--ds-text); font-size: 11px; line-height: 1.5;
      }
      .dsh-ds-update-howto { font-size: 12px; color: var(--ds-text); margin-top: 4px; }
      .dsh-ds-update-cmd {
        margin: 0; padding: 10px 12px; border: 1px solid var(--ds-line); border-radius: 8px;
        background: var(--ds-bg); color: var(--ds-text);
        font: 12px/1.5 ui-monospace, "Cascadia Code", Consolas, monospace;
        overflow-x: auto; white-space: pre; user-select: all;
      }
      .dsh-ds-update-note {
        padding: 7px 9px; border-radius: 8px; font-size: 11px; line-height: 1.5;
        color: var(--ds-text);
        border: 1px solid color-mix(in srgb, var(--ds-accent) 35%, var(--ds-line));
        background: color-mix(in srgb, var(--ds-accent) 8%, transparent);
      }
      .dsh-ds-update-hint { font-size: 11px; line-height: 1.5; color: var(--ds-muted); }
      .dsh-ds-update-missing-title { margin-top: 4px; font-size: 11px; font-weight: 600; color: var(--ds-text); }
      .dsh-ds-update-missing {
        margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 4px;
        font-size: 11px; line-height: 1.5; color: var(--ds-muted);
      }
      .dsh-ds-empty {
        position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
        padding: 16px; pointer-events: none;
      }
      .dsh-ds-empty-card {
        pointer-events: auto; width: min(340px, 100%);
        border: 1px solid var(--ds-line); border-radius: 14px;
        background: var(--ds-panel); box-shadow: 0 18px 50px rgba(15,23,42,.12);
        padding: 18px; text-align: center;
      }
      .dsh-ds-empty-card h3 { margin: 8px 0 4px; font-size: 14px; font-weight: 600; }
      .dsh-ds-empty-card p { margin: 0 0 12px; color: var(--ds-muted); font-size: 12px; }
      .dsh-ds-presets { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
      .dsh-ds-preset {
        border: 1px solid var(--ds-line); border-radius: 8px; background: var(--ds-bg);
        padding: 8px 6px; cursor: pointer; text-align: left;
      }
      .dsh-ds-preset:hover { border-color: var(--ds-accent); background: var(--ds-panel-2); }
      .dsh-ds-preset b { display: block; font-size: 12px; font-weight: 600; }
      .dsh-ds-preset span { color: var(--ds-muted); font-size: 11px; }
      .dsh-ds-status {
        position: absolute; left: 8px; bottom: 8px; display: flex; align-items: center; gap: 8px;
        max-width: calc(100% - 16px); padding: 3px 8px; border: 1px solid var(--ds-line);
        border-radius: 999px; background: color-mix(in srgb, var(--ds-panel) 88%, transparent);
        color: var(--ds-muted); font-size: 11px; pointer-events: none;
        backdrop-filter: blur(6px);
      }
      .dsh-ds-status strong { color: var(--ds-text); font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .dsh-ds-inspector { padding: 10px 10px 22px; }
      .dsh-ds-section { margin-bottom: 14px; }
      .dsh-ds-section-title { color: var(--ds-muted); font-size: 10px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; margin: 0 0 6px; }
      .dsh-ds-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
      .dsh-ds-field { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
      .dsh-ds-field > span { color: var(--ds-muted); font-size: 10px; }
      .dsh-ds-input {
        width: 100%; height: 26px; padding: 0 7px;
        border: 1px solid var(--ds-line); border-radius: 6px;
        background: var(--ds-bg); color: var(--ds-text); outline: none;
        font-size: 12px;
      }
      .dsh-ds-input:focus { border-color: var(--ds-accent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--ds-accent) 18%, transparent); }
      .dsh-ds-input.mono { font-variant-numeric: tabular-nums; }
      textarea.dsh-ds-input { height: 64px; padding: 5px 7px; resize: vertical; line-height: 1.4; }
      .dsh-ds-color-row { display: flex; align-items: center; gap: 6px; }
      .dsh-ds-swatch {
        width: 26px; height: 26px; padding: 0; border: 1px solid var(--ds-line);
        border-radius: 6px; background: transparent; cursor: pointer; overflow: hidden; flex: none;
      }
      .dsh-ds-swatch input { width: 40px; height: 40px; margin: -7px; border: 0; padding: 0; cursor: pointer; }
      .dsh-ds-seg { display: flex; gap: 2px; padding: 2px; border: 1px solid var(--ds-line); border-radius: 6px; background: var(--ds-bg); }
      .dsh-ds-seg button {
        flex: 1; height: 22px; border: 0; border-radius: 4px; background: transparent;
        color: var(--ds-muted); cursor: pointer; font-size: 11px; padding: 0 4px;
      }
      .dsh-ds-seg button.on { background: var(--ds-panel-2); color: var(--ds-text); box-shadow: 0 1px 2px rgba(0,0,0,.08); }
      .dsh-ds-actions { display: flex; gap: 4px; flex-wrap: wrap; }
      .dsh-ds-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 5px;
        height: 26px; padding: 0 8px; border: 1px solid var(--ds-line); border-radius: 6px;
        background: var(--ds-bg); color: var(--ds-text); cursor: pointer; font-size: 11px;
      }
      .dsh-ds-btn:hover { background: var(--ds-panel-2); }
      .dsh-ds-btn.primary { background: var(--ds-accent); border-color: var(--ds-accent); color: #fff; }
      .dsh-ds-btn.primary:hover { filter: brightness(1.05); }
      .dsh-ds-btn.danger { color: var(--ds-danger); }
      .dsh-ds-btn:disabled { opacity: .4; cursor: default; }
      .dsh-ds-doc-title { font-size: 13px; font-weight: 600; }
      .dsh-ds-muted { color: var(--ds-muted); }
      .dsh-ds-kv { display: flex; justify-content: space-between; gap: 8px; padding: 3px 0; color: var(--ds-muted); }
      .dsh-ds-kv b { color: var(--ds-text); font-weight: 500; }
      .dsh-ds-stage { position: relative; flex: 1; min-width: 0; min-height: 0; display: flex; }
      .dsh-ds-askdock {
        position: absolute; left: 50%; bottom: 62px; transform: translateX(-50%);
        z-index: 26; width: min(380px, calc(100% - 24px)); max-width: 380px;
        display: flex; flex-direction: column; align-items: stretch; gap: 5px;
      }
      .dsh-ds-dock {
        position: absolute; left: 50%; bottom: 10px; transform: translateX(-50%);
        z-index: 25; display: flex; align-items: center; gap: 2px;
        padding: 4px 6px; border: 1px solid var(--ds-line); border-radius: 18px;
        background: var(--ds-panel); box-shadow: 0 10px 30px rgba(15,23,42,.16);
        backdrop-filter: blur(8px); white-space: nowrap;
      }
      .dsh-ds-dock-btn {
        width: 30px; height: 30px; border: 0; border-radius: 9px; background: transparent;
        display: inline-flex; align-items: center; justify-content: center;
        color: var(--ds-text); cursor: pointer; flex: none;
      }
      .dsh-ds-dock-btn:hover { background: var(--ds-panel-2); }
      .dsh-ds-dock-btn.on { background: color-mix(in srgb, var(--ds-accent) 16%, transparent); color: var(--ds-accent); }
      .dsh-ds-dock-divider { width: 1px; height: 18px; background: var(--ds-line); margin: 0 3px; flex: none; }
      .dsh-ds-dock-ask {
        display: inline-flex; align-items: center; gap: 5px; height: 30px; padding: 0 10px;
        border: 0; border-radius: 10px; background: transparent; color: var(--ds-text);
        font-size: 12px; font-weight: 500; cursor: pointer; flex: none;
      }
      .dsh-ds-dock-ask:hover { background: var(--ds-panel-2); }
      .dsh-ds-dock-ask.on { background: color-mix(in srgb, var(--ds-accent) 16%, transparent); color: var(--ds-accent); }
      .dsh-ds-askrow { display: flex; align-items: center; gap: 4px; width: 100%; }
      .dsh-ds-askcomment {
        width: 36px; height: 36px; flex: none; align-self: center; padding: 0; border-radius: 999px;
        display: inline-flex; align-items: center; justify-content: center;
        border: 1px solid var(--ds-line); background: var(--ds-panel); color: var(--ds-muted);
        cursor: pointer; box-shadow: 0 8px 24px rgba(15,23,42,.16);
      }
      .dsh-ds-askcomment:hover { color: var(--ds-text); border-color: var(--ds-accent); }
      .dsh-ds-askcomment.on { background: var(--ds-accent); border-color: var(--ds-accent); color: #fff; }
      .dsh-ds-ask {
        position: relative; flex: 1; min-width: 0;
        min-height: 36px;
        display: flex; align-items: center; gap: 3px;
        padding: 4px 5px 4px 7px;
        border: 1px solid var(--ds-line); border-radius: 999px;
        background: var(--ds-panel);
        box-shadow: 0 8px 24px rgba(15,23,42,.16);
      }
      .dsh-ds-ask .dsh-ds-queuebtn {
        width: auto; height: 26px; flex: none; padding: 0 8px; border: 0; border-radius: 999px;
        display: inline-flex; align-items: center; justify-content: center; gap: 3px;
        font-size: 11px; white-space: nowrap;
        background: color-mix(in srgb, var(--ds-accent) 14%, transparent); color: var(--ds-accent); cursor: pointer;
      }
      .dsh-ds-ask .dsh-ds-queuebtn:hover { background: color-mix(in srgb, var(--ds-accent) 24%, transparent); }
      .dsh-ds-askqueue {
        width: 100%; display: flex; flex-direction: column; gap: 4px;
        max-height: 188px; overflow: auto; padding: 5px;
        border: 1px solid var(--ds-line); border-radius: 16px;
        background: var(--ds-panel); box-shadow: 0 10px 26px rgba(15,23,42,.16);
        backdrop-filter: blur(8px);
      }
      .dsh-ds-askqueue-title {
        display: flex; align-items: center; gap: 5px; padding: 2px 6px 0;
        font-size: 10px; color: var(--ds-muted);
      }
      .dsh-ds-askqueue-item {
        display: flex; align-items: flex-start; gap: 6px; padding: 5px 6px;
        border-radius: 12px; background: var(--ds-bg);
      }
      .dsh-ds-askqueue-num {
        flex: none; width: 16px; height: 16px; border-radius: 999px;
        display: inline-flex; align-items: center; justify-content: center;
        background: var(--ds-accent); color: #fff; font-size: 9px; font-weight: 700;
      }
      .dsh-ds-askqueue-body { flex: 1; min-width: 0; }
      .dsh-ds-askqueue-target { font-size: 10px; color: var(--ds-muted); }
      .dsh-ds-askqueue-text { font-size: 11px; line-height: 1.45; word-break: break-word; }
      .dsh-ds-ask-target-chip {
        display: flex; align-items: center; gap: 5px; max-width: 100%;
        padding: 3px 8px; border-radius: 999px; font-size: 10px;
        color: var(--ds-accent); border: 1px solid color-mix(in srgb, var(--ds-accent) 40%, var(--ds-line));
        background: color-mix(in srgb, var(--ds-panel) 92%, transparent);
      }
      .dsh-ds-ask-dot {
        flex: none; height: 22px; padding: 0 6px; border-radius: 999px;
        display: inline-flex; align-items: center; justify-content: center;
        font-size: 9px; font-weight: 700; letter-spacing: .04em;
        color: var(--ds-accent); background: color-mix(in srgb, var(--ds-accent) 14%, transparent);
      }
      .dsh-ds-ask-input {
        flex: 1; min-width: 0; min-height: 26px; max-height: 84px; resize: none;
        border: 0; border-radius: 0; background: transparent; color: var(--ds-text);
        padding: 5px 3px; outline: none; line-height: 1.4; font-size: 12px;
      }
      .dsh-ds-ask-input:focus { box-shadow: none; }
      .dsh-ds-send {
        width: 28px; height: 28px; flex: none; border: 0; border-radius: 999px;
        background: var(--ds-accent); color: #fff; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center;
      }
      .dsh-ds-root .dsh-ds-send { color: #fff; }
      .dsh-ds-send:disabled { opacity: .4; cursor: default; }
      .dsh-ds-toast {
        position: absolute; left: 50%; bottom: 58px; transform: translateX(-50%);
        max-width: calc(100% - 24px); padding: 7px 12px; border-radius: 8px;
        background: var(--ds-panel); border: 1px solid var(--ds-line);
        box-shadow: 0 10px 30px rgba(15,23,42,.18); font-size: 11px; z-index: 30;
        pointer-events: none; text-align: center;
      }
      .dsh-ds-toast.ok { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 50%, var(--ds-line)); }
      .dsh-ds-toast.error { border-color: color-mix(in srgb, var(--ds-danger) 55%, var(--ds-line)); color: var(--ds-danger); }
      .dsh-ds-exports {
        position: absolute; right: 8px; top: 36px; z-index: 40; width: 132px;
        border: 1px solid var(--ds-line); border-radius: 8px; background: var(--ds-panel);
        box-shadow: 0 14px 34px rgba(15,23,42,.2); padding: 4px;
      }
      .dsh-ds-exports button {
        display: flex; width: 100%; align-items: center; height: 27px; padding: 0 8px;
        border: 0; border-radius: 5px; background: transparent; color: var(--ds-text);
        cursor: pointer; font-size: 11px; text-align: left;
      }
      .dsh-ds-exports button:hover { background: var(--ds-panel-2); }
      .dsh-ds-bottom {
        flex: none; border-top: 1px solid var(--ds-line); background: var(--ds-panel);
        height: 196px; display: flex; flex-direction: column;
      }
      .dsh-ds-tabs { display: flex; align-items: center; gap: 2px; height: 31px; padding: 0 6px; border-bottom: 1px solid var(--ds-line); }
      .dsh-ds-tab {
        height: 24px; padding: 0 9px; border: 0; border-radius: 5px; background: transparent;
        color: var(--ds-muted); cursor: pointer; font-size: 11px;
      }
      .dsh-ds-tab.on { background: var(--ds-panel-2); color: var(--ds-text); }
      .dsh-ds-tabs .dsh-ds-spacer { flex: 1; }
      .dsh-ds-textedit {
        position: absolute; z-index: 20; padding: 0; margin: 0; resize: none;
        outline: none; overflow: hidden; background: rgba(255,255,255,.94);
        box-shadow: 0 0 0 2px color-mix(in srgb, var(--ds-accent) 25%, transparent);
      }
      .dsh-ds-spin { width: 16px; height: 16px; border: 2px solid var(--ds-line); border-top-color: var(--ds-accent); border-radius: 50%; animation: dsh-ds-rotate .8s linear infinite; }
      @keyframes dsh-ds-rotate { to { transform: rotate(360deg); } }
      .dsh-ds-center { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; color: var(--ds-muted); padding: 24px; text-align: center; }
      .dsh-ds-header {
        display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px;
        border: 1px solid transparent; border-radius: 6px; background: transparent;
        color: var(--dsw-alias-label-secondary); cursor: pointer; padding: 0;
      }
      .dsh-ds-header:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
      .dsh-ds-banner {
        display: flex; align-items: center; gap: 8px; padding: 6px 8px;
        border-bottom: 1px solid var(--ds-line); background: color-mix(in srgb, var(--ds-accent) 9%, var(--ds-panel));
        color: var(--ds-text); font-size: 11px;
      }
      .dsh-ds-banner .dsh-ds-spacer { flex: 1; }
      .dsh-ds-banner button { height: 22px; padding: 0 7px; }
      .dsh-ds-modal-backdrop {
        position: absolute; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center;
        padding: 16px; background: rgba(15,23,42,.48); backdrop-filter: blur(2px);
      }
      .dsh-ds-modal {
        width: min(660px, 100%); max-height: calc(100% - 32px);
        display: flex; flex-direction: column; min-height: 0;
        border: 1px solid var(--ds-line); border-radius: 14px; background: var(--ds-panel);
        box-shadow: 0 24px 70px rgba(15,23,42,.35); overflow: hidden;
      }
      .dsh-ds-modal-head {
        display: flex; align-items: center; gap: 8px; height: 42px; padding: 0 12px;
        border-bottom: 1px solid var(--ds-line); font-size: 13px; font-weight: 600; flex: none;
      }
      .dsh-ds-modal-head .dsh-ds-spacer { flex: 1; }
      .dsh-ds-modal-body { padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; min-height: 0; overflow: auto; }
      .dsh-ds-modal-body textarea.dsh-ds-input { min-height: 190px; resize: vertical; }
      .dsh-ds-modal-actions { display: flex; gap: 6px; flex-wrap: wrap; }
      .dsh-ds-modal-foot {
        display: flex; align-items: center; gap: 6px; padding: 9px 12px;
        border-top: 1px solid var(--ds-line); flex: none;
      }
      .dsh-ds-modal-foot .dsh-ds-spacer { flex: 1; }
      .dsh-ds-brief-preview {
        margin: 0; padding: 8px 10px; max-height: 190px; overflow: auto;
        border: 1px solid var(--ds-line); border-radius: 8px; background: var(--ds-bg);
        color: var(--ds-text); font: 11px/1.5 ui-monospace, "Cascadia Code", Consolas, monospace;
        white-space: pre-wrap; word-break: break-word;
      }

      .dsh-ds-frame-export { position: absolute; z-index: 13; pointer-events: none; height: 0; }
      .dsh-ds-frame-export-anchor {
        position: absolute; right: 0; bottom: 2px; transform-origin: right bottom;
        display: flex; flex-direction: column; align-items: flex-end; gap: 4px; pointer-events: auto;
      }
      .dsh-ds-frame-export-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 3px; width: 22px; height: 22px; padding: 0;
        border: 1px solid var(--ds-line); border-radius: 999px;
        background: color-mix(in srgb, var(--ds-panel) 92%, transparent); color: var(--ds-text);
        font-size: 10px; cursor: pointer; box-shadow: 0 4px 12px rgba(15,23,42,.14);
        backdrop-filter: blur(6px);
      }
      .dsh-ds-frame-export-btn:hover { border-color: var(--ds-accent); color: var(--ds-accent); }
      .dsh-ds-frame-export-menu {
        display: flex; gap: 3px; padding: 4px; border: 1px solid var(--ds-line); border-radius: 8px;
        background: var(--ds-panel); box-shadow: 0 10px 26px rgba(15,23,42,.22);
      }
      .dsh-ds-frame-export-menu button {
        height: 20px; padding: 0 7px; border: 0; border-radius: 5px;
        background: transparent; color: var(--ds-text); font-size: 10px; cursor: pointer;
      }
      .dsh-ds-frame-export-menu button:hover { background: var(--ds-panel-2); color: var(--ds-accent); }
    `

    const ICONS = {
      select: [{ d: 'M5 3.5 19 12l-6.2 1.6L10.2 20 5 3.5Z' }],
      frame: [
        { d: 'M4 8V4h4' }, { d: 'M20 8V4h-4' }, { d: 'M4 16v4h4' }, { d: 'M20 16v4h-4' },
      ],
      rect: [{ tag: 'rect', x: 4, y: 5, width: 16, height: 14, rx: 2 }],
      ellipse: [{ tag: 'ellipse', cx: 12, cy: 12, rx: 8, ry: 7 }],
      text: [{ d: 'M5 5h14' }, { d: 'M12 5v14' }, { d: 'M9 19h6' }],
      image: [{ tag: 'rect', x: 4, y: 5, width: 16, height: 14, rx: 2 }, { tag: 'circle', cx: 9.5, cy: 9.5, r: 1.3 }, { d: 'm5 17 4.5-4.5 3 3 2-2L19 18' }],
      hand: [{ d: 'M8 12V6.5a1.5 1.5 0 0 1 3 0V11' }, { d: 'M11 11V5.5a1.5 1.5 0 0 1 3 0V11' }, { d: 'M14 11V6.5a1.5 1.5 0 0 1 3 0V13' }, { d: 'M17 12v-1.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.2a6 6 0 0 1-4.2-1.7L5.6 16.1a1.5 1.5 0 0 1 2.1-2.1L10 16' }],
      undo: [{ d: 'M9 7 5 11l4 4' }, { d: 'M5 11h9a5 5 0 0 1 0 10h-2' }],
      redo: [{ d: 'm15 7 4 4-4 4' }, { d: 'M19 11h-9a5 5 0 0 0 0 10h2' }],
      expand: [{ d: 'M4 9V4h5' }, { d: 'M20 9V4h-5' }, { d: 'M4 15v5h5' }, { d: 'M20 15v5h-5' }],
      download: [{ d: 'M12 4v11' }, { d: 'm7.5 10.5 4.5 4.5 4.5-4.5' }, { d: 'M5 20h14' }],
      copy: [{ tag: 'rect', x: 8, y: 8, width: 11, height: 11, rx: 2 }, { d: 'M5 15V6a2 2 0 0 1 2-2h8' }],
      eye: [{ d: 'M2.8 12S6.5 6 12 6s9.2 6 9.2 6-3.7 6-9.2 6-9.2-6-9.2-6Z' }, { tag: 'circle', cx: 12, cy: 12, r: 2.6 }],
      eyeOff: [{ d: 'M4 4l16 16' }, { d: 'M9.5 5.4A9.9 9.9 0 0 1 12 5c5.5 0 9.2 6 9.2 6a15 15 0 0 1-2.4 2.8' }, { d: 'M6.3 7.6C4 9.3 2.8 12 2.8 12s3.7 6 9.2 6a9.7 9.7 0 0 0 3.6-.7' }],
      lock: [{ tag: 'rect', x: 5, y: 10, width: 14, height: 10, rx: 2 }, { d: 'M8 10V7.5a4 4 0 0 1 8 0V10' }],
      unlock: [{ tag: 'rect', x: 5, y: 10, width: 14, height: 10, rx: 2 }, { d: 'M8 10V7.5a4 4 0 0 1 7.3-2.2' }],
      trash: [{ d: 'M4 7h16' }, { d: 'M9 7V4h6v3' }, { d: 'M6 7l1 13h10l1-13' }, { d: 'M10 11v5M14 11v5' }],
      duplicate: [{ tag: 'rect', x: 8, y: 8, width: 11, height: 11, rx: 2 }, { tag: 'rect', x: 5, y: 5, width: 11, height: 11, rx: 2 }],
      chevronDown: [{ d: 'm7 10 5 5 5-5' }],
      chevronRight: [{ d: 'm10 7 5 5-5 5' }],
      plus: [{ d: 'M12 5v14M5 12h14' }],
      send: [{ d: 'M4 12 20 5l-6 15-3.2-6.8L4 12Z' }],
      check: [{ d: 'm5 12 4 4 10-10' }],
      alert: [{ d: 'M12 4 3 20h18L12 4Z' }, { d: 'M12 10v4' }, { d: 'M12 17h.01' }],
      fit: [{ d: 'M9 4H4v5' }, { d: 'M15 4h5v5' }, { d: 'M9 20H4v-5' }, { d: 'M15 20h5v-5' }],
      zoomIn: [{ tag: 'circle', cx: 11, cy: 11, r: 6.5 }, { d: 'm16 16 4 4' }, { d: 'M8 11h6M11 8v6' }],
      zoomOut: [{ tag: 'circle', cx: 11, cy: 11, r: 6.5 }, { d: 'm16 16 4 4' }, { d: 'M8 11h6' }],
      layers: [{ d: 'm12 3 9 5-9 5-9-5 9-5Z' }, { d: 'm4 12 8 4.5 8-4.5' }, { d: 'm4 16 8 4.5 8-4.5' }],
      brief: [{ tag: 'rect', x: 5, y: 4, width: 14, height: 16, rx: 2 }, { d: 'M8 8h8M8 12h8M8 16h5' }],
      refresh: [{ d: 'M20 12a8 8 0 1 1-2.3-5.6' }, { d: 'M20 4v5h-5' }],
      comment: [{ d: 'M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9A1.5 1.5 0 0 1 18.5 16H12l-5 4v-4H5.5A1.5 1.5 0 0 1 4 14.5v-9Z' }],
      settings: [{ tag: 'circle', cx: 12, cy: 12, r: 3 }, { d: 'M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 7 19.3a1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 2.9 14H2.8a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.7 7a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 2.9V2.8a2 2 0 1 1 4 0v.1A1.7 1.7 0 0 0 17 4.7a1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21.1 10h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.7 1Z' }],
      group: [{ tag: 'rect', x: 4, y: 4, width: 7, height: 7, rx: 1.5 }, { tag: 'rect', x: 13, y: 13, width: 7, height: 7, rx: 1.5 }, { d: 'M11 11h2v2h-2z' }],
      ungroup: [{ tag: 'rect', x: 3, y: 3, width: 7, height: 7, rx: 1.5 }, { tag: 'rect', x: 14, y: 3, width: 7, height: 7, rx: 1.5 }, { tag: 'rect', x: 3, y: 14, width: 7, height: 7, rx: 1.5 }, { tag: 'rect', x: 14, y: 14, width: 7, height: 7, rx: 1.5 }],
      textAlignLeft: [{ d: 'M4 6h16M4 10h10M4 14h16M4 18h8' }],
      textAlignCenter: [{ d: 'M4 6h16M7 10h10M4 14h16M8 18h8' }],
      textAlignRight: [{ d: 'M4 6h16M10 10h10M4 14h16M12 18h8' }],
      valignTop: [{ d: 'M4 4h16' }, { d: 'M7 8h10v9H7z' }],
      valignMiddle: [{ d: 'M4 12h16' }, { d: 'M7 7h10v10H7z' }],
      valignBottom: [{ d: 'M4 20h16' }, { d: 'M7 7h10v9H7z' }],
      close: [{ d: 'M6 6l12 12M18 6 6 18' }],
      props: [
        { d: 'M4 7h8M16 7h4M4 12h3M11 12h9M4 17h10M18 17h2' },
        { tag: 'circle', cx: 14, cy: 7, r: 2 }, { tag: 'circle', cx: 9, cy: 12, r: 2 }, { tag: 'circle', cx: 16, cy: 17, r: 2 },
      ],
      queue: [
        { d: 'M4 6h16M4 11h16M4 16h9' },
        { d: 'M17 14v7M14 18l3 3 3-3' },
      ],
      edit: [{ d: 'M4 20h4L19 9l-4-4L4 16v4Z' }, { d: 'm13.5 6.5 4 4' }],
    }

    function Icon({ name, size = 16 }) {
      const parts = ICONS[name] || []
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true,
      }, parts.map((part, index) => h(part.tag || 'path', {
        key: index,
        ...(part.tag ? { x: part.x, y: part.y, width: part.width, height: part.height, rx: part.rx, cx: part.cx, cy: part.cy, r: part.r } : {}),
        ...(part.d ? { d: part.d } : {}),
      })))
    }

    function DesignerMark({ size = 22 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true },
        h('rect', { x: 3, y: 3, width: 18, height: 18, rx: 5, fill: 'currentColor', opacity: .12 }),
        h('rect', { x: 6.5, y: 6, width: 8, height: 12, rx: 1.6, stroke: 'currentColor', strokeWidth: 1.6 }),
        h('path', { d: 'M6.5 9.5h8', stroke: 'currentColor', strokeWidth: 1.4, opacity: .6 }),
        h('path', { d: 'm13.6 18.2 5.2-8.7 1.8 1-5.2 8.7-2.7 1 1-2Z', fill: 'currentColor' }))
    }

    function IconButton({ icon, label, active, disabled, onClick, size = 16 }) {
      return h('button', {
        type: 'button', className: `dsh-ds-iconbtn${active ? ' active' : ''}`,
        title: label, 'aria-label': label, disabled, onClick,
      }, h(Icon, { name: icon, size }))
    }

    function PageBar({ store, state, t }) {
      const [renaming, setRenaming] = useState('')
      const [draft, setDraft] = useState('')
      const [compact, setCompact] = useState(false)
      const [menuOpen, setMenuOpen] = useState(false)
      const rootRef = useRef(null)
      const measureRef = useRef(null)
      const pages = state.doc && Array.isArray(state.doc.pages) && state.doc.pages.length
        ? state.doc.pages
        : [{ id: '__page__', name: '页面 1' }]
      const activeId = state.doc && state.doc.activePageId
      const activePage = pages.find((page) => page.id === activeId) || pages[0]
      const signature = pages.map((page) => `${page.id}:${page.name}`).join('|')
      useEffect(() => {
        const root = rootRef.current
        const el = measureRef.current
        if (!root || !el) return
        const check = () => setCompact(el.scrollWidth > root.clientWidth - 2)
        check()
        const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(check) : null
        if (observer) {
          observer.observe(root)
          observer.observe(el)
        }
        return () => { if (observer) observer.disconnect() }
      }, [signature])
      const renameInput = (page) => h('input', {
        key: page.id, className: 'dsh-ds-input', value: draft,
        style: { width: 110, height: 24 }, autoFocus: true,
        onChange: (event) => setDraft(event.target.value),
        onBlur: () => {
          if (draft.trim()) store.renamePage(page.id, draft)
          setRenaming('')
        },
        onKeyDown: (event) => {
          event.stopPropagation()
          if (event.key === 'Enter') event.currentTarget.blur()
          if (event.key === 'Escape') setRenaming('')
        },
      })
      return h('div', { ref: rootRef, className: `dsh-ds-pages${compact ? ' compact' : ''}` },
        h('div', { className: 'dsh-ds-pages-measure', ref: measureRef, 'aria-hidden': true },
          ...pages.map((page) => h('span', { key: page.id, className: `dsh-ds-page${page.id === activeId ? ' active' : ''}` },
            h('span', { className: 'dsh-ds-page-name' }, page.name),
            page.id === activeId && pages.length > 1
              ? h('span', { className: 'dsh-ds-page-close' }, h(Icon, { name: 'close', size: 10 }))
              : null)),
          h('span', { className: 'dsh-ds-page-add' }, h(Icon, { name: 'plus', size: 14 })),
        ),
        compact
          ? h('div', { className: 'dsh-ds-pagecompact' },
            h('button', {
              type: 'button', className: 'dsh-ds-pagecompact-btn', title: activePage.name, 'aria-expanded': menuOpen,
              onClick: () => setMenuOpen(!menuOpen),
            }, h('span', { className: 'dsh-ds-page-name' }, activePage.name), h(Icon, { name: 'chevronDown', size: 11 })),
            menuOpen ? h('div', { className: 'dsh-ds-pagemenu' },
              ...pages.map((page) => h('div', { key: page.id, className: 'dsh-ds-pagemenu-row' },
                page.id === renaming
                  ? renameInput(page)
                  : h('button', {
                    type: 'button', className: `dsh-ds-pagemenu-name${page.id === activeId ? ' on' : ''}`,
                    onClick: () => { store.switchPage(page.id); setMenuOpen(false) },
                  }, page.name),
                page.id !== renaming
                  ? h('button', {
                    type: 'button', className: 'dsh-ds-mini', title: t('renamePage'),
                    onClick: (event) => { event.stopPropagation(); setRenaming(page.id); setDraft(page.name) },
                  }, h(Icon, { name: 'edit', size: 11 }))
                  : null,
                pages.length > 1
                  ? h('button', {
                    type: 'button', className: 'dsh-ds-mini', title: t('remove'),
                    onClick: (event) => { event.stopPropagation(); store.deletePage(page.id) },
                  }, h(Icon, { name: 'trash', size: 11 }))
                  : null,
              )),
              h('span', { className: 'dsh-ds-zoommenu-divider' }),
              h('button', {
                type: 'button',
                onClick: () => { store.addPage(); setMenuOpen(false) },
              }, h(Icon, { name: 'plus', size: 12 }), t('addPage')),
            ) : null,
          )
          : h(React.Fragment, null,
        ...pages.map((page) => page.id === renaming
          ? renameInput(page)
          : h('div', {
            key: page.id,
            className: `dsh-ds-page${page.id === activeId ? ' active' : ''}`,
            title: page.name,
            onClick: () => store.switchPage(page.id),
            onDoubleClick: () => { setRenaming(page.id); setDraft(page.name) },
          },
            h('span', { className: 'dsh-ds-page-name' }, page.name),
            page.id === activeId && pages.length > 1
              ? h('button', {
                type: 'button', className: 'dsh-ds-page-close', title: t('remove'),
                onClick: (event) => { event.stopPropagation(); store.deletePage(page.id) },
              }, h(Icon, { name: 'close', size: 10 }))
              : null,
          )),
        h('button', { type: 'button', className: 'dsh-ds-page-add', onClick: () => store.addPage(), title: t('addPage'), 'aria-label': t('addPage') },
          h(Icon, { name: 'plus', size: 14 })),
          ),
      )
    }

    function Toolbar({ store, state, t, openFullscreen }) {
      const [zoomOpen, setZoomOpen] = useState(false)
      const saveClass = state.saving ? 'saving' : state.dirty ? 'dirty' : ''
      const zoomLabel = state.zoomFit ? t('zoomFit') : `${Math.round(state.zoom * 100)}%`
      return h('div', { className: 'dsh-ds-toolbar' },
        h('div', { className: 'dsh-ds-save ' + saveClass, title: state.saving ? t('saving') : state.dirty ? t('unsaved') : t('saved') }),
        h(IconButton, { icon: 'undo', label: t('undo'), disabled: !state.history.past.length, onClick: () => store.undo() }),
        h(IconButton, { icon: 'redo', label: t('redo'), disabled: !state.history.future.length, onClick: () => store.redo() }),
        h('span', { className: 'dsh-ds-divider' }),
        state.doc ? h(PageBar, { store, state, t }) : null,
        h(IconButton, { icon: 'layers', label: t('layers'), active: state.panelOpen && state.panelTab === 'layers', onClick: () => store.togglePanel('layers') }),
        h(IconButton, { icon: 'props', label: t('properties'), active: state.panelOpen && state.panelTab === 'properties', onClick: () => store.togglePanel('properties') }),
        h('div', { className: 'dsh-ds-zoomwrap' },
          h('button', {
            type: 'button', className: 'dsh-ds-zoom', title: t('zoom'), 'aria-expanded': zoomOpen,
            onClick: () => setZoomOpen(!zoomOpen),
          }, h('span', null, zoomLabel), h(Icon, { name: 'chevronDown', size: 11 })),
          zoomOpen ? h('div', { className: 'dsh-ds-zoommenu' },
            ...[50, 75, 100, 125, 150, 200].map((percent) => h('button', {
              key: percent, type: 'button',
              onClick: () => { store.setZoom(percent / 100); setZoomOpen(false) },
            }, `${percent}%`)),
            h('span', { className: 'dsh-ds-zoommenu-divider' }),
            h('button', {
              type: 'button',
              onClick: () => { store.fitView(); setZoomOpen(false) },
            }, t('zoomFit')),
          ) : null,
        ),
        h(IconButton, { icon: 'expand', label: t('fullscreen'), onClick: openFullscreen }),
        h(IconButton, { icon: 'brief', label: t('brief'), active: state.briefOpen, onClick: () => store.patch({ briefOpen: !state.briefOpen }) }),
        h(IconButton, { icon: 'download', label: t('export'), active: state.exportOpen, onClick: () => store.patch({ exportOpen: !state.exportOpen }) }),
        h(IconButton, { icon: 'settings', label: t('settings'), active: state.settingsOpen, onClick: () => store.patch({ settingsOpen: !state.settingsOpen }) }),
      )
    }

    function ToolDock({ store, state, t }) {
      const tools = [
        ['select', 'select', 'select', 'V'],
        ['hand', 'hand', 'hand', 'H'],
        null,
        ['text', 'text', 'text', 'T'],
        ['frame', 'frame', 'frame', 'F'],
        ['rect', 'rect', 'rect', 'R'],
        ['ellipse', 'ellipse', 'ellipse', 'O'],
        ['image', 'image', 'image', 'I'],
      ]
      return h('div', { className: 'dsh-ds-dock' },
        ...tools.map((tool, index) => tool === null
          ? h('span', { key: `div-${index}`, className: 'dsh-ds-dock-divider' })
          : h('button', {
            key: tool[0], type: 'button',
            className: `dsh-ds-dock-btn${state.tool === tool[0] ? ' on' : ''}`,
            title: `${t(tool[2])} (${tool[3]})`, 'aria-label': `${t(tool[2])} (${tool[3]})`,
            onClick: () => store.setTool(tool[0]),
          }, h(Icon, { name: tool[1], size: 16 }))),
        h('span', { className: 'dsh-ds-dock-divider' }),
        h('button', {
          type: 'button', className: `dsh-ds-dock-ask${state.askOpen ? ' on' : ''}`,
          title: t('askAi'), 'aria-label': t('askAi'),
          onClick: () => store.patch({ askOpen: !state.askOpen }),
        }, h(Icon, { name: 'comment', size: 15 }), h('span', null, t('askAi'))),
      )
    }

    function NodeView({ store, state, node, absMap }) {
      if (!node.visible) return null
      const abs = absMap[node.id]
      const zoom = state.zoom
      const style = {
        position: 'absolute', left: node.x, top: node.y, width: node.w, height: node.h,
        opacity: node.opacity ?? 1,
        transform: node.rotation ? `rotate(${node.rotation}deg)` : undefined,
        pointerEvents: state.tool === 'hand' ? 'none' : 'auto',
        cursor: state.tool === 'hand'
          ? 'grab'
          : state.tool === 'select'
            ? (node.locked ? 'not-allowed' : node.type === 'text' ? 'text' : 'default')
            : 'crosshair',
      }
      if (node.type === 'frame') {
        Object.assign(style, {
          background: isTransparentFill(node.fill) ? 'transparent' : (node.fill || '#fff'),
          borderRadius: node.radius || 0,
          boxShadow: node.shadow ? '0 12px 30px rgba(15,23,42,.12)' : undefined,
        })
      } else if (node.type === 'group') {
        Object.assign(style, { background: 'transparent' })
      } else if (node.type === 'rect' || node.type === 'ellipse') {
        Object.assign(style, {
          background: isTransparentFill(node.fill) ? 'transparent' : (node.fill || 'transparent'),
          borderRadius: node.type === 'ellipse' ? '50%' : (node.radius || 0),
          border: node.stroke ? `${node.strokeWidth || 1}px solid ${node.stroke}` : undefined,
          boxShadow: node.shadow ? '0 8px 22px rgba(15,23,42,.12)' : undefined,
        })
      } else if (node.type === 'text') {
        Object.assign(style, {
          color: node.color || '#1f2328',
          fontFamily: node.fontFamily || undefined,
          fontSize: node.fontSize || 16,
          fontWeight: node.fontWeight || 400,
          lineHeight: node.lineHeight || 1.4,
          textAlign: node.align || 'left',
          display: 'flex', flexDirection: 'column',
          justifyContent: node.valign === 'middle' ? 'center' : node.valign === 'bottom' ? 'flex-end' : 'flex-start',
          whiteSpace: 'pre-wrap', wordBreak: 'break-word', overflow: 'hidden',
        })
      } else if (node.type === 'image') {
        // No placeholder background behind real images: transparent PNG/SVG icons must stay transparent.
        Object.assign(style, { background: 'transparent', borderRadius: node.radius || 0, overflow: 'hidden' })
      }
      const label = node.type === 'frame' && abs ? h('div', {
        key: 'label', className: 'dsh-ds-frame-label',
        style: { top: -16 / zoom, fontSize: 11 / zoom, color: 'var(--ds-muted)' },
      }, node.name) : null
      let content = null
      if (node.type === 'frame') {
        content = h('div', {
          style: {
            position: 'absolute', inset: 0,
            overflow: node.clip === false ? 'visible' : 'hidden',
            borderRadius: node.radius || 0,
          },
        }, node.children.map((child) => h(NodeView, { key: child.id, store, state, node: child, absMap })))
      } else if (node.type === 'group') {
        content = h('div', { style: { position: 'absolute', inset: 0 } },
          node.children.map((child) => h(NodeView, { key: child.id, store, state, node: child, absMap })))
      } else if (node.type === 'text') {
        content = h('div', { style: { whiteSpace: 'pre-wrap', width: '100%' } }, node.text || ' ')
      } else if (node.type === 'image') {
        content = node.src
          ? h('img', { src: node.src, draggable: false, style: { width: '100%', height: '100%', objectFit: node.fit || 'cover', display: 'block', pointerEvents: 'none' } })
          : h('div', { style: { width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8a94a6', background: 'repeating-linear-gradient(45deg, #eef1f5 0 8px, #e4e8ef 8px 16px)' } }, h(Icon, { name: 'image', size: 22 }))
      }
      return h('div', {
        key: node.id,
        className: 'dsh-ds-node',
        'data-node-id': node.id,
        style,
        onPointerDown: (event) => store.beginNodeDrag(event, node),
        onDoubleClick: (event) => {
          if (node.type === 'text') {
            event.stopPropagation()
            store.startTextEdit(node.id)
          }
        },
      }, label, content)
    }

    function SelectionOverlay({ store, state, absMap, t }) {
      const selection = state.selection
      if (!selection.length) return null
      const boxes = selection.map((id) => absMap[id]).filter(Boolean)
      if (!boxes.length) return null
      const left = Math.min(...boxes.map((box) => box.x))
      const top = Math.min(...boxes.map((box) => box.y))
      const right = Math.max(...boxes.map((box) => box.x + box.w))
      const bottom = Math.max(...boxes.map((box) => box.y + box.h))
      const zoom = state.zoom
      const handles = [
        ['nw', left, top], ['n', (left + right) / 2, top], ['ne', right, top],
        ['e', right, (top + bottom) / 2], ['se', right, bottom], ['s', (left + right) / 2, bottom],
        ['sw', left, bottom], ['w', left, (top + bottom) / 2],
      ]
      const single = selection.length === 1
      const selectedNode = single ? findNode(state.doc.nodes, selection[0]) : undefined
      const lockedCount = selection.filter((id) => {
        const found = findNode(state.doc.nodes, id)
        return found && found.node.locked
      }).length
      const allLocked = lockedCount === selection.length && selection.length > 0
      const isGroup = single && selectedNode && selectedNode.node.type === 'group'
      const visibleHandles = selectedNode && selectedNode.node.type === 'group'
        ? []
        : selectedNode && selectedNode.node.autoHeight
          ? handles.filter(([dir]) => dir === 'e' || dir === 'w')
          : handles
      const barButtons = [
        {
          id: 'lock',
          icon: allLocked ? 'lock' : 'unlock',
          title: allLocked ? '解锁' : '锁定',
          onClick: () => store.toggleLockSelection(),
        },
        selection.length > 1
          ? { id: 'group', icon: 'group', title: '组合', onClick: () => store.groupSelection() }
          : null,
        isGroup
          ? { id: 'ungroup', icon: 'ungroup', title: '取消组合', onClick: () => store.ungroupSelection() }
          : null,
        { id: 'duplicate', icon: 'duplicate', title: '复制', onClick: () => store.duplicateSelection() },
        { id: 'remove', icon: 'trash', title: '删除', danger: true, onClick: () => store.deleteSelection() },
        { id: 'layers', icon: 'layers', title: t('layers'), onClick: () => store.openPanel('layers') },
        { id: 'props', icon: 'props', title: t('properties'), onClick: () => store.openPanel('properties') },
        { id: 'comment', icon: 'comment', title: t('comment'), onClick: () => store.toggleCommentPick() },
      ].filter(Boolean)
      return h(React.Fragment, null,
        h('div', {
          className: 'dsh-ds-sel',
          style: {
            left, top, width: Math.max(1, right - left), height: Math.max(1, bottom - top),
            borderWidth: 1 / zoom,
          },
        }),
        single ? visibleHandles.map(([dir, x, y]) => h('div', {
          key: dir,
          className: `dsh-ds-handle ${dir}`,
          style: {
            left: x - 4 / zoom, top: y - 4 / zoom, width: 8 / zoom, height: 8 / zoom,
            borderWidth: 1.5 / zoom,
          },
          onPointerDown: (event) => store.beginResize(event, dir, selection[0]),
        })) : null,
        h('div', {
          className: 'dsh-ds-selection-bar',
          style: {
            left,
            top: top - 10 / zoom,
            transform: `translateY(-100%) scale(${1 / zoom})`,
            transformOrigin: 'left bottom',
          },
          onPointerDown: (event) => event.stopPropagation(),
        },
          ...barButtons.map((button) => h('button', {
            key: button.id,
            type: 'button',
            className: `dsh-ds-selection-bar-btn${button.danger ? ' danger' : ''}`,
            title: button.title,
            'aria-label': button.title,
            onClick: button.onClick,
          }, h(Icon, { name: button.icon, size: 14 }))),
          h('span', { className: 'dsh-ds-selection-bar-name' },
            single ? (selectedNode ? selectedNode.node.name : '') : `${selection.length} 个图层`),
        ),
        null,
      )
    }

    function TextEditor({ store, node, abs, zoom }) {
      const [value, setValue] = useState(node.text || '')
      const ref = useRef(null)
      useEffect(() => {
        if (ref.current) {
          ref.current.focus()
          ref.current.select()
        }
      }, [])
      const commit = () => store.commitText(node.id, value)
      return h('textarea', {
        ref,
        className: 'dsh-ds-textedit',
        value,
        style: {
          left: abs.x, top: abs.y, width: node.w, height: node.h,
          fontSize: node.fontSize || 16,
          fontWeight: node.fontWeight || 400,
          lineHeight: node.lineHeight || 1.4,
          color: node.color || '#1f2328',
          textAlign: node.align || 'left',
          border: `${1.5 / zoom}px solid var(--ds-accent)`,
          borderRadius: 2 / zoom,
        },
        onChange: (event) => setValue(event.target.value),
        onBlur: commit,
        onKeyDown: (event) => {
          event.stopPropagation()
          if (event.key === 'Escape') {
            event.preventDefault()
            store.stopTextEdit()
          }
          if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
            event.preventDefault()
            commit()
          }
        },
      })
    }

    function FrameExportMenu({ store, state, frame, abs, t }) {
      const open = state.frameExportId === frame.id
      return h('div', {
        className: 'dsh-ds-frame-export',
        style: { left: abs.x, top: abs.y, width: abs.w },
      },
        h('div', {
          className: 'dsh-ds-frame-export-anchor',
          style: { transform: `scale(${1 / state.zoom})` },
        },
          h('button', {
            type: 'button', className: 'dsh-ds-frame-export-btn',
            title: t('exportBoard'),
            'aria-label': `${t('exportBoard')} ${frame.name}`,
            onPointerDown: (event) => event.stopPropagation(),
            onClick: (event) => {
              event.stopPropagation()
              store.patch({ frameExportId: open ? null : frame.id })
            },
          }, h(Icon, { name: 'download', size: 13 })),
          open ? h('div', { className: 'dsh-ds-frame-export-menu', onPointerDown: (event) => event.stopPropagation() },
            ...['html', 'zip', 'png', 'pdf', 'svg', 'json'].map((format) => h('button', {
              key: format, type: 'button',
              onClick: () => { store.exportArtboard(frame.id, format); store.patch({ frameExportId: null }) },
            }, format.toUpperCase())),
          ) : null,
        ),
      )
    }

    function Canvas({ store, state, t }) {
      const ref = useRef(null)
      const absMap = state.doc ? absoluteMap(state.doc.nodes) : {}
      useEffect(() => {
        const element = ref.current
        if (!element) return
        const observer = new ResizeObserver(() => {
          const rect = element.getBoundingClientRect()
          store.setCanvasSize(rect.width, rect.height)
        })
        observer.observe(element)
        const rect = element.getBoundingClientRect()
        store.setCanvasSize(rect.width, rect.height)
        return () => observer.disconnect()
      }, [store])
      useEffect(() => {
        const element = ref.current
        if (!element) return
        const onWheel = (event) => {
          event.preventDefault()
          const rect = element.getBoundingClientRect()
          if (event.ctrlKey || event.metaKey) {
            store.zoomAt(event.deltaY < 0 ? 1.12 : 1 / 1.12, event.clientX - rect.left, event.clientY - rect.top)
          } else {
            store.patch({ pan: { x: store.state.pan.x - event.deltaX, y: store.state.pan.y - event.deltaY } })
          }
        }
        element.addEventListener('wheel', onWheel, { passive: false })
        return () => element.removeEventListener('wheel', onWheel)
      }, [store])
      const onPointerDown = (event) => {
        if (event.button === 1 || state.spaceHeld || state.tool === 'hand') {
          event.preventDefault()
          store.beginPan(event)
          return
        }
        if (event.button !== 0) return
        if (state.tool === 'comment') {
          const rect = event.currentTarget.getBoundingClientRect()
          const point = store.screenPoint(event, rect)
          const target = componentTargetAt(state.doc.nodes, point)
          store.patch({ commentDraft: { x: Math.round(point.x), y: Math.round(point.y), ...target }, commentText: '', selection: [] })
          return
        }
        if (state.tool === 'select') {
          if (event.target === event.currentTarget) store.clearSelection()
          return
        }
        const rect = event.currentTarget.getBoundingClientRect()
        store.addShape(state.tool, store.screenPoint(event, rect))
      }
      const onDrop = (event) => {
        const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]
        if (!file || !file.type.startsWith('image/')) return
        event.preventDefault()
        const rect = event.currentTarget.getBoundingClientRect()
        const point = store.screenPoint(event, rect)
        readImageFile(store, file, point)
      }
      const onPointerMove = (event) => {
        if (state.tool !== 'select' || store.interaction) return
        const rect = event.currentTarget.getBoundingClientRect()
        const point = store.screenPoint(event, rect)
        const target = scopedTargetAtPoint(state.doc.nodes, point, state.scopeId)
        const next = target ? target.id : null
        if (state.hoverId !== next) store.patch({ hoverId: next })
      }
      const editing = state.editingId ? findNode(state.doc.nodes, state.editingId) : undefined
      const hover = state.hoverId && !state.selection.includes(state.hoverId) ? absMap[state.hoverId] : null
      return h('div', {
        ref,
        className: `dsh-ds-canvas${state.spaceHeld || state.tool === 'hand' ? ' hand' : ''}`,
        style: {
          backgroundPosition: `${state.pan.x}px ${state.pan.y}px`,
          backgroundSize: `${20 * state.zoom}px ${20 * state.zoom}px`,
        },
        onPointerDown,
        onPointerMove,
        onPointerLeave: () => { if (state.hoverId) store.patch({ hoverId: null }) },
        onDragOver: (event) => event.preventDefault(),
        onDrop,
      },
        h('div', {
          className: 'dsh-ds-scene',
          style: { transform: `translate(${state.pan.x}px, ${state.pan.y}px) scale(${state.zoom})` },
        },
          state.doc.nodes.map((node) => h(NodeView, { key: node.id, store, state, node, absMap })),
          ...state.doc.nodes
            .filter((node) => node.type === 'frame' && node.visible !== false && absMap[node.id])
            .map((frame) => h(FrameExportMenu, { key: `export-${frame.id}`, store, state, frame, abs: absMap[frame.id], t })),
          hover ? h('div', {
            className: 'dsh-ds-hover',
            style: { left: hover.x, top: hover.y, width: hover.w, height: hover.h },
          }) : null,
          state.guides.map((guide, index) => h('div', {
            key: `guide-${index}`,
            className: 'dsh-ds-guide',
            style: guide.vertical
              ? { left: guide.x, top: guide.y1, width: 1 / state.zoom, height: guide.y2 - guide.y1 }
              : { left: guide.x1, top: guide.y, width: guide.x2 - guide.x1, height: 1 / state.zoom },
          })),
        h(SelectionOverlay, { store, state, absMap, t }),
          ...(state.doc.comments || [])
            .filter((comment) => !comment.pageId || comment.pageId === state.doc.activePageId)
            .map((comment, index) => h('div', {
              key: comment.id,
              className: 'dsh-ds-pin',
              style: {
                left: comment.x,
                top: comment.y,
                transform: `scale(${1 / state.zoom})`,
                transformOrigin: 'left top',
              },
              title: `${index + 1}. ${comment.text}`,
              onPointerDown: (event) => event.stopPropagation(),
            }, String(index + 1))),
          state.commentDraft
            ? h('div', {
              className: 'dsh-ds-comment-draft',
              style: {
                left: state.commentDraft.x,
                top: state.commentDraft.y,
                transform: `scale(${1 / state.zoom})`,
                transformOrigin: 'left top',
              },
              onPointerDown: (event) => event.stopPropagation(),
            },
              h('div', { className: 'dsh-ds-comment-draft-head' },
                h(Icon, { name: 'comment', size: 12 }),
                h('span', null, state.commentDraft.nodeName
                  ? (state.commentDraft.parentName ? `${state.commentDraft.parentName} › ${state.commentDraft.nodeName}` : state.commentDraft.nodeName)
                  : t('comment')),
              ),
              h('textarea', {
                className: 'dsh-ds-input',
                autoFocus: true,
                rows: 3,
                value: state.commentText,
                placeholder: t('commentPlaceholder'),
                style: { width: 220, resize: 'vertical' },
                onChange: (event) => store.patch({ commentText: event.target.value }),
                onKeyDown: (event) => {
                  event.stopPropagation()
                  if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
                    event.preventDefault()
                    store.saveComment()
                  }
                  if (event.key === 'Escape') {
                    event.preventDefault()
                    store.cancelComment()
                  }
                },
              }),
              h('div', { className: 'dsh-ds-comment-draft-actions' },
                h('button', { type: 'button', className: 'dsh-ds-btn primary', onClick: () => store.saveComment() }, t('commentAdd')),
                h('button', { type: 'button', className: 'dsh-ds-btn', onClick: () => store.cancelComment() }, t('commentCancel')),
              ),
            )
            : null,
          editing ? h(TextEditor, { store, node: editing.node, abs: absMap[editing.node.id], zoom: state.zoom }) : null,
        ),
        state.doc.nodes.length === 0 ? h(EmptyState, { store, t }) : null,
        h('div', { className: 'dsh-ds-status' },
          h('strong', null, state.doc.title || t('untitled')),
          h('span', null, `${Math.round(state.zoom * 100)}%`),
          h('span', null, state.saving ? t('saving') : state.dirty ? t('unsaved') : t('saved')),
        ),
      )
    }

    function EmptyState({ store, t }) {
      const presets = [
        ['desktop', t('desktop'), '1440 × 900'],
        ['mobile', t('mobile'), '390 × 自动高'],
        ['tablet', t('tablet'), '768 × 1024'],
        ['square', t('square'), '800 × 800'],
      ]
      return h('div', { className: 'dsh-ds-empty' },
        h('div', { className: 'dsh-ds-empty-card' },
          h('div', { style: { display: 'flex', justifyContent: 'center', color: 'var(--ds-accent)' } }, h(DesignerMark, { size: 40 })),
          h('h3', null, t('emptyTitle')),
          h('p', null, t('emptyText')),
          h('div', { className: 'dsh-ds-presets' },
            ...presets.map(([id, label, size]) => h('button', {
              key: id, type: 'button', className: 'dsh-ds-preset', onClick: () => store.addFrame(id),
            }, h('b', null, label), h('span', null, size))),
          ),
          h('p', { style: { marginTop: 12, marginBottom: 0, fontSize: 11 } }, '选中图层后可随时在底部问 AI，或让它直接改稿。'),
        ),
      )
    }

    function LayerRow({ store, state, node, depth, t }) {
      const selected = state.selection.includes(node.id)
      const collapsed = !!state.collapsed[node.id]
      const drop = state.dropTarget && state.dropTarget.id === node.id ? state.dropTarget.position : null
      const row = h('div', {
        key: node.id,
        'data-layer-id': node.id,
        className: `dsh-ds-layer${selected ? ' selected' : ''}${drop ? ` drop-${drop}` : ''}`,
        style: { paddingLeft: 2 },
        draggable: state.renamingId !== node.id,
        onDragStart: (event) => {
          event.stopPropagation()
          try {
            event.dataTransfer.effectAllowed = 'move'
            event.dataTransfer.setData('text/plain', node.id)
          } catch { /* some engines limit dataTransfer */ }
          store.patch({ draggingLayer: node.id, dropTarget: null })
        },
        onDragEnd: () => {
          if (store.state.draggingLayer || store.state.dropTarget) store.patch({ draggingLayer: null, dropTarget: null })
        },
        onDragOver: (event) => {
          const dragId = state.draggingLayer
          if (!dragId || dragId === node.id) return
          event.preventDefault()
          try { event.dataTransfer.dropEffect = 'move' } catch { /* ignore */ }
          const rect = event.currentTarget.getBoundingClientRect()
          const ratio = (event.clientY - rect.top) / Math.max(1, rect.height)
          const inside = isContainer(node) && ratio > 0.3 && ratio < 0.7
          const position = inside ? 'inside' : ratio < 0.5 ? 'before' : 'after'
          const previous = state.dropTarget
          if (!previous || previous.id !== node.id || previous.position !== position) {
            store.patch({ dropTarget: { id: node.id, position } })
          }
        },
        onDragLeave: (event) => {
          const next = event.relatedTarget
          if (next && event.currentTarget.contains(next)) return
          if (store.state.dropTarget && store.state.dropTarget.id === node.id) store.patch({ dropTarget: null })
        },
        onDrop: (event) => {
          event.preventDefault()
          const dragId = state.draggingLayer
          const target = state.dropTarget && state.dropTarget.id === node.id ? state.dropTarget : null
          const position = target ? target.position : (isContainer(node) ? 'inside' : 'before')
          if (dragId) store.dropLayer(dragId, node.id, position)
          else store.patch({ draggingLayer: null, dropTarget: null })
        },
        onClick: (event) => {
          if (event.shiftKey || event.ctrlKey || event.metaKey) store.toggleSelection(node.id)
          else store.setSelection([node.id])
        },
        onDoubleClick: () => store.patch({ renamingId: node.id }),
      },
        depth ? h('span', { className: 'dsh-ds-layer-guides', 'aria-hidden': true },
          ...Array.from({ length: depth }, (_, index) => h('i', { key: index }))) : null,
        h('button', {
          type: 'button', className: 'dsh-ds-layer-caret',
          onClick: (event) => {
            event.stopPropagation()
            if (node.type !== 'frame' && node.type !== 'group') return
            const next = { ...state.collapsed }
            if (next[node.id]) delete next[node.id]
            else next[node.id] = true
            store.patch({ collapsed: next })
          },
          title: node.type === 'frame' || node.type === 'group' ? '展开/收起' : '',
        }, node.type === 'frame' || node.type === 'group' ? h(Icon, { name: collapsed ? 'chevronRight' : 'chevronDown', size: 12 }) : null),
        h('span', { className: 'dsh-ds-layer-glyph' }, h(Icon, { name: node.type === 'frame' ? 'frame' : node.type === 'group' ? 'group' : node.type === 'text' ? 'text' : node.type === 'image' ? 'image' : node.type === 'ellipse' ? 'ellipse' : 'rect', size: 13 })),
        state.renamingId === node.id
          ? h('input', {
            className: 'dsh-ds-input', style: { height: 20, flex: 1, minWidth: 0 },
            defaultValue: node.name,
            autoFocus: true,
            onClick: (event) => event.stopPropagation(),
            onBlur: (event) => {
              const value = event.target.value.trim()
              if (value) store.mutateNode(node.id, { name: value })
              store.patch({ renamingId: null })
            },
            onKeyDown: (event) => {
              event.stopPropagation()
              if (event.key === 'Enter') event.currentTarget.blur()
              if (event.key === 'Escape') store.patch({ renamingId: null })
            },
          })
          : h('span', { className: 'dsh-ds-layer-name' }, node.name),
        isContainer(node) ? h('span', { className: 'dsh-ds-layer-count' }, String(node.children.length)) : null,
        h('span', { className: 'dsh-ds-layer-actions' },
          h('button', {
            type: 'button', className: `dsh-ds-mini${node.visible ? '' : ' on'}`, title: t('visible'),
            onClick: (event) => { event.stopPropagation(); store.mutateNode(node.id, { visible: !node.visible }) },
          }, h(Icon, { name: node.visible ? 'eye' : 'eyeOff', size: 12 })),
          h('button', {
            type: 'button', className: `dsh-ds-mini${node.locked ? ' on' : ''}`, title: t('locked'),
            onClick: (event) => { event.stopPropagation(); store.mutateNode(node.id, { locked: !node.locked }) },
          }, h(Icon, { name: node.locked ? 'lock' : 'unlock', size: 12 })),
        ),
      )
      const children = (node.type === 'frame' || node.type === 'group') && !collapsed
        ? node.children.slice().reverse().map((child) => h(LayerRow, { key: child.id, store, state, node: child, depth: depth + 1, t }))
        : []
      return h(React.Fragment, { key: node.id }, row, ...children)
    }

    function LayersPanel({ store, state, t }) {
      const listRef = useRef(null)
      useEffect(() => {
        const id = state.selection.length === 1 ? state.selection[0] : null
        if (!id) return
        // Expand collapsed ancestors so the selected layer is visible in the tree.
        const ancestors = []
        let found = findNode(state.doc.nodes, id)
        while (found && found.parent) {
          ancestors.push(found.parent.id)
          found = findNode(state.doc.nodes, found.parent.id)
        }
        if (ancestors.some((ancestor) => state.collapsed[ancestor])) {
          const next = { ...state.collapsed }
          for (const ancestor of ancestors) delete next[ancestor]
          store.patch({ collapsed: next })
        }
        const scroll = () => {
          if (!listRef.current) return
          const el = listRef.current.querySelector(`[data-layer-id="${id}"]`)
          if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' })
        }
        scroll()
        const timer = setTimeout(scroll, 0)
        return () => clearTimeout(timer)
      }, [state.selection, state.doc.activePageId])
      const rows = state.doc.nodes.slice().reverse().map((node) => h(LayerRow, {
        key: node.id, store, state, node, depth: 0, t,
      }))
      return h('div', { className: 'dsh-ds-panel left' },
        h('div', { className: 'dsh-ds-panel-head' },
          h('span', null, t('layers')),
          h('span', { style: { color: 'var(--ds-muted)', fontSize: 10 } }, state.doc.nodes.length ? `${state.doc.nodes.length}` : ''),
          h(IconButton, {
            icon: 'plus', label: t('addScreen'), size: 14,
            onClick: () => store.addFrame('mobile'),
          }),
        ),
        h('div', { className: 'dsh-ds-scroll', ref: listRef },
          h('div', { className: 'dsh-ds-layers' }, rows.length ? rows : h('div', { className: 'dsh-ds-muted', style: { padding: '10px 12px' } }, t('noLayers'))),
          h('div', {
            className: `dsh-ds-droproot${state.draggingLayer ? ' active' : ''}`,
            onDragOver: (event) => { if (state.draggingLayer) event.preventDefault() },
            onDrop: (event) => {
              event.preventDefault()
              if (state.draggingLayer) store.dropLayerToRoot(state.draggingLayer)
            },
          }, state.draggingLayer ? t('rootCanvas') : t('layerDropHint')),
        ),
      )
    }

    function NumField({ label, value, onCommit, disabled }) {
      const [text, setText] = useState(String(Math.round(Number(value) * 10) / 10))
      useEffect(() => { setText(String(Math.round(Number(value) * 10) / 10)) }, [value])
      const commit = () => {
        const n = Number(text)
        if (Number.isFinite(n)) onCommit(n)
        else setText(String(Math.round(Number(value) * 10) / 10))
      }
      return h('label', { className: 'dsh-ds-field' },
        h('span', null, label),
        h('input', {
          className: 'dsh-ds-input mono', value: text, inputMode: 'decimal', disabled,
          style: disabled ? { opacity: .6, cursor: 'default' } : undefined,
          onChange: (event) => setText(event.target.value),
          onBlur: commit,
          onKeyDown: (event) => {
            event.stopPropagation()
            if (event.key === 'Enter') event.currentTarget.blur()
          if (event.key === 'Escape') {
              setText(String(Math.round(Number(value) * 10) / 10))
              event.currentTarget.blur()
            }
          },
        }),
      )
    }

    /** The number on the right of a slider; click it and type an exact value. */
    function SliderValue({ value, min = 0, max = 9999, step = 1, onCommit }) {
      const [text, setText] = useState(String(value))
      useEffect(() => { setText(String(value)) }, [value])
      const commit = () => {
        const n = Number(text)
        if (Number.isFinite(n)) {
          const clamped = clamp(n, min, max)
          const snapped = step > 1 ? min + Math.round((clamped - min) / step) * step : Math.round(clamped)
          onCommit(clamp(snapped, min, max))
        }
        else setText(String(value))
      }
      return h('input', {
        className: 'dsh-ds-weight-value',
        value: text, inputMode: 'numeric', style: { width: 40, padding: '2px 4px' },
        title: '点击输入具体数字',
        onChange: (event) => setText(event.target.value),
        onBlur: commit,
        onKeyDown: (event) => {
          event.stopPropagation()
          if (event.key === 'Enter') event.currentTarget.blur()
          if (event.key === 'Escape') { setText(String(value)); event.currentTarget.blur() }
        },
      })
    }

    function ColorField({ label, value, onCommit, t }) {
      const hex = normalizeHex(value, '#ffffff')
      const [text, setText] = useState(hex)
      useEffect(() => { setText(value || '') }, [value])
      const transparent = isTransparentFill(value)
      return h('div', { className: 'dsh-ds-field' },
        h('span', null, label),
        h('div', { className: 'dsh-ds-color-row' },
          h('label', { className: 'dsh-ds-swatch', title: label },
            h('input', {
              type: 'color', value: hex,
              onChange: (event) => onCommit(event.target.value),
            }),
          ),
          h('input', {
            className: 'dsh-ds-input mono', value: text,
            onChange: (event) => setText(event.target.value),
            onBlur: () => {
              if (text && (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(text.trim()) || /^(transparent|none)$/i.test(text.trim()))) onCommit(text.trim())
              else setText(value || '')
            },
            onKeyDown: (event) => {
              event.stopPropagation()
              if (event.key === 'Enter') event.currentTarget.blur()
            },
          }),
          h('button', {
            type: 'button', className: `dsh-ds-btn${transparent ? ' primary' : ''}`,
            title: t('transparentFill'),
            onClick: () => onCommit('transparent'),
          }, t('transparentFill')),
        ),
      )
    }

    function Seg({ value, options, onChange }) {
      return h('div', { className: 'dsh-ds-seg' },
        ...options.map(([id, label]) => h('button', {
          key: id, type: 'button', className: value === id ? 'on' : '',
          onClick: () => onChange(id),
        }, label)),
      )
    }

    function DocInspector({ store, state, t }) {
      const [title, setTitle] = useState(state.doc.title || '')
      useEffect(() => { setTitle(state.doc.title || '') }, [state.doc.title])
      const counts = { frame: 0, rect: 0, ellipse: 0, text: 0, image: 0, total: 0 }
      walk(state.doc.nodes, (node) => { counts[node.type] += 1; counts.total += 1 })
      return h('div', { className: 'dsh-ds-inspector' },
        h('div', { className: 'dsh-ds-section' },
          h('div', { className: 'dsh-ds-section-title' }, t('doc')),
          h('input', {
            className: 'dsh-ds-input dsh-ds-doc-title', value: title,
            onChange: (event) => setTitle(event.target.value),
            onBlur: () => store.setDocTitle(title.trim() || t('untitled')),
            onKeyDown: (event) => { event.stopPropagation(); if (event.key === 'Enter') event.currentTarget.blur() },
          }),
        ),
        h('div', { className: 'dsh-ds-section' },
          h('div', { className: 'dsh-ds-section-title' }, t('canvas')),
          h(ColorField, {
            label: t('background'), value: state.doc.canvas.background,
            t,
            onCommit: (value) => store.commit((doc) => { doc.canvas.background = value }),
          }),
          h('div', { className: 'dsh-ds-kv', style: { marginTop: 6 } }, h('span', null, t('layers')), h('b', null, counts.total)),
          h('div', { className: 'dsh-ds-kv' }, h('span', null, t('screens')), h('b', null, counts.frame)),
        ),
        h('div', { className: 'dsh-ds-section' },
          h('div', { className: 'dsh-ds-section-title' }, t('brief')),
          h('button', {
            type: 'button', className: 'dsh-ds-btn', style: { width: '100%' },
            onClick: () => store.patch({ briefOpen: true }),
          }, h(Icon, { name: 'brief', size: 14 }), t('brief')),
        ),
        h('div', { className: 'dsh-ds-section' },
          h('div', { className: 'dsh-ds-section-title' }, t('addScreen')),
          h('div', { className: 'dsh-ds-presets' },
            ...[['desktop', t('desktop'), '1440×900'], ['mobile', t('mobile'), '390×自动高'], ['tablet', t('tablet'), '768×1024'], ['square', t('square'), '800×800']].map(([id, label, size]) => h('button', {
              key: id, type: 'button', className: 'dsh-ds-preset',
              onClick: () => store.addFrame(id),
            }, h('b', null, label), h('span', null, size))),
          ),
        ),
        h('div', { className: 'dsh-ds-section' },
          h('button', { type: 'button', className: 'dsh-ds-btn danger', onClick: () => store.clearCanvas() }, t('clear')),
        ),
      )
    }

    function NodeInspector({ store, state, t, node }) {
      const update = (patch) => store.mutateNode(node.id, patch)
      const fileRef = useRef(null)
      const located = findNode(state.doc.nodes, node.id)
      const parentNode = located && located.parent ? located.parent : null
      const blockedIds = collectIds(node)
      const containerOptions = []
      walk(state.doc.nodes, (candidate) => {
        if (isContainer(candidate) && !blockedIds.has(candidate.id)) containerOptions.push(candidate)
      })
      const [customFont, setCustomFont] = useState(node.fontFamily || '')
      const fontRegistry = useSystemFonts()
      const systemFonts = fontRegistry.families
      const readingFonts = fontRegistry.status === 'loading'
      useEffect(() => { setCustomFont(node.fontFamily || '') }, [node.id, node.fontFamily])
      const opacity = Math.round((node.opacity ?? 1) * 100)
      const isCustomFont = Boolean(node.fontFamily) && !FONT_OPTIONS.some(([value]) => value === node.fontFamily)
      const commitFont = () => {
        const next = fontStack(customFont)
        if (next !== (node.fontFamily || '')) update({ fontFamily: next })
      }
      const onImage = (event) => {
        const file = event.target.files && event.target.files[0]
        event.target.value = ''
        if (!file) return
        if (file.size > 2 * 1024 * 1024) {
          store.toast(t('imageTooLarge'), 'error')
          return
        }
        const reader = new FileReader()
        reader.onload = () => update({ src: String(reader.result) })
        reader.readAsDataURL(file)
      }
      return h('div', { className: 'dsh-ds-inspector' },
        h('div', { className: 'dsh-ds-section' },
          h('div', { style: { display: 'flex', gap: 6, alignItems: 'center' } },
            h('span', { style: { color: 'var(--ds-muted)' } }, h(Icon, { name: node.type === 'frame' ? 'frame' : node.type === 'text' ? 'text' : node.type === 'image' ? 'image' : node.type === 'ellipse' ? 'ellipse' : 'rect', size: 15 })),
            h('input', {
              className: 'dsh-ds-input', value: node.name, style: { flex: 1 },
              onChange: (event) => update({ name: event.target.value }),
            }),
            h('button', {
              type: 'button', className: `dsh-ds-mini${node.visible ? '' : ' on'}`, title: t('visible'),
              onClick: () => update({ visible: !node.visible }),
            }, h(Icon, { name: node.visible ? 'eye' : 'eyeOff', size: 14 })),
            h('button', {
              type: 'button', className: `dsh-ds-mini${node.locked ? ' on' : ''}`, title: t('locked'),
              onClick: () => update({ locked: !node.locked }),
            }, h(Icon, { name: node.locked ? 'lock' : 'unlock', size: 14 })),
          ),
        ),
        h('div', { className: 'dsh-ds-section' },
          h('div', { className: 'dsh-ds-section-title' }, t('hierarchy')),
          h('div', { className: 'dsh-ds-field' },
            h('span', null, t('parentLayer')),
            h('select', {
              className: 'dsh-ds-input',
              value: parentNode ? parentNode.id : '',
              onChange: (event) => store.reparentSelection(event.target.value || null),
            },
              h('option', { value: '' }, t('rootCanvas')),
              ...containerOptions.map((candidate) => h('option', { key: candidate.id, value: candidate.id },
                `${candidate.type === 'frame' ? t('frame') : t('group')} · ${candidate.name}`)),
            ),
          ),
          parentNode ? h('div', { className: 'dsh-ds-actions' },
            h('button', { type: 'button', className: 'dsh-ds-btn', onClick: () => store.moveOutSelection() }, t('outdent')),
          ) : null,
        ),
        h('div', { className: 'dsh-ds-section' },
          h('div', { className: 'dsh-ds-section-title' }, t('position')),
          h('div', { className: 'dsh-ds-grid2' },
            h(NumField, { label: t('x'), value: node.x, onCommit: (v) => update({ x: Math.round(v) }) }),
            h(NumField, { label: t('y'), value: node.y, onCommit: (v) => update({ y: Math.round(v) }) }),
            h(NumField, { label: t('w'), value: node.w, disabled: node.type === 'group', onCommit: (v) => update({ w: Math.max(4, Math.round(v)) }) }),
            h(NumField, { label: t('h'), value: node.h, disabled: node.type === 'group' || (node.type === 'frame' && node.autoHeight === true), onCommit: (v) => update({ h: Math.max(4, Math.round(v)) }) }),
          ),
        ),
        node.type === 'text' ? h('div', { className: 'dsh-ds-section' },
          h('div', { className: 'dsh-ds-section-title' }, t('textContent')),
          h('textarea', {
            className: 'dsh-ds-input', value: node.text || '',
            onChange: (event) => update({ text: event.target.value }),
            onKeyDown: (event) => event.stopPropagation(),
          }),
          h('div', { className: 'dsh-ds-field', style: { marginTop: 6 } },
            h('span', null, t('fontFamily')),
            h('select', {
              className: 'dsh-ds-input',
              value: node.fontFamily || '',
              onChange: (event) => {
                const value = event.target.value
                if (value === '__custom__') {
                  const typed = window.prompt(t('fontInputHint'), customFont || '')
                  if (typed && typed.trim()) {
                    const next = fontStack(typed.trim())
                    setCustomFont(next)
                    update({ fontFamily: next })
                  }
                  return
                }
                setCustomFont(value)
                update({ fontFamily: value })
              },
            },
              FONT_OPTIONS.map(([value, label]) => h('option', { key: value || 'default', value }, label)),
              systemFonts.length
                ? h('optgroup', { label: t('systemFonts') },
                  ...systemFonts.map((family) => h('option', { key: family, value: fontStack(family) }, family)))
                : null,
              isCustomFont ? h('option', { value: node.fontFamily }, '自定义 / Custom') : null,
              h('option', { value: '__custom__' }, readingFonts ? t('readingFonts') : t('fontCustomOption')),
            ),
          ),
          h('div', { className: 'dsh-ds-grid2', style: { marginTop: 6 } },
            h(NumField, { label: t('fontSize'), value: node.fontSize, onCommit: (v) => update({ fontSize: clamp(v, 6, 400) }) }),
            h(NumField, { label: t('lineHeight'), value: node.lineHeight, onCommit: (v) => update({ lineHeight: clamp(v, 0.8, 4) }) }),
          ),
          h('div', { className: 'dsh-ds-field', style: { marginTop: 6 } },
            h('span', null, t('fontWeight')),
            (() => {
              const weights = weightsForFamily(node.fontFamily)
              if (weights && weights.length > 1) {
                return h('select', {
                  className: 'dsh-ds-input', value: String(node.fontWeight || 400),
                  onChange: (event) => update({ fontWeight: Number(event.target.value) }),
                }, ...weights.map((weight) => h('option', { key: weight, value: String(weight) }, String(weight))))
              }
              return h('div', { className: 'dsh-ds-weight-row' },
                h('input', {
                  type: 'range', min: 100, max: 900, step: 50,
                  value: Number(node.fontWeight) || 400,
                  className: 'dsh-ds-range',
                  onChange: (event) => update({ fontWeight: Number(event.target.value) }),
                }),
                h(SliderValue, { value: Number(node.fontWeight) || 400, min: 100, max: 900, step: 50, onCommit: (v) => update({ fontWeight: v }) }),
              )
            })(),
          ),
          h('div', { className: 'dsh-ds-field', style: { marginTop: 6 } },
            h('span', null, t('align')),
            h(Seg, {
              value: node.align || 'left',
              options: [['left', '左'], ['center', '中'], ['right', '右']],
              onChange: (value) => update({ align: value }),
            }),
          ),
          h('div', { className: 'dsh-ds-field', style: { marginTop: 6 } },
            h('span', null, t('valign')),
            h(Seg, {
              value: node.valign || 'top',
              options: [['top', '上'], ['middle', '中'], ['bottom', '下']],
              onChange: (value) => update({ valign: value }),
            }),
          ),
          h(ColorField, { label: t('color'), value: node.color, onCommit: (value) => update({ color: value }), t }),
        ) : null,
        (node.type === 'rect' || node.type === 'ellipse' || node.type === 'frame') ? h('div', { className: 'dsh-ds-section' },
          h('div', { className: 'dsh-ds-section-title' }, t('fill')),
          h(ColorField, { label: t('fill'), value: node.fill, onCommit: (value) => update({ fill: value }), t }),
          node.type !== 'ellipse' ? h('div', { className: 'dsh-ds-field', style: { marginTop: 6 } },
            h('span', null, t('radius')),
            h('div', { className: 'dsh-ds-weight-row' },
              h('input', {
                type: 'range', min: 0, max: 200, step: 1,
                value: clamp(Number(node.radius) || 0, 0, 200),
                className: 'dsh-ds-range',
                onChange: (event) => update({ radius: Number(event.target.value) }),
              }),
              h(SliderValue, { value: Math.round(Number(node.radius) || 0), min: 0, max: 200, onCommit: (v) => update({ radius: v }) }),
            ),
          ) : null,
          node.type !== 'frame' ? h('div', { style: { marginTop: 6 } },
            h(ColorField, { label: t('stroke'), value: node.stroke, onCommit: (value) => update({ stroke: value }), t }),
            h(NumField, { label: '粗细', value: node.strokeWidth || 1, onCommit: (v) => update({ strokeWidth: clamp(v, 0, 40) }) }),
          ) : null,
        ) : null,
        node.type === 'image' ? h('div', { className: 'dsh-ds-section' },
          h('div', { className: 'dsh-ds-section-title' }, t('imageSrc')),
          h('input', {
            className: 'dsh-ds-input', value: node.src || '', placeholder: 'https://…',
            onChange: (event) => update({ src: event.target.value }),
            onKeyDown: (event) => event.stopPropagation(),
          }),
          h('div', { className: 'dsh-ds-actions', style: { marginTop: 6 } },
            h('button', { type: 'button', className: 'dsh-ds-btn', onClick: () => fileRef.current && fileRef.current.click() }, t('chooseImage')),
            h('input', { ref: fileRef, type: 'file', accept: 'image/*', style: { display: 'none' }, onChange: onImage }),
          ),
          h('div', { className: 'dsh-ds-field', style: { marginTop: 6 } },
            h('span', null, '适应'),
            h(Seg, {
              value: node.fit || 'cover',
              options: [['cover', t('fitCover')], ['contain', t('fitContain')], ['fill', t('fitFill')]],
              onChange: (value) => update({ fit: value }),
            }),
          ),
        ) : null,
        node.type === 'frame' ? h('div', { className: 'dsh-ds-section' },
          h('div', { className: 'dsh-ds-section-title' }, t('frame')),
          h('label', { style: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 } },
            h('input', { type: 'checkbox', checked: node.clip !== false, onChange: (event) => update({ clip: event.target.checked }) }),
            t('clip'),
          ),
          h('label', { style: { display: 'flex', alignItems: 'center', gap: 6 } },
            h('input', { type: 'checkbox', checked: node.shadow === true, onChange: (event) => update({ shadow: event.target.checked }) }),
            t('shadow'),
          ),
          h('label', { style: { display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 } },
            h('input', { type: 'checkbox', checked: node.autoHeight === true, onChange: (event) => update({ autoHeight: event.target.checked }) }),
            t('autoHeight'),
          ),
          node.autoHeight ? h('div', { style: { marginTop: 6 } },
            h(NumField, { label: t('minHeight'), value: node.minHeight || 0, onCommit: (v) => update({ minHeight: Math.max(0, Math.round(v)) }) }),
          ) : null,
        ) : null,
        h('div', { className: 'dsh-ds-section' },
          h('div', { className: 'dsh-ds-section-title' }, t('opacity')),
          h('input', {
            className: 'dsh-ds-input mono', type: 'number', min: 0, max: 100, value: opacity,
            onChange: (event) => update({ opacity: clamp(Number(event.target.value) / 100, 0, 1) }),
          }),
        ),
        h('div', { className: 'dsh-ds-section' },
          h('div', { className: 'dsh-ds-actions' },
            node.type === 'group' ? h('button', { type: 'button', className: 'dsh-ds-btn', onClick: () => store.ungroupSelection() }, t('ungroup')) : null,
            h('button', { type: 'button', className: 'dsh-ds-btn', onClick: () => store.toggleLockSelection() }, node.locked ? t('unlockSelection') : t('lockSelection')),
            h('button', { type: 'button', className: 'dsh-ds-btn', onClick: () => store.duplicateSelection() }, t('duplicate')),
            h('button', { type: 'button', className: 'dsh-ds-btn', onClick: () => store.moveSelection(1) }, t('forward')),
            h('button', { type: 'button', className: 'dsh-ds-btn', onClick: () => store.moveSelection(-1) }, t('backward')),
            h('button', { type: 'button', className: 'dsh-ds-btn danger', onClick: () => store.deleteSelection() }, t('remove')),
          ),
        ),
      )
    }

    function MultiInspector({ store, state, t }) {
      const nodes = state.selection
        .map((id) => findNode(state.doc.nodes, id))
        .filter(Boolean)
        .map((found) => found.node)
      const texts = nodes.filter((node) => node.type === 'text')
      const shapes = nodes.filter((node) => node.type === 'rect' || node.type === 'frame')
      const radii = shapes.map((node) => Math.round(Number(node.radius) || 0))
      const radiusValue = radii.length && radii.every((value) => value === radii[0]) ? radii[0] : null
      const fontFamilies = texts.map((node) => node.fontFamily || '')
      const fontValue = fontFamilies.length && fontFamilies.every((value) => value === fontFamilies[0]) ? fontFamilies[0] : ''
      const fonts = useSystemFonts()
      return h('div', { className: 'dsh-ds-inspector' },
        h('div', { className: 'dsh-ds-section' },
          h('div', { className: 'dsh-ds-section-title' }, t('selection')),
          h('div', { className: 'dsh-ds-doc-title' }, `${state.selection.length} 个图层`),
          h('div', { className: 'dsh-ds-muted', style: { marginTop: 4 } }, '拖动可一起移动；Shift / Ctrl 点击可增减选择。'),
        ),
        h('div', { className: 'dsh-ds-section' },
          h('div', { className: 'dsh-ds-section-title' }, '对齐'),
          h('div', { className: 'dsh-ds-actions' },
            h('button', { type: 'button', className: 'dsh-ds-btn', onClick: () => store.alignSelection('left') }, t('alignLeft')),
            h('button', { type: 'button', className: 'dsh-ds-btn', onClick: () => store.alignSelection('center') }, t('alignCenter')),
            h('button', { type: 'button', className: 'dsh-ds-btn', onClick: () => store.alignSelection('right') }, t('alignRight')),
            h('button', { type: 'button', className: 'dsh-ds-btn', onClick: () => store.alignSelection('top') }, t('alignTop')),
            h('button', { type: 'button', className: 'dsh-ds-btn', onClick: () => store.alignSelection('middle') }, t('alignMiddle')),
            h('button', { type: 'button', className: 'dsh-ds-btn', onClick: () => store.alignSelection('bottom') }, t('alignBottom')),
          ),
        ),
        h('div', { className: 'dsh-ds-section' },
          texts.length
            ? h('div', { className: 'dsh-ds-field', style: { marginBottom: 6 } },
              h('span', null, `${t('fontFamily')}（${texts.length} 个文本）`),
              h('select', {
                className: 'dsh-ds-input',
                value: fontValue,
                onChange: (event) => {
                  const value = event.target.value
                  if (value === '__custom__') {
                    const typed = window.prompt(t('fontInputHint'), '')
                    if (!typed || !typed.trim()) return
                    store.updateSelection({ fontFamily: fontStack(typed.trim()) })
                    return
                  }
                  store.updateSelection({ fontFamily: value })
                },
              },
                FONT_OPTIONS.map(([value, label]) => h('option', { key: value || 'default', value }, label)),
                fonts.families.length
                  ? h('optgroup', { label: t('systemFonts') },
                    ...fonts.families.map((family) => h('option', { key: family, value: fontStack(family) }, family)))
                  : null,
                h('option', { value: '__custom__' }, t('fontCustomOption')),
              ),
            )
            : null,
          shapes.length
            ? h('div', { className: 'dsh-ds-field' },
              h('span', null, `${t('radius')}（${shapes.length} ${t('shapeCount')}）`),
              h('div', { className: 'dsh-ds-weight-row' },
                h('input', {
                  type: 'range', min: 0, max: 200, step: 1,
                  value: radiusValue === null ? 12 : radiusValue,
                  className: 'dsh-ds-range',
                  onChange: (event) => store.updateSelection({ radius: Number(event.target.value) }),
                }),
                h(SliderValue, { value: radiusValue === null ? 12 : radiusValue, min: 0, max: 200, onCommit: (v) => store.updateSelection({ radius: v }) }),
              ),
            )
            : null,
        ),
        h('div', { className: 'dsh-ds-section' },
          h('div', { className: 'dsh-ds-actions' },
            h('button', { type: 'button', className: 'dsh-ds-btn', onClick: () => store.groupSelection() }, t('group')),
            h('button', { type: 'button', className: 'dsh-ds-btn', onClick: () => store.toggleLockSelection() }, t('lockSelection')),
            h('button', { type: 'button', className: 'dsh-ds-btn', onClick: () => store.duplicateSelection() }, t('duplicate')),
            h('button', { type: 'button', className: 'dsh-ds-btn danger', onClick: () => store.deleteSelection() }, t('remove')),
          ),
        ),
      )
    }

    function Inspector({ store, state, t }) {
      if (!state.doc) return null
      const found = state.selection.length === 1 ? findNode(state.doc.nodes, state.selection[0]) : undefined
      return h('div', { className: 'dsh-ds-panel right' },
        h('div', { className: 'dsh-ds-panel-head' }, h('span', null, t('properties'))),
        h('div', { className: 'dsh-ds-scroll' },
          state.selection.length === 0 ? h(DocInspector, { store, state, t })
            : state.selection.length === 1 && found ? h(NodeInspector, { store, state, t, node: found.node })
              : h(MultiInspector, { store, state, t }),
        ),
      )
    }

    function BottomPanel({ store, state, t }) {
      return h('div', { className: 'dsh-ds-bottom', style: { height: state.panelOpen ? 196 : 31 } },
        h('div', { className: 'dsh-ds-tabs' },
          h('button', { type: 'button', className: `dsh-ds-tab${state.panelTab === 'layers' ? ' on' : ''}`, onClick: () => store.patch({ panelTab: 'layers' }) }, t('layers')),
          h('button', { type: 'button', className: `dsh-ds-tab${state.panelTab === 'properties' ? ' on' : ''}`, onClick: () => store.patch({ panelTab: 'properties' }) }, t('properties')),
          h('span', { className: 'dsh-ds-spacer' }),
          h('button', { type: 'button', className: 'dsh-ds-tab', onClick: () => store.patch({ panelOpen: !state.panelOpen }) }, state.panelOpen ? '收起' : '展开'),
        ),
        state.panelOpen ? h('div', { className: 'dsh-ds-scroll' },
          state.panelTab === 'layers'
            ? h('div', { className: 'dsh-ds-layers' }, state.doc.nodes.slice().reverse().map((node) => h(LayerRow, { key: node.id, store, state, node, depth: 0, t })))
            : (state.selection.length === 0 ? h(DocInspector, { store, state, t })
              : state.selection.length === 1 && findNode(state.doc.nodes, state.selection[0])
                ? h(NodeInspector, { store, state, t, node: findNode(state.doc.nodes, state.selection[0]).node })
                : h(MultiInspector, { store, state, t })),
        ) : null,
      )
    }

    function AskBar({ store, state, t }) {
      const meta = state.selection.length
        ? t('askSelection', { n: state.selection.length })
        : t('noSelection')
      const queue = store.pageComments()
      const inputRef = useRef(null)
      useEffect(() => {
        if (state.askOpen && inputRef.current) inputRef.current.focus()
      }, [state.askOpen])
      return h('div', { className: 'dsh-ds-askdock' },
        h('div', { className: 'dsh-ds-askrow' },
          h('button', {
            type: 'button', className: `dsh-ds-askcomment${state.commentPick ? ' on' : ''}`,
            title: t('comment'),
            'aria-label': t('comment'),
            onClick: () => store.toggleCommentPick(),
          }, h(Icon, { name: 'comment', size: 15 })),
          h('div', { className: 'dsh-ds-ask' },
            h('span', { className: 'dsh-ds-ask-dot', title: meta, 'aria-hidden': true }, 'AI'),
            h('textarea', {
              ref: inputRef,
              className: 'dsh-ds-ask-input', rows: 1, value: state.askDraft,
              placeholder: t('askPlaceholder'),
              title: meta,
              onChange: (event) => store.patch({ askDraft: event.target.value }),
              onKeyDown: (event) => {
                event.stopPropagation()
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  store.ask()
                }
              },
            }),
            h('button', {
              type: 'button', className: 'dsh-ds-queuebtn', title: t('queueAdd'), 'aria-label': t('queueAdd'),
              disabled: state.askSending,
              onClick: () => store.queueRequest(),
            }, h(Icon, { name: 'queue', size: 14 }), h('span', null, t('queueAdd'))),
            h('button', {
              type: 'button', className: 'dsh-ds-send', title: t('askSend'),
              disabled: state.askSending || (!state.askDraft.trim() && queue.length === 0),
              onClick: () => store.ask(),
            }, state.askSending ? h('span', { className: 'dsh-ds-spin' }) : h(Icon, { name: 'send', size: 15 })),
          ),
        ),
        queue.length ? h('div', { className: 'dsh-ds-askqueue' },
          h('div', { className: 'dsh-ds-askqueue-title' },
            h('span', null, `${t('queueTitle')} · ${queue.length}`),
            h('span', { className: 'dsh-ds-spacer' }),
            h('button', { type: 'button', className: 'dsh-ds-mini', title: t('clear'), onClick: () => store.clearComments() },
              h(Icon, { name: 'trash', size: 11 })),
          ),
          ...queue.map((comment, index) => h('div', { key: comment.id, className: 'dsh-ds-askqueue-item' },
            h('span', { className: 'dsh-ds-askqueue-num' }, String(index + 1)),
            h('div', { className: 'dsh-ds-askqueue-body' },
              h('div', { className: 'dsh-ds-askqueue-target' },
                comment.nodeName
                  ? (comment.parentName ? `${comment.parentName} › ${comment.nodeName}` : comment.nodeName)
                  : t('queueNoTarget')),
              h('div', { className: 'dsh-ds-askqueue-text' }, comment.text),
            ),
            h('button', { type: 'button', className: 'dsh-ds-mini', title: t('remove'), onClick: () => store.removeComment(comment.id) },
              h(Icon, { name: 'close', size: 11 })),
          )),
        ) : null,
      )
    }

    function Banner({ store, state, t }) {
      if (!state.conflict && !state.incoming) return null
      return h('div', { className: 'dsh-ds-banner' },
        h(Icon, { name: 'alert', size: 14 }),
        h('span', null, state.conflict ? t('conflict') : t('remoteUpdate')),
        h('span', { className: 'dsh-ds-spacer' }),
        state.conflict ? h(React.Fragment, null,
          h('button', { type: 'button', className: 'dsh-ds-btn', onClick: () => store.acceptRemote() }, t('useTheirs')),
          h('button', { type: 'button', className: 'dsh-ds-btn', onClick: () => store.keepMine() }, t('useMine')),
        ) : h('button', { type: 'button', className: 'dsh-ds-btn primary', onClick: () => store.acceptRemote() }, t('loadRemote')),
      )
    }

    function BriefPanel({ store, state, t, onClose }) {
      const current = (state.doc.brief && state.doc.brief.text) || ''
      const currentDesign = state.doc.designSystem || ''
      const [text, setText] = useState(current)
      const [design, setDesign] = useState(currentDesign)
      const [generating, setGenerating] = useState(false)
      const areaRef = useRef(null)
      const designRef = useRef(null)
      const fileRef = useRef(null)
      useEffect(() => { setText(current) }, [current])
      useEffect(() => {
        setDesign(currentDesign)
        if (currentDesign.trim()) setGenerating(false)
      }, [currentDesign])
      const save = () => {
        if (text !== current) store.setBrief(text)
      }
      const saveDesign = () => {
        if (design !== currentDesign) {
          store.setDesignSystem(design)
          if (design.trim()) store.pushDesignToChat(design)
        }
      }
      const close = () => {
        save()
        saveDesign()
        onClose()
      }
      const onFile = async (event) => {
        const file = event.target.files && event.target.files[0]
        event.target.value = ''
        if (!file) return
        try {
          const raw = await file.text()
          if (text.trim() && !window.confirm(t('briefImportReplace'))) return
          setText(raw)
          store.setBrief(raw)
          store.toast(t('briefImported'), 'ok')
        } catch (error) {
          store.toast(`${t('briefImportFail')}: ${error.message}`, 'error')
        }
      }
      const addRequirement = () => {
        const next = `${text.replace(/\s*$/, '')}${text.trim() ? '\n' : ''}- `
        setText(next)
        requestAnimationFrame(() => {
          if (!areaRef.current) return
          areaRef.current.focus()
          areaRef.current.setSelectionRange(next.length, next.length)
        })
      }
      const generate = async () => {
        save()
        await store.flushSave()
        setGenerating(true)
        // Send the text that is in the editor right now (not whatever was saved before).
        const ok = await store.askDesignSystem({ brief: text, designMd: design })
        if (!ok) setGenerating(false)
      }
      const exportMarkdown = () => {
        saveDesign()
        if (!design.trim()) {
          store.toast(t('briefExportEmpty'), 'warn')
          return
        }
        downloadBlob(`${store.safeName()}-design.md`, new Blob([design], { type: 'text/markdown;charset=utf-8' }))
      }
      return h('div', {
        className: 'dsh-ds-modal-backdrop',
        onPointerDown: (event) => { if (event.target === event.currentTarget) close() },
        onKeyDown: (event) => { if (event.key === 'Escape') { event.stopPropagation(); close() } },
      },
        h('div', { className: 'dsh-ds-modal', role: 'dialog', 'aria-modal': true, onPointerDown: (event) => event.stopPropagation() },
          h('div', { className: 'dsh-ds-modal-head' },
            h('span', { style: { color: 'var(--ds-accent)' } }, h(Icon, { name: 'brief', size: 16 })),
            h('span', null, t('brief')),
            h('span', { className: 'dsh-ds-muted', style: { fontSize: 10, fontWeight: 400 } }, t('briefDesc')),
            h('span', { className: 'dsh-ds-spacer' }),
            h(IconButton, { icon: 'close', label: t('close'), onClick: close }),
          ),
          h('div', { className: 'dsh-ds-modal-body' },
            h('div', { className: 'dsh-ds-section-title' }, '设计要求'),
            h('textarea', {
              ref: areaRef,
              className: 'dsh-ds-input',
              value: text,
              placeholder: t('briefPlaceholder'),
              style: { minHeight: 100 },
              onChange: (event) => setText(event.target.value),
              onBlur: save,
              onKeyDown: (event) => event.stopPropagation(),
            }),
            h('div', { className: 'dsh-ds-modal-actions' },
              h('button', { type: 'button', className: 'dsh-ds-btn', onClick: () => fileRef.current && fileRef.current.click() }, t('briefImport')),
              h('input', { ref: fileRef, type: 'file', accept: '.md,.markdown,text/markdown,text/plain', style: { display: 'none' }, onChange: onFile }),
              h('button', { type: 'button', className: 'dsh-ds-btn', onClick: addRequirement }, t('briefAdd')),
              h('span', { className: 'dsh-ds-spacer' }),
              h('button', {
                type: 'button', className: 'dsh-ds-btn primary',
                onClick: () => { save(); store.toast(t('saved'), 'ok') },
              }, t('briefSave')),
            ),
            h('div', { className: 'dsh-ds-section-title', style: { margin: '4px 0 0' } }, t('briefDesignTitle')),
            h('div', { className: 'dsh-ds-muted', style: { fontSize: 10, marginTop: -4 } }, t('briefDesignHint')),
            h('textarea', {
              ref: designRef,
              className: 'dsh-ds-input',
              value: design,
              placeholder: t('briefNoDesign'),
              style: { minHeight: 210, fontFamily: 'ui-monospace, "Cascadia Code", Consolas, monospace', fontSize: 11 },
              onChange: (event) => setDesign(event.target.value),
              onBlur: saveDesign,
              onKeyDown: (event) => event.stopPropagation(),
            }),
            h('div', { className: 'dsh-ds-modal-actions' },
              h('button', {
                type: 'button', className: 'dsh-ds-btn primary', disabled: generating, onClick: generate,
              }, generating ? '生成中…' : t('briefGenerate')),
            ),
            generating ? h('div', { className: 'dsh-ds-muted', style: { fontSize: 10 } }, t('briefGenerating')) : null,
          ),
          h('div', { className: 'dsh-ds-modal-foot' },
            h('button', { type: 'button', className: 'dsh-ds-btn', onClick: exportMarkdown }, t('briefExport')),
            h('span', { className: 'dsh-ds-spacer' }),
            h('button', { type: 'button', className: 'dsh-ds-btn', onClick: close }, t('briefSaveClose')),
          ),
        ),
      )
    }

    const ABOUT_LINKS = [
      { id: 'home', label: 'aboutHome', href: 'https://github.com/syskuku/syskuku-dsh-design', icon: 'frame' },
      { id: 'repo', label: 'aboutRepo', href: 'https://github.com/syskuku/syskuku-dsh-design', icon: 'duplicate' },
      { id: 'site', label: 'aboutSite', href: 'https://www.imikufans.com', icon: 'image' },
      { id: 'bili', label: 'aboutBili', href: 'https://space.bilibili.com/473348127', icon: 'comment' },
    ]

    function SettingsPanel({ store, state, t, onClose }) {
      const fonts = useSystemFonts()
      const defaultFont = state.defaultFont || ''
      const isPreset = FONT_OPTIONS.some(([value]) => value === defaultFont)
      const isSystem = fonts.families.some((family) => fontStack(family) === defaultFont)
      return h('div', {
        className: 'dsh-ds-modal-backdrop',
        onPointerDown: (event) => { if (event.target === event.currentTarget) onClose() },
      },
        h('div', { className: 'dsh-ds-modal', role: 'dialog', 'aria-modal': true, style: { width: 'min(440px, 100%)' }, onPointerDown: (event) => event.stopPropagation() },
          h('div', { className: 'dsh-ds-modal-head' },
            h('span', { style: { color: 'var(--ds-accent)' } }, h(Icon, { name: 'settings', size: 16 })),
            h('span', null, t('settings')),
            h('span', { className: 'dsh-ds-spacer' }),
            h(IconButton, { icon: 'close', label: t('close'), onClick: onClose }),
          ),
          h('div', { className: 'dsh-ds-modal-body' },
            h('div', { className: 'dsh-ds-section-title' }, t('defaultFont')),
            h('select', {
              className: 'dsh-ds-input',
              value: defaultFont,
              'aria-label': t('defaultFont'),
              onChange: (event) => {
                const value = event.target.value
                if (value === '__custom__') {
                  const typed = window.prompt(t('fontInputHint'), familyOfFontStack(defaultFont) || '')
                  if (typed && typed.trim()) store.setDefaultFont(fontStack(typed.trim()))
                  return
                }
                store.setDefaultFont(value)
              },
            },
              FONT_OPTIONS.map(([value, label]) => h('option', { key: value || 'default', value }, label)),
              fonts.families.length
                ? h('optgroup', { label: t('systemFonts') },
                  ...fonts.families.map((family) => h('option', { key: family, value: fontStack(family) }, family)))
                : null,
              defaultFont && !isPreset && !isSystem
                ? h('option', { value: defaultFont }, familyOfFontStack(defaultFont) || defaultFont)
                : null,
              h('option', { value: '__custom__' }, t('fontCustomOption')),
            ),
            h('div', { className: 'dsh-ds-section-title' }, t('fastMode')),
            h('label', { style: { display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 12 } },
              h('input', {
                type: 'checkbox', checked: !!state.fastMode,
                onChange: (event) => store.setFastMode(event.target.checked),
              }),
              h('span', null, t('fastModeLabel')),
            ),
            h('div', { className: 'dsh-ds-section-title' }, t('about')),
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 10 } },
              h('span', { style: { color: 'var(--ds-accent)' } }, h(DesignerMark, { size: 34 })),
              h('div', null,
                h('div', { style: { fontSize: 13, fontWeight: 600 } }, 'DSH UI 设计器'),
                h('div', { className: 'dsh-ds-muted', style: { fontSize: 11 } },
                  state.pluginVersion ? `${t('aboutAuthor')} · v${state.pluginVersion}` : t('aboutAuthor')),
              ),
            ),
            h('div', { className: 'dsh-ds-muted', style: { fontSize: 11, lineHeight: 1.5 } }, t('aboutDesc')),
            h('div', { className: 'dsh-ds-about-links' },
              ...ABOUT_LINKS.map((link) => h('a', {
                key: link.id,
                className: 'dsh-ds-about-link',
                href: link.href,
                target: '_blank',
                rel: 'noreferrer noopener',
              },
                h(Icon, { name: link.icon, size: 13 }),
                h('span', null, t(link.label)),
                h('span', { className: 'dsh-ds-about-url' }, link.href.replace(/^https?:\/\//, '')),
              )),
            ),
            h('div', {
              className: 'dsh-ds-about-star',
            },
              h(Icon, { name: 'comment', size: 13 }),
              h('span', null, t('aboutStar')),
            ),
          ),
          h('div', { className: 'dsh-ds-modal-foot' },
            h('a', {
              className: 'dsh-ds-btn primary', href: 'https://github.com/syskuku/syskuku-dsh-design',
              target: '_blank', rel: 'noreferrer noopener', style: { textDecoration: 'none' },
            }, '★ Star'),
            h('span', { className: 'dsh-ds-spacer' }),
            h('button', { type: 'button', className: 'dsh-ds-btn', onClick: onClose }, t('close')),
          ),
        ),
      )
    }

    function UpdateDialog({ store, state, t }) {
      const info = state.updateInfo
      const [copied, setCopied] = useState(false)
      if (!info) return null
      const close = () => store.dismissUpdate()
      const command = info.installCommand || 'pnpm add github:syskuku/syskuku-dsh-design'
      const copy = () => {
        const done = () => {
          setCopied(true)
          setTimeout(() => setCopied(false), 1600)
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(command).then(done, done)
          return
        }
        const area = document.createElement('textarea')
        area.value = command
        document.body.appendChild(area)
        area.select()
        try { document.execCommand('copy') } catch { /* ignore */ }
        area.remove()
        done()
      }
      return h('div', {
        className: 'dsh-ds-modal-backdrop',
        onPointerDown: (event) => { if (event.target === event.currentTarget) close() },
      },
        h('div', { className: 'dsh-ds-modal', role: 'dialog', 'aria-modal': true, style: { width: 'min(480px, 100%)' } },
          h('div', { className: 'dsh-ds-modal-head' },
            h('span', { style: { color: 'var(--ds-accent)' } }, h(Icon, { name: 'refresh', size: 16 })),
            h('span', null, `${t('updateTitle')} v${info.latest}`),
            h('span', { className: 'dsh-ds-spacer' }),
            h(IconButton, { icon: 'close', label: t('close'), onClick: close }),
          ),
          h('div', { className: 'dsh-ds-modal-body' },
            h('div', { className: 'dsh-ds-muted', style: { fontSize: 12 } }, t('updateCurrent', { from: info.current, to: info.latest })),
            h('div', { className: 'dsh-ds-update-howto' }, t('updateHowTo')),
            h('pre', { className: 'dsh-ds-update-cmd' }, h('code', null, command)),
            h('div', { className: 'dsh-ds-update-note' }, t('updateRestart')),
            h('div', { className: 'dsh-ds-update-missing-title' }, t('updateMissingTitle')),
            h('ul', { className: 'dsh-ds-update-missing' },
              h('li', null, t('updateMissingPnpm')),
              h('li', null, t('updateMissingGit')),
              h('li', null, t('updateGitMissing')),
            ),
            info.notes ? h(React.Fragment, null,
              h('div', { className: 'dsh-ds-section-title', style: { margin: '4px 0 0' } }, t('updateNotes')),
              h('pre', { className: 'dsh-ds-brief-preview' }, info.notes),
            ) : null,
          ),
          h('div', { className: 'dsh-ds-modal-foot' },
            h('button', {
              type: 'button', className: 'dsh-ds-btn primary',
              onClick: copy,
            }, copied ? t('updateCopied') : t('updateNow')),
            h('span', { className: 'dsh-ds-spacer' }),
            h('button', { type: 'button', className: 'dsh-ds-btn', onClick: close }, t('updateLater')),
          ),
        ),
      )
    }

    function DesignerBody(props) {
      const { sessionId, useTabInfo, t, locale, openFullscreen } = props
      const storeRef = useRef(null)
      if (!storeRef.current) storeRef.current = new EditorStore(sessionId)
      const store = storeRef.current
      store.locale = locale && String(locale).startsWith('zh') ? 'zh' : 'en'
      const state = useSyncExternalStore(store.subscribe, store.getState)
      const tabInfo = useTabInfo()
      const tab = tabInfo.tab
      const rootRef = useRef(null)
      const importRef = useRef(null)
      const triggerImport = () => { if (importRef.current) importRef.current.click() }

      useEffect(() => {
        store.load()
        return () => store.dispose()
      }, [store])

      useEffect(() => { store.setVisible(tab.visible) }, [store, tab.visible])

      useEffect(() => {
        const element = rootRef.current
        if (!element) return
        const observer = new ResizeObserver(() => {
          const rect = element.getBoundingClientRect()
          store.setViewportSize(rect.width, rect.height)
        })
        observer.observe(element)
        const rect = element.getBoundingClientRect()
        store.setViewportSize(rect.width, rect.height)
        return () => observer.disconnect()
      }, [store])

      useEffect(() => {
        const onKeyDown = (event) => {
          if (isEditable(event.target)) return
          const mod = event.metaKey || event.ctrlKey
          if (mod && event.key.toLowerCase() === 'z') {
            event.preventDefault()
            if (event.shiftKey) store.redo()
            else store.undo()
            return
          }
          if (mod && event.key.toLowerCase() === 'y') {
            event.preventDefault()
            store.redo()
            return
          }
          if (mod && event.key.toLowerCase() === 'd') {
            event.preventDefault()
            store.duplicateSelection()
            return
          }
          if (mod && event.key.toLowerCase() === 'g') {
            event.preventDefault()
            if (event.shiftKey) store.ungroupSelection()
            else store.groupSelection()
            return
          }
          if (mod && event.key.toLowerCase() === 'l') {
            event.preventDefault()
            store.toggleLockSelection()
            return
          }
          if (event.key === 'Delete' || event.key === 'Backspace') {
            event.preventDefault()
            store.deleteSelection()
            return
          }
          if (event.key === 'Escape') {
            if (state.settingsOpen) store.patch({ settingsOpen: false })
            else if (state.briefOpen) store.patch({ briefOpen: false })
            else {
              store.escapeSelection()
              store.patch({ editingId: null, exportOpen: false })
            }
            return
          }
          if (event.key === ' ') {
            event.preventDefault()
            if (!state.spaceHeld) store.patch({ spaceHeld: true })
            return
          }
          if (event.key.startsWith('Arrow')) {
            if (!state.selection.length) return
            event.preventDefault()
            const step = event.shiftKey ? 10 : 1
            store.nudge(event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0,
              event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0)
            return
          }
        if (!mod && event.key.toLowerCase() === 'c') {
          store.toggleCommentPick()
          return
        }
        const tools = { v: 'select', f: 'frame', r: 'rect', o: 'ellipse', t: 'text', i: 'image', h: 'hand' }
          if (!mod && tools[event.key.toLowerCase()]) store.setTool(tools[event.key.toLowerCase()])
        }
        const onKeyUp = (event) => {
          if (event.key === ' ') store.patch({ spaceHeld: false })
        }
        window.addEventListener('keydown', onKeyDown)
        window.addEventListener('keyup', onKeyUp)
        return () => {
          window.removeEventListener('keydown', onKeyDown)
          window.removeEventListener('keyup', onKeyUp)
        }
      }, [store, state.selection.length, state.spaceHeld, state.briefOpen])

      const onPaste = (event) => {
        const file = event.clipboardData && event.clipboardData.files && event.clipboardData.files[0]
        if (!file || !file.type.startsWith('image/')) return
        event.preventDefault()
        const point = {
          x: (state.canvas.w / 2 - state.pan.x) / state.zoom,
          y: (state.canvas.h / 2 - state.pan.y) / state.zoom,
        }
        readImageFile(store, file, point)
      }

      let content
      if (state.status === 'loading') {
        content = h('div', { className: 'dsh-ds-center' }, h('span', { className: 'dsh-ds-spin' }), h('span', null, t('loading')))
      } else if (state.status === 'error') {
        content = h('div', { className: 'dsh-ds-center' },
          h(Icon, { name: 'alert', size: 22 }),
          h('div', null, t('error')),
          h('div', { style: { fontSize: 11 } }, state.error || ''),
          h('button', { type: 'button', className: 'dsh-ds-btn primary', onClick: () => store.load() }, t('retry')),
        )
      } else if (!state.doc) {
        content = h('div', { className: 'dsh-ds-center' }, t('noDoc'))
      } else {
        content = h(React.Fragment, null,
          h(Banner, { store, state, t }),
          h('div', { className: 'dsh-ds-main' },
            state.panelOpen && state.panelTab === 'layers' ? h(LayersPanel, { store, state, t }) : null,
            h('div', { className: 'dsh-ds-stage' },
              h(Canvas, { store, state, t }),
              state.doc && state.askOpen ? h(AskBar, { store, state, t }) : null,
              state.doc ? h(ToolDock, { store, state, t }) : null,
            ),
            state.panelOpen && state.panelTab === 'properties' ? h(Inspector, { store, state, t }) : null,
          ),
        )
      }

      return h('div', { className: 'dsh-ds-root', ref: rootRef, onPaste },
        h('style', null, CSS),
        h(Toolbar, { store, state, t, openFullscreen, onImport: triggerImport }),
        h('input', {
          ref: importRef, type: 'file', accept: '.syskukudesign,.dshdesign,.json,application/json',
          style: { display: 'none' },
          onChange: async (event) => {
            const file = event.target.files && event.target.files[0]
            event.target.value = ''
            await store.importDesignFile(file)
          },
        }),
        state.exportOpen ? h('div', { className: 'dsh-ds-exports' },
          h('button', { type: 'button', onClick: () => store.patch({ briefOpen: true, exportOpen: false }) }, t('brief')),
          h('button', { type: 'button', onClick: () => store.patch({ exportOpen: false, designExportOpen: true }) }, t('exportDesign')),
          h('button', { type: 'button', onClick: () => { triggerImport(); store.patch({ exportOpen: false }) } }, t('importDesign')),
          h('button', { type: 'button', onClick: () => { store.exportHtml(); store.patch({ exportOpen: false }) } }, t('exportHtml')),
          h('button', { type: 'button', onClick: () => { store.exportZip(); store.patch({ exportOpen: false }) } }, t('exportZip')),
          h('button', { type: 'button', onClick: () => { store.exportJson(); store.patch({ exportOpen: false }) } }, t('exportJson')),
          h('button', { type: 'button', onClick: () => { store.exportSvg(); store.patch({ exportOpen: false }) } }, t('exportSvg')),
          h('button', { type: 'button', onClick: () => { store.exportPng(); store.patch({ exportOpen: false }) } }, t('exportPng')),
          h('button', { type: 'button', onClick: () => { store.exportPdf(); store.patch({ exportOpen: false }) } }, t('exportPdf')),
          h('button', { type: 'button', onClick: () => { store.copyJson(); store.patch({ exportOpen: false }) } }, t('copyJson')),
        ) : null,
        content,
        state.toast ? h('div', { className: `dsh-ds-toast ${state.toast.kind || ''}` }, state.toast.message) : null,
        state.briefOpen && state.doc ? h(BriefPanel, { store, state, t, onClose: () => store.patch({ briefOpen: false }) }) : null,
        state.settingsOpen ? h(SettingsPanel, { store, state, t, onClose: () => store.patch({ settingsOpen: false }) }) : null,
        state.designExportOpen && state.doc ? h(DesignExportDialog, { store, state, t, onClose: () => store.patch({ designExportOpen: false }) }) : null,
        state.updateInfo ? h(UpdateDialog, { store, state, t }) : null,
      )
    }

    function DesignExportDialog({ store, state, t, onClose }) {
      const doc = state.doc || { nodes: [] }
      const families = [...usedFontFamilies(doc).values()].map((entry) => entry.family)
      const fontCount = families.length
      const finish = (includeFonts) => {
        onClose()
        store.exportDesign({ includeFonts })
      }
      return h('div', {
        className: 'dsh-ds-modal-backdrop',
        onPointerDown: (event) => { if (event.target === event.currentTarget) onClose() },
        onKeyDown: (event) => { if (event.key === 'Escape') { event.stopPropagation(); onClose() } },
      },
        h('div', { className: 'dsh-ds-modal', role: 'dialog', 'aria-modal': true, style: { width: 'min(420px, 100%)' }, onPointerDown: (event) => event.stopPropagation() },
          h('div', { className: 'dsh-ds-modal-head' },
            h('span', { style: { color: 'var(--ds-accent)' } }, h(Icon, { name: 'download', size: 15 })),
            h('span', null, t('designExportTitle')),
            h('span', { className: 'dsh-ds-spacer' }),
            h(IconButton, { icon: 'close', label: t('close'), onClick: onClose }),
          ),
          h('div', { className: 'dsh-ds-modal-body' },
            h('div', { className: 'dsh-ds-muted', style: { fontSize: 11, lineHeight: 1.55 } }, t('designExportDesc')),
            h('div', { style: { fontSize: 11, color: 'var(--ds-text)', lineHeight: 1.5 } },
              fontCount ? t('designExportFontsFound', { list: families.join('、') }) : t('designExportNoFonts')),
          ),
          h('div', { className: 'dsh-ds-modal-foot' },
            h('button', { type: 'button', className: 'dsh-ds-btn', onClick: () => finish(false) }, t('designExportWithoutFonts')),
            h('span', { className: 'dsh-ds-spacer' }),
            h('button', { type: 'button', className: 'dsh-ds-btn', onClick: onClose }, t('cancel')),
            h('button', {
              type: 'button', className: 'dsh-ds-btn primary', disabled: fontCount === 0,
              title: fontCount ? t('designExportWithFonts') : t('designExportNoFonts'),
              onClick: () => finish(true),
            }, t('designExportWithFonts')),
          ),
        ),
      )
    }

    function HeaderButton({ openDesigner, t }) {
      const [hover, setHover] = useState(false)
      return h('button', {
        type: 'button', className: 'dsh-ds-header', title: t('open'), 'aria-label': t('open'),
        onClick: openDesigner,
        onMouseEnter: () => setHover(true),
        onMouseLeave: () => setHover(false),
        style: {
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: 26, height: 26, padding: 0, border: '1px solid transparent', borderRadius: 6,
          background: hover ? 'var(--dsw-alias-bg-layer-2)' : 'transparent',
          color: 'var(--dsw-alias-label-secondary)', cursor: 'pointer',
        },
      }, h(DesignerMark, { size: 16 }))
    }

    function readImageFile(store, file, point) {
      if (file.size > 2 * 1024 * 1024) {
        store.toast(store.t('imageTooLarge'), 'error')
        return
      }
      const reader = new FileReader()
      reader.onload = () => {
        const src = String(reader.result)
        const image = new Image()
        image.onload = () => store.addImage(src, image.naturalWidth || 240, image.naturalHeight || 160, point)
        image.onerror = () => store.addImage(src, 240, 160, point)
        image.src = src
      }
      reader.readAsDataURL(file)
    }

    return {
      inject: ['slots', 'locale', 'sidebarRight', 'sidebarRightTabs'],
      /** Test seam: lets Node tests exercise the editor store without React. */
      __test: { EditorStore },
      apply(ctx) {
        const NS = 'designer'
        const id = '@local/dsh-design-studio'
        ctx.effect(() => ctx.locale.register(NS, {
          zh: ZH, en: EN, ja: EN, es: EN, fr: EN, de: EN, ru: EN, pt: EN,
        }), 'dsh-design-studio: copy')
        const t = ctx.locale.bind(NS)
        ctx.effect(() => ctx.sidebarRightTabs.register({
          id,
          kind: 'designer',
          keepMounted: true,
          title: () => t('title'),
          guide: [{
            id: 'open',
            order: 30,
            title: () => t('guide'),
            description: () => t('guideDesc'),
            icon: DesignerMark,
          }],
        }), 'dsh-design-studio: tab type')
        ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key: id,
          locale: NS,
          inject: (sessionId) => ({
            sessionId,
            locale: ctx.locale.getLocale().active,
            openFullscreen: () => ctx.sidebarRight.enterFullscreen(),
          }),
        }, DesignerBody)), 'dsh-design-studio: tab body')
        ctx.effect(() => ctx.slots.inject('conversation.session.header.actions', () => ctx.slots.register({
          name: 'conversation.session.header.actions',
          id: 'designer-open',
          order: 8,
          locale: NS,
          inject: (sessionId) => ({
            openDesigner: () => ctx.sidebarRight.openTabIn(sessionId, 'designer'),
          }),
        }, HeaderButton)), 'dsh-design-studio: header entry')
      },
    }
  },
})
