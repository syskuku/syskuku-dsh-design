/**
 * Host half of the UI designer bundle.
 *
 * It owns durable design documents, the small HTTP surface the sidebar editor
 * talks to, the model-facing `designer` tool, and the "ask the agent" handoff.
 */
import {
  ConflictError,
  DesignerError,
  DocStore,
  addNode,
  createEmptyDoc,
  createPresetDoc,
  duplicateNode,
  findNode,
  normalizeDoc,
  removeNode,
  reorderNode,
  summarizeDoc,
  updateNode,
} from './store.js'
import { randomUUID } from 'node:crypto'
import { createRequire } from 'node:module'
import { generateFlutterProject } from './flutter-export.js'
import { createPreviewHub } from './preview-server.js'

export const name = 'dsh-design-studio'
export const inject = ['webServer', 'tools', 'agents', 'workingDirectory']

const ROUTE = '/dsh-designer'
const PLUGIN_NAME = 'dsh-design-studio'
const MAX_BODY_BYTES = 24 * 1024 * 1024
/** Canonical GitHub repository and the one install command every update points at. */
export const GITHUB_REPOSITORY = 'syskuku/syskuku-dsh-design'
export const INSTALL_COMMAND = `pnpm add github:${GITHUB_REPOSITORY}`
const require = createRequire(import.meta.url)
const PLUGIN_VERSION = require('./package.json').version

/** Compare two dotted versions, treating a prerelease as older than its release. */
export function compareVersions(left, right) {
  const parse = (value) => {
    const clean = String(value || '').trim().replace(/^v/i, '')
    const [core, pre] = clean.split('-', 2)
    return { parts: core.split('.').map((part) => Number.parseInt(part, 10) || 0), pre: pre || '' }
  }
  const a = parse(left)
  const b = parse(right)
  for (let index = 0; index < Math.max(a.parts.length, b.parts.length); index += 1) {
    const difference = (a.parts[index] || 0) - (b.parts[index] || 0)
    if (difference !== 0) return difference > 0 ? 1 : -1
  }
  if (a.pre && !b.pre) return -1
  if (!a.pre && b.pre) return 1
  if (a.pre === b.pre) return 0
  return a.pre > b.pre ? 1 : -1
}

function sendJson(res, status, value) {
  if (res.writableEnded || res.headersSent) return
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(value))
}

function writeEvent(res, value) {
  if (res.writableEnded) return
  res.write(`data: ${JSON.stringify(value)}\n\n`)
}

function fail(res, error) {
  const code = error && typeof error === 'object' && typeof error.code === 'string' ? error.code : 'internal'
  const status = code === 'conflict' ? 409
    : code === 'not-found' ? 404
      : code === 'too-large' ? 413
        : code === 'unsupported' ? 405
          : 400
  const payload = {
    ok: false,
    code,
    message: error instanceof Error ? error.message : String(error),
  }
  if (error instanceof ConflictError || (error && error.details && error.details.doc)) {
    payload.doc = error.details ? error.details.doc : error.doc
    payload.version = payload.doc && payload.doc.version
  }
  sendJson(res, status, payload)
}

async function readJsonBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY_BYTES) {
      throw new DesignerError('too-large', `request body exceeds ${MAX_BODY_BYTES} bytes`)
    }
    chunks.push(chunk)
  }
  const raw = Buffer.concat(chunks).toString('utf8')
  if (!raw.trim()) return {}
  try {
    return JSON.parse(raw)
  } catch {
    throw new DesignerError('invalid-json', 'request body is not valid JSON')
  }
}

function sessionOf(ctx, sessionId) {
  if (typeof sessionId !== 'string' || sessionId.length === 0) {
    throw new DesignerError('invalid-session', 'sessionId is required')
  }
  const agent = ctx.agents.get(sessionId)
  if (agent === undefined) {
    throw new DesignerError('not-found', 'the session is not live; open the conversation and try again')
  }
  const cwd = ctx.workingDirectory.get(agent.session)
  return { agent, session: agent.session, cwd }
}

function previewSnapshotOf(body) {
  const snapshot = body && body.snapshot
  if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot) || !Array.isArray(snapshot.pages)) {
    throw new DesignerError('invalid-preview', 'snapshot must include a pages array')
  }
  if (typeof snapshot.title !== 'string' || snapshot.title.length > 500) {
    throw new DesignerError('invalid-preview', 'snapshot title is invalid')
  }
  return snapshot
}

function previewKeyOf(base, body) {
  const id = body && typeof body.previewId === 'string' ? body.previewId.trim() : ''
  if (!id) return base
  if (id.length > 160 || !/^[A-Za-z0-9_.:-]+$/.test(id)) {
    throw new DesignerError('invalid-preview', 'previewId is invalid')
  }
  return `${base}::${id}`
}

function nodeLine(node) {
  return `${node.name || node.id}（${node.type}，${Math.round(node.w)}×${Math.round(node.h)}）`
}

function parseJsonObject(value, label) {
  if (value === undefined || value === null || value === '') return undefined
  if (typeof value === 'object' && !Array.isArray(value)) return value
  if (typeof value !== 'string') throw new DesignerError('invalid-json', `${label} must be a JSON string`)
  let parsed
  try {
    parsed = JSON.parse(value)
  } catch {
    throw new DesignerError('invalid-json', `${label} must be valid JSON`)
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new DesignerError('invalid-json', `${label} must decode to a JSON object`)
  }
  return parsed
}

function selectionText(doc, ids) {
  const selected = []
  for (const id of ids) {
    const found = findNode(doc.nodes, id)
    if (found !== undefined) selected.push(found.node)
  }
  return selected
}

function askText(doc, cwd, selected, prompt, mode) {
  const summary = summarizeDoc(doc)
  const activePage = (doc.pages || []).find((page) => page.id === doc.activePageId)
  const frames = summary.frames.map((frame) => `${frame.name} ${frame.w}×${frame.h}${frame.mode === 'html' ? ' [动态 HTML]' : ''}`).join('、') || '无'
  const picked = selected.map((node) => `选中：${nodeLine(node)}\n${JSON.stringify(node, null, 2).slice(0, 8000)}`).join('\n\n')
  const brief = doc.brief && typeof doc.brief.text === 'string' ? doc.brief.text.trim().slice(0, 2000) : ''
  const designSystem = typeof doc.designSystem === 'string' ? doc.designSystem.trim() : ''
  const dynamicNote = summary.frames.some((frame) => frame.mode === 'html') || selected.some((node) => node.type === 'frame' && node.mode === 'html')
    ? ['动态 HTML 画板：整页内容是 HTML，可交互。请用 designer 工具 get 读取目标画板完整 html，再用 update 的 patchJson 更新 html；不要给动态画板添加普通子图层。']
    : []
  return [
    '【Syskuku Designer for DSH】我在右侧的「Syskuku Designer for DSH」里向你提问。',
    `工作区：${cwd}`,
    `页面：${activePage ? activePage.name : '页面 1'}`,
    `设计稿：${summary.title}（v${summary.version}），画板：${frames}，图层总数：${summary.counts.total}`,
    picked || '当前没有选中图层。',
    ...(brief ? ['设计要求（节选）：', brief, ''] : []),
    ...(designSystem ? ['请遵守 design.md 的要求。', ''] : []),
    ...dynamicNote,
    '',
    '我的问题/要求：',
    prompt,
    '',
    ...(mode === 'design-system'
      ? [
        '任务：根据上面的设计要求与当前画布，生成一份可直接执行的 design.md 设计系统文档（Markdown）。',
        '必须包含：设计原则、颜色 tokens（hex）、字体与字号层级、间距/圆角/阴影、组件规范、页面布局与响应式规则、可用与禁用示例、交付检查清单。',
        '生成完成后，调用 designer 工具 action="designSystem"，把完整 Markdown 通过 markdown 参数保存到设计器。',
        '',
      ]
      : mode === 'design-system-update'
        ? ['用户刚在设计器里更新了 design.md。请遵守 design.md 的要求；这条不需要改稿，简短确认即可。']
        : ['如果这是改稿要求，请直接调用 designer 工具修改这份设计稿，不要只给建议；如果只是提问，请正常回答，不要改稿。']),
  ].join('\n')
}

function toolText(value) {
  const summary = value.summary
  const lines = []
  if (summary) {
    lines.push(
      `设计稿：${summary.title}（v${value.version}）`,
      `页面：${(summary.pages || []).map((page) => `${page.name}（${page.nodes} 个图层）`).join('、') || '无'}`,
      `画板：${summary.frames.map((frame) => `${frame.name} ${frame.w}×${frame.h}${frame.mode === 'html' ? ' [动态 HTML]' : ''}`).join('、') || '无'}`,
      `图层：${summary.counts.total}（画板 ${summary.counts.frame}，矩形 ${summary.counts.rect}，椭圆 ${summary.counts.ellipse}，文本 ${summary.counts.text}，图片 ${summary.counts.image}）`,
    )
  }
  if (value.node) lines.push('', JSON.stringify(value.node, null, 2))
  if (value.doc) lines.push('', JSON.stringify(value.doc, null, 2))
  if (value.flutter) {
    const project = value.flutter
    lines.push(
      '',
      `Flutter 工程（${project.artboards.length} 个画板，${project.files.length} 个文本文件，${project.assets.length} 个图片资源）`,
      `画板：${project.artboards.map((artboard) => `${artboard.name} → ${artboard.className}（${artboard.path || artboard.file}）`).join('、')}`,
    )
    for (const file of project.files) {
      lines.push('', `--- ${file.path} ---`, file.content)
    }
    if (project.assets.length) {
      lines.push('', '--- 图片资源（写入文件时按 base64 解码） ---')
      for (const asset of project.assets) {
        lines.push(`- ${asset.path} · ${asset.mime} · base64: ${asset.base64}`)
      }
    }
    if (project.usedFonts?.length) {
      lines.push('', `设计里用到的字体：${project.usedFonts.join('、')}。字体文件没有随代码提供；要在 Flutter 工程中使用，请在 pubspec.yaml 的 flutter.fonts 里注册，或把 Text 样式的 fontFamily 换成可用字体。`)
    }
    if (project.usesSvg) lines.push('', '包含 SVG 图片：pubspec.yaml 已加入 flutter_svg 依赖，并在对应的 artboard 文件中 import。')
  }
  if (!lines.length) return value.message || 'ok'
  return lines.join('\n')
}

function toolResult(store, cwd, action, args, exec) {
  return (async () => {
    const doc = await store.load(cwd)
    if (action === 'summary') {
      return { ok: true, version: doc.version, summary: summarizeDoc(doc) }
    }
    if (action === 'get') {
      const id = typeof args.id === 'string' ? args.id : ''
      if (id) {
        const found = findNode(doc.nodes, id)
        if (found === undefined) throw new DesignerError('not-found', `no node "${id}"`)
        return { ok: true, version: doc.version, summary: summarizeDoc(doc), node: found.node }
      }
      return { ok: true, version: doc.version, summary: summarizeDoc(doc), doc }
    }
    if (action === 'set' || action === 'preset' || action === 'clear') {
      const result = await store.mutate(cwd, (draft) => {
        if (action === 'preset') {
          const presetDoc = createPresetDoc(typeof args.preset === 'string' ? args.preset : 'desktop', undefined, args.mode === 'html' ? 'html' : 'general')
          const frame = presetDoc.nodes[0]
          const maxRight = draft.nodes.reduce((max, node) => Math.max(max, node.x + node.w), 0)
          frame.x = draft.nodes.length ? Math.round(maxRight + 80) : 0
          frame.y = 0
          const base = frame.name.replace(/\s+\d+$/, '')
          const count = draft.nodes.filter((node) => node.type === 'frame' && node.name.startsWith(base)).length + 1
          frame.name = typeof args.title === 'string' && args.title.trim() ? args.title.trim().slice(0, 120) : `${base} ${count}`
          draft.nodes.push(frame)
          return { summary: summarizeDoc(draft), node: frame }
        }
        if (action === 'clear') {
          draft.nodes = []
          const page = (draft.pages || []).find((item) => item.id === draft.activePageId)
          if (page) page.nodes = []
          return { summary: summarizeDoc(draft) }
        }
        if (args.doc === null || typeof args.doc !== 'object') {
          throw new DesignerError('invalid-doc', 'set requires a doc object')
        }
        const next = normalizeDoc({ ...args.doc, version: draft.version })
        for (const key of Object.keys(draft)) delete draft[key]
        Object.assign(draft, next)
        return { summary: summarizeDoc(draft) }
      })
      return { ok: true, version: result.version, summary: result.result.summary, node: result.result.node }
    }
    if (action === 'add') {
      const result = await store.mutate(cwd, (draft) => {
        if (args.node === null || typeof args.node !== 'object' || Array.isArray(args.node)) {
          throw new DesignerError('invalid-node', 'add requires a node object')
        }
        const created = addNode(draft, args.node, typeof args.parentId === 'string' ? args.parentId : undefined, Number.isFinite(args.index) ? args.index : undefined)
        return { summary: summarizeDoc(draft), node: created }
      })
      return { ok: true, version: result.version, summary: result.result.summary, node: result.result.node }
    }
    if (action === 'update') {
      const id = typeof args.id === 'string' ? args.id : ''
      if (!id) throw new DesignerError('invalid-id', 'update requires id')
      const result = await store.mutate(cwd, (draft) => {
        const updated = updateNode(draft, id, args.patch)
        return { summary: summarizeDoc(draft), node: updated }
      })
      return { ok: true, version: result.version, summary: result.result.summary, node: result.result.node }
    }
    if (action === 'remove') {
      const id = typeof args.id === 'string' ? args.id : ''
      if (!id) throw new DesignerError('invalid-id', 'remove requires id')
      const result = await store.mutate(cwd, (draft) => {
        const removed = removeNode(draft, id)
        return { summary: summarizeDoc(draft), removed: { id: removed.id, name: removed.name, type: removed.type } }
      })
      return { ok: true, version: result.version, summary: result.result.summary, removed: result.result.removed }
    }
    if (action === 'duplicate') {
      const id = typeof args.id === 'string' ? args.id : ''
      if (!id) throw new DesignerError('invalid-id', 'duplicate requires id')
      const result = await store.mutate(cwd, (draft) => {
        const copy = duplicateNode(draft, id)
        return { summary: summarizeDoc(draft), node: copy }
      })
      return { ok: true, version: result.version, summary: result.result.summary, node: result.result.node }
    }
    if (action === 'reorder') {
      const id = typeof args.id === 'string' ? args.id : ''
      if (!id) throw new DesignerError('invalid-id', 'reorder requires id')
      const result = await store.mutate(cwd, (draft) => {
        const moved = reorderNode(draft, id, args.index)
        return { summary: summarizeDoc(draft), node: moved }
      })
      return { ok: true, version: result.version, summary: result.result.summary, node: result.result.node }
    }
    if (action === 'designSystem') {
      const markdown = typeof args.markdown === 'string' ? args.markdown.trim() : ''
      if (!markdown) throw new DesignerError('invalid-markdown', 'designSystem requires non-empty markdown')
      const result = await store.mutate(cwd, (draft) => {
        draft.designSystem = markdown.slice(0, 200000)
        return summarizeDoc(draft)
      })
      return { ok: true, version: result.version, summary: result.result }
    }
    if (action === 'flutter') {
      const artboardId = typeof args.id === 'string' ? args.id.trim() : ''
      try {
        const flutter = generateFlutterProject(doc, { artboardId })
        return { ok: true, version: doc.version, flutter }
      } catch (error) {
        if (error && error.code === 'not-found') throw new DesignerError('not-found', error.message)
        throw new DesignerError('invalid-export', error && error.message ? error.message : String(error))
      }
    }
    throw new DesignerError('unsupported', `unknown designer action "${action}"`)
  })()
}

export function apply(ctx, config = {}) {
  const dataDir = typeof config.dataDir === 'string' && config.dataDir.trim() ? config.dataDir.trim() : undefined
  const maxDocBytes = Number.isFinite(config.maxDocBytes) && config.maxDocBytes > 0 ? config.maxDocBytes : undefined
  const repository = typeof config.repository === 'string' && /^[^/]+\/[^/]+$/.test(config.repository.trim())
    ? config.repository.trim()
    : GITHUB_REPOSITORY
  const store = new DocStore({ root: dataDir, maxBytes: maxDocBytes })
  const streams = new Set()
  const broadcast = (cwd, doc, origin) => {
    const key = store.keyFor(cwd)
    for (const entry of streams) {
      if (entry.key === key && entry.clientId !== origin) writeEvent(entry.res, { type: 'doc', doc })
    }
  }
  const syncStore = {
    load: (cwd) => store.load(cwd),
    save: async (cwd, doc, baseVersion, force, origin) => {
      const result = await store.save(cwd, doc, baseVersion, force)
      broadcast(cwd, result.doc, origin)
      return result
    },
    mutate: async (cwd, operation) => {
      const result = await store.mutate(cwd, operation)
      broadcast(cwd, result.doc, 'agent')
      return result
    },
  }

  const locate = (sessionId) => sessionOf(ctx, sessionId)
  const previewHub = createPreviewHub()
  ctx.effect(() => () => previewHub.close(), 'dsh-design-studio: local preview service')

  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: ROUTE,
    handler: async (req, res) => {
      try {
        const url = new URL(req.url || '/', 'http://dsh.local')
        if (url.pathname === `${ROUTE}/ping`) {
          sendJson(res, 200, { ok: true, plugin: PLUGIN_NAME, time: new Date().toISOString() })
          return
        }
        if (url.pathname === `${ROUTE}/update`) {
          try {
            const response = await fetch(`https://api.github.com/repos/${repository}/releases/latest`, {
              headers: { accept: 'application/vnd.github+json', 'user-agent': 'dsh-design-studio' },
              signal: AbortSignal.timeout(8000),
            })
            if (!response.ok) throw new Error(`GitHub API ${response.status}`)
            const release = await response.json()
            const latest = String(release.tag_name || '').replace(/^v/i, '') || PLUGIN_VERSION
            sendJson(res, 200, {
              ok: true,
              current: PLUGIN_VERSION,
              latest,
              hasUpdate: compareVersions(latest, PLUGIN_VERSION) > 0,
              url: typeof release.html_url === 'string' ? release.html_url : '',
              notes: typeof release.body === 'string' ? release.body.slice(0, 2000) : '',
              installCommand: INSTALL_COMMAND,
              restartRequired: true,
            })
          } catch (error) {
            sendJson(res, 200, {
              ok: false,
              current: PLUGIN_VERSION,
              error: error instanceof Error ? error.message : String(error),
              installCommand: INSTALL_COMMAND,
            })
          }
          return
        }
        if (url.pathname === `${ROUTE}/events`) {
          if (req.method !== 'GET') throw new DesignerError('unsupported', 'use GET for the event stream')
          const sessionId = url.searchParams.get('sessionId') || ''
          const clientId = url.searchParams.get('clientId') || ''
          const { cwd } = locate(sessionId)
          res.writeHead(200, {
            'content-type': 'text/event-stream; charset=utf-8',
            'cache-control': 'no-cache, no-transform',
            connection: 'keep-alive',
            'x-accel-buffering': 'no',
          })
          res.write(': connected\n\n')
          const entry = { key: store.keyFor(cwd), res, clientId }
          streams.add(entry)
          const initial = await store.load(cwd)
          writeEvent(res, { type: 'snapshot', doc: initial })
          const timer = setInterval(() => {
            if (!res.writableEnded) res.write(': ping\n\n')
          }, 20000)
          const cleanup = () => {
            clearInterval(timer)
            streams.delete(entry)
            if (!res.writableEnded) {
              try { res.end() } catch { /* already closed */ }
            }
          }
          req.on('close', cleanup)
          res.on('close', cleanup)
          return
        }
        if (url.pathname === `${ROUTE}/doc`) {
          if (req.method === 'GET') {
            const sessionId = url.searchParams.get('sessionId') || ''
            const { cwd } = locate(sessionId)
            const doc = await store.load(cwd)
            const since = Number(url.searchParams.get('since') || '0')
            if (Number.isFinite(since) && since > 0 && since === doc.version) {
              sendJson(res, 200, { ok: true, unchanged: true, version: doc.version })
              return
            }
            sendJson(res, 200, { ok: true, doc, version: doc.version, cwd })
            return
          }
          if (req.method === 'PUT') {
            const body = await readJsonBody(req)
            if (body.doc === null || typeof body.doc !== 'object' || Array.isArray(body.doc)) {
              throw new DesignerError('invalid-doc', 'PUT requires a doc object')
            }
            const { cwd } = locate(body.sessionId)
            const saved = await syncStore.save(cwd, body.doc, body.baseVersion, body.force === true, typeof body.clientId === 'string' ? body.clientId : '')
            sendJson(res, 200, { ok: true, doc: saved.doc, version: saved.version })
            return
          }
          throw new DesignerError('unsupported', 'use GET or PUT for the design document')
        }
        if (url.pathname === `${ROUTE}/ask`) {
          if (req.method !== 'POST') {
            throw new DesignerError('unsupported', 'use POST to ask the agent')
          }
          const body = await readJsonBody(req)
          const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : ''
          if (!prompt) throw new DesignerError('invalid-prompt', '提问内容不能为空')
          if (prompt.length > 8000) throw new DesignerError('invalid-prompt', '提问内容过长（最多 8000 字）')
          const { agent, cwd } = locate(body.sessionId)
          const doc = await store.load(cwd)
          const mode = typeof body.mode === 'string' ? body.mode : undefined
          const briefOverride = mode === 'design-system' && typeof body.brief === 'string'
            ? { ...(doc.brief || {}), text: body.brief }
            : doc.brief
          const docForAsk = briefOverride !== doc.brief ? { ...doc, brief: briefOverride } : doc
          const ids = Array.isArray(body.selectionIds) ? body.selectionIds.filter((id) => typeof id === 'string').slice(0, 50) : []
          const selected = selectionText(doc, ids)
          const comments = Array.isArray(body.comments)
            ? body.comments
              .filter((comment) => comment && typeof comment === 'object' && typeof comment.text === 'string' && comment.text.trim())
              .slice(0, 100)
            : []
          const commentText = comments.length
            ? [
              `【设计评论】共 ${comments.length} 条，请逐条处理，能直接改稿就调用 designer 工具改。`,
              ...comments.map((comment, index) => {
                const targets = Array.isArray(comment.targets)
                  ? comment.targets.filter((target) => target && typeof target === 'object' && (target.nodeId || target.nodeName))
                  : []
                const multi = targets.length > 1
                const target = multi
                  ? `组件 ${targets.map((item) => `${item.nodeName || '未命名'}（${item.nodeId || '无ID'}）`).join('、')}（共 ${targets.length} 个元素，同一问题）`
                  : comment.nodeName ? `组件 ${comment.nodeName}（${comment.nodeId}）` : '未绑定组件（仅坐标）'
                const parent = multi ? '' : comment.parentName ? ` · 父级组件 ${comment.parentName}（${comment.parentId}）` : ''
                const htmlSelector = typeof comment.htmlSelector === 'string' && comment.htmlSelector.trim()
                  ? ` · HTML 元素选择器 ${comment.htmlSelector.trim().slice(0, 2000)}`
                  : ''
                return `${index + 1}. 位置 (${Math.round(Number(comment.x) || 0)}, ${Math.round(Number(comment.y) || 0)}) · ${target}${parent}${htmlSelector}\n   ${String(comment.text).slice(0, 2000)}`
              }),
            ].join('\n')
            : ''
          const parts = [askText(docForAsk, cwd, selected, prompt, mode)]
          if (commentText) parts.push(commentText)
          agent.followup({
            id: randomUUID(),
            role: 'user',
            content: [{
              type: 'text',
              text: parts.join('\n\n'),
            }],
            source: { kind: 'user' },
          })
          sendJson(res, 200, { ok: true, queued: true, version: doc.version })
          return
        }
        if (url.pathname === `${ROUTE}/flutter`) {
          if (req.method !== 'POST') {
            throw new DesignerError('unsupported', 'use POST to generate the Flutter project')
          }
          const body = await readJsonBody(req)
          const { cwd } = locate(body.sessionId)
          const doc = await store.load(cwd)
          try {
            const project = generateFlutterProject(doc, {
              artboardId: typeof body.artboardId === 'string' ? body.artboardId : '',
            })
            sendJson(res, 200, { ok: true, version: doc.version, project })
          } catch (error) {
            throw new DesignerError('invalid-export', error && error.message ? error.message : String(error))
          }
          return
        }
        if (url.pathname === `${ROUTE}/preview/start`) {
          if (req.method !== 'POST') throw new DesignerError('unsupported', 'use POST to start a preview')
          const body = await readJsonBody(req)
          const { cwd } = locate(body.sessionId)
          const started = await previewHub.start(previewKeyOf(store.keyFor(cwd), body), previewSnapshotOf(body))
          sendJson(res, 200, { ok: true, url: started.url })
          return
        }
        if (url.pathname === `${ROUTE}/preview/publish`) {
          if (req.method !== 'POST') throw new DesignerError('unsupported', 'use POST to publish a preview snapshot')
          const body = await readJsonBody(req)
          const { cwd } = locate(body.sessionId)
          const published = previewHub.publish(previewKeyOf(store.keyFor(cwd), body), previewSnapshotOf(body))
          if (!published) throw new DesignerError('preview-not-started', 'start the preview before publishing')
          sendJson(res, 200, { ok: true })
          return
        }
        throw new DesignerError('not-found', `no route for ${url.pathname}`)
      } catch (error) {
        fail(res, error)
      }
    },
  }), 'dsh-design-studio: routes')

  ctx.effect(() => ctx.tools.register({
    name: 'designer',
    description:
      'Read or edit the UI design open in DSH\'s right-sidebar Syskuku Designer for DSH. Use it when the user asks to change the design, add/remove elements, or asks about what is on the canvas. Always inspect with summary or get before a large edit. Coordinates are in the frame\'s local space; top-level shapes use the canvas space. Node fields: every node has x,y,w,h,rotation,opacity,visible,locked,name; frame has fill,radius,clip,shadow,autoHeight,minHeight,children; a dynamic HTML frame has mode:"html" and html:"<!doctype html>..." instead of child layers. To create one use add/preset with mode:"html", or set mode:"html" and html on a frame; to edit one call get with its id, then update with patchJson such as {"html":"<!doctype html>..."} or {"mode":"html","html":"..."}. HTML frames are rendered as a page in the sidebar and can be previewed in a browser; do not add child shapes to them. rect has fill,radius,stroke,strokeWidth,shadow; ellipse has fill,stroke,strokeWidth; text has text,fontFamily,fontSize,fontWeight,lineHeight,color,align,valign; image has src,fit,radius. Always copy existing radius/fill/font values when updating other fields, and set radius explicitly (e.g. patchJson {"radius":12}) to change corners. designSystem stores design.md; follow the document\'s design.md design tokens when editing. Updates are saved immediately and appear in the sidebar. To give the user ready-to-use Flutter/Dart code, call action="flutter" with no id to get every visible artboard as a Flutter project (lib/main.dart, lib/artboards/*.dart, widgets, pubspec.yaml, images); pass id of one frame from summary to get just that artboard and keep the answer short. The flutter action is read-only and returns complete file contents so you can save or adapt them. Object arguments are JSON-encoded strings.',
    // `ctx.tools.register` consumes a finished JSON Schema (it does not compile
    // the authoring DSL that `defineTool` accepts). Keep this exact shape; object
    // payloads travel as JSON strings so every provider sees a plain scalar schema.
    parameters: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: ['summary', 'get', 'add', 'update', 'remove', 'duplicate', 'reorder', 'set', 'preset', 'clear', 'designSystem', 'flutter'],
          description: 'summary/get read; add/update/remove/duplicate/reorder change one node; set replaces the whole document; preset adds a device frame to the canvas (mode:"html" makes a dynamic HTML frame); clear empties it; designSystem saves the generated design.md; flutter reads the current design as ready-to-use Flutter project code (optional id = one artboard frame).',
        },
        id: { type: 'string', description: 'Target node id for get/update/remove/duplicate/reorder, or the artboard frame id for flutter. Omit id on flutter to get every visible artboard.' },
        parentId: { type: 'string', description: 'Frame id for add. Omit to add at the canvas root.' },
        index: { type: 'number', description: 'Insertion or reorder index.' },
        nodeJson: { type: 'string', description: 'JSON-encoded node object for add. type is frame|group|rect|ellipse|text|image|path; x/y/w/h plus type-specific fields such as radius, fill, stroke, text, fontFamily, fontSize, fontWeight, lineHeight, color, src, fit. A dynamic frame sets mode:"html" and html:"<!doctype html>...".' },
        patchJson: { type: 'string', description: 'JSON-encoded fields for update, e.g. {"fill":"#ff7429","x":40,"radius":12}. radius is the corner radius in px (rect 0-400, frame 0-400).' },
        docJson: { type: 'string', description: 'JSON-encoded complete document for set: {"title":"…","canvas":{…},"nodes":[…]}.' },
        preset: { type: 'string', enum: ['desktop', 'mobile', 'tablet', 'square'], description: 'Device preset for preset.' },
        mode: { type: 'string', enum: ['general', 'html'], description: 'Optional frame mode for preset: html creates a dynamic HTML frame; default general.' },
        title: { type: 'string', description: 'Document title for set/preset/clear.' },
        markdown: { type: 'string', description: 'Complete design.md Markdown for designSystem.' },
      },
      required: ['action'],
      additionalProperties: false,
    },
    output: {
      schema: { type: 'object', properties: {}, additionalProperties: true },
      render: (_args, value) => [{ type: 'text', text: toolText(value) }],
    },
    timeoutMs: 20000,
    async execute(args, exec) {
      if (exec.agent === undefined) {
        throw new DesignerError('no-agent', 'designer requires an agent session')
      }
      const cwd = ctx.workingDirectory.get(exec.agent.session)
      const node = parseJsonObject(args.nodeJson, 'nodeJson')
      const patch = parseJsonObject(args.patchJson, 'patchJson')
      const doc = parseJsonObject(args.docJson, 'docJson')
      return toolResult(syncStore, cwd, args.action, { ...args, node, patch, doc }, exec)
    },
  }), 'dsh-design-studio: designer tool')
}
