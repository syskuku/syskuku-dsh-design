/**
 * Designer document model and durable store.
 *
 * The store is deliberately dependency-free: the Host plugin can be installed as
 * a local bundle without a build step, and the same module is unit-testable with
 * plain Node.
 */
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

const require = createRequire(import.meta.url)
/** Version of the installed plugin, used as the document's writer version. */
export const APP_VERSION = require('./package.json').version
/** Oldest plugin release that can safely read documents written by this release. */
export const MIN_READER_VERSION = '0.2.5'
export const SCHEMA_VERSION = 4
export const NODE_TYPES = new Set(['frame', 'group', 'rect', 'ellipse', 'text', 'image', 'path'])
export const MAX_NODES = 5000

const DEFAULT_CANVAS = '#eef0f3'
const DYNAMIC_STARTER_HTML = [
  '<!doctype html>',
  '<html lang="zh-CN">',
  '<head>',
  '  <meta charset="utf-8">',
  '  <meta name="viewport" content="width=device-width, initial-scale=1">',
  '  <title>动态画板</title>',
  '  <style>',
  '    html, body { height: 100%; margin: 0; }',
  '    body { display: grid; place-items: center; background: #fff9f3; color: #3b2a20;',
  '      font: 14px/1.7 system-ui, -apple-system, "Segoe UI", sans-serif; }',
  '    main { max-width: 280px; padding: 24px; text-align: center; }',
  '    b { display: inline-block; margin-bottom: 10px; padding: 3px 10px; border-radius: 999px;',
  '      background: #ffe8d6; color: #c2410c; font: 700 11px/1.4 ui-monospace, monospace; }',
  '    h1 { margin: 0 0 6px; font-size: 22px; }',
  '    p { margin: 0; color: #80685b; }',
  '  </style>',
  '</head>',
  '<body>',
  '  <main><b>HTML</b><h1>动态模式</h1><p>选中这张画板，让 AI 为你生成 HTML 界面。</p></main>',
  '</body>',
  '</html>',
].join('\n')

/** A design document could not be read or accepted. */
export class DesignerError extends Error {
  constructor(code, message, details) {
    super(message)
    this.name = 'DesignerError'
    this.code = code
    this.details = details
  }
}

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

/** A write was based on a stale document. */
export class ConflictError extends DesignerError {
  constructor(doc) {
    super('conflict', 'the design was changed by someone else', { doc })
    this.name = 'ConflictError'
    this.doc = doc
  }
}

/** Create a stable, readable identifier. */
export function newId(prefix = 'n') {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`
}

/** Build an empty document. */
export function createEmptyDoc(title = '未命名设计') {
  return normalizeDoc({
    schema: SCHEMA_VERSION,
    version: 1,
    title,
    canvas: { background: DEFAULT_CANVAS },
    nodes: [],
  })
}

/** Build one document with a starter frame for a device preset. */
export function createPresetDoc(preset, title, mode = 'general') {
  const sizes = {
    desktop: [1440, 900, '桌面 1'],
    mobile: [390, 844, '手机 1'],
    tablet: [768, 1024, '平板 1'],
    square: [800, 800, '画板 1'],
  }
  const found = sizes[preset] ?? sizes.desktop
  const [w, h, name] = found
  const dynamic = mode === 'html' || mode === 'dynamic'
  return normalizeDoc({
    schema: SCHEMA_VERSION,
    version: 1,
    title: title || '未命名设计',
    canvas: { background: DEFAULT_CANVAS },
    nodes: [{
      id: newId('frame'),
      type: 'frame',
      name,
      x: 0,
      y: 0,
      w,
      h,
      fill: '#ffffff',
      radius: 16,
      clip: true,
      autoHeight: !dynamic && preset === 'mobile',
      minHeight: !dynamic && preset === 'mobile' ? h : 0,
      ...(dynamic ? { mode: 'html', html: DYNAMIC_STARTER_HTML } : {}),
      visible: true,
      locked: false,
      opacity: 1,
      children: [],
    }],
  })
}

/** Deep clone a plain JSON document. */
export function cloneDoc(doc) {
  return JSON.parse(JSON.stringify(doc))
}

function num(value, fallback, min = -100000, max = 100000) {
  const n = Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, n))
}

function text(value, fallback, max = 500) {
  if (typeof value !== 'string') return fallback
  return value.length > max ? value.slice(0, max) : value
}

function color(value, fallback) {
  if (typeof value !== 'string') return fallback
  const trimmed = value.trim()
  if (/^(transparent|none)$/i.test(trimmed)) return 'transparent'
  if (/^#([0-9a-f]{3,8})$/i.test(trimmed)) return trimmed
  if (/^rgba?\(/i.test(trimmed) && trimmed.length < 80) return trimmed
  return fallback
}

const FIT_MODES = new Set(['cover', 'contain', 'fill'])

function normalizeFillImage(raw) {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return null
  const src = typeof raw.src === 'string' ? raw.src.trim() : ''
  if (!src || src.length > 8_000_000) return null
  return { src, fit: FIT_MODES.has(raw.fit) ? raw.fit : 'cover' }
}

function normalizeShadow(node, raw, type) {
  node.shadow = raw.shadow === true
  node.shadowX = num(raw.shadowX, 0, -2000, 2000)
  node.shadowY = num(raw.shadowY, type === 'frame' ? 12 : 8, -2000, 2000)
  node.shadowBlur = num(raw.shadowBlur, type === 'frame' ? 30 : 22, 0, 1000)
  node.shadowSpread = num(raw.shadowSpread, 0, -100, 500)
  node.shadowColor = color(raw.shadowColor, '#0f172a')
  node.shadowOpacity = num(raw.shadowOpacity, 0.12, 0, 1)
}

function normalizePathPoints(raw) {
  const source = Array.isArray(raw) ? raw.slice(0, 240) : []
  const points = []
  for (const item of source) {
    if (item === null || typeof item !== 'object' || Array.isArray(item)) continue
    const point = { x: num(item.x, 0, 0, 1), y: num(item.y, 0, 0, 1), radius: num(item.radius, 0, 0, 400) }
    if (Number.isFinite(Number(item.inX)) && Number.isFinite(Number(item.inY))) {
      point.inX = num(item.inX, 0, -4, 5)
      point.inY = num(item.inY, 0, -4, 5)
    }
    if (Number.isFinite(Number(item.outX)) && Number.isFinite(Number(item.outY))) {
      point.outX = num(item.outX, 0, -4, 5)
      point.outY = num(item.outY, 0, -4, 5)
    }
    points.push(point)
  }
  if (points.length < 2) return [{ x: 0, y: 0, radius: 0 }, { x: 1, y: 1, radius: 0 }]
  return points
}

function normalizeCommentTargets(comment) {
  const source = Array.isArray(comment.targets) ? comment.targets.slice(0, 50) : []
  const targets = []
  for (const item of source) {
    if (item === null || typeof item !== 'object' || Array.isArray(item)) continue
    const nodeId = typeof item.nodeId === 'string' ? item.nodeId.slice(0, 80) : ''
    const nodeName = text(item.nodeName, '', 120)
    if (!nodeId && !nodeName) continue
    targets.push({
      nodeId,
      nodeName,
      parentId: typeof item.parentId === 'string' ? item.parentId.slice(0, 80) : '',
      parentName: text(item.parentName, '', 120),
    })
  }
  if (targets.length === 0 && (comment.nodeId || comment.nodeName)) {
    targets.push({
      nodeId: typeof comment.nodeId === 'string' ? comment.nodeId.slice(0, 80) : '',
      nodeName: text(comment.nodeName, '', 120),
      parentId: typeof comment.parentId === 'string' ? comment.parentId.slice(0, 80) : '',
      parentName: text(comment.parentName, '', 120),
    })
  }
  return targets
}

const COMMON_FIELDS = ['id', 'type', 'name', 'x', 'y', 'w', 'h', 'rotation', 'opacity', 'visible', 'locked']

function normalizeNode(raw, index, seen) {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new DesignerError('invalid-doc', `node ${index} is not an object`)
  }
  const type = typeof raw.type === 'string' ? raw.type : ''
  if (!NODE_TYPES.has(type)) {
    throw new DesignerError('invalid-doc', `node ${index} has unsupported type "${String(raw.type)}"`)
  }
  let id = typeof raw.id === 'string' && raw.id.length > 0 ? raw.id.slice(0, 80) : newId(type)
  if (seen.has(id)) id = newId(type)
  seen.add(id)
  const node = {
    id,
    type,
    name: text(raw.name, defaultName(type), 120),
    x: num(raw.x, 0),
    y: num(raw.y, 0),
    w: num(raw.w, type === 'text' ? 220 : 160, 1, 20000),
    h: num(raw.h, type === 'text' ? 44 : 120, 1, 20000),
    rotation: num(raw.rotation, 0, -360, 360),
    opacity: num(raw.opacity, 1, 0, 1),
    visible: raw.visible !== false,
    locked: raw.locked === true,
  }
  if (type === 'frame') {
    node.fill = color(raw.fill, '#ffffff')
    node.radius = num(raw.radius, 12, 0, 400)
    node.clip = raw.clip !== false
    normalizeShadow(node, raw, 'frame')
    node.fillImage = normalizeFillImage(raw.fillImage)
    if (raw.mode === 'html' || raw.mode === 'dynamic') {
      node.mode = 'html'
      node.html = typeof raw.html === 'string' ? raw.html.slice(0, 8_000_000) : ''
      node.children = []
      node.autoHeight = false
      node.minHeight = 0
    } else {
      node.autoHeight = raw.autoHeight === true
      node.minHeight = num(raw.minHeight, 0, 0, 20000)
      const children = Array.isArray(raw.children) ? raw.children : []
      node.children = children.slice(0, MAX_NODES).map((child, i) => normalizeNode(child, i, seen))
      if (node.autoHeight) {
        const bottom = node.children.reduce((max, child) => Math.max(max, child.y + child.h), 0)
        node.h = Math.max(1, Math.round(Math.max(node.minHeight, bottom)))
      }
    }
  } else if (type === 'group') {
    const children = Array.isArray(raw.children) ? raw.children : []
    node.children = children.slice(0, MAX_NODES).map((child, i) => normalizeNode(child, i, seen))
  } else if (type === 'rect') {
    node.fill = color(raw.fill, '#d7dce5')
    node.radius = num(raw.radius, 8, 0, 400)
    node.stroke = color(raw.stroke, '')
    node.strokeWidth = num(raw.strokeWidth, 1, 0, 40)
    normalizeShadow(node, raw, 'rect')
    node.fillImage = normalizeFillImage(raw.fillImage)
  } else if (type === 'ellipse') {
    node.fill = color(raw.fill, '#d7dce5')
    node.stroke = color(raw.stroke, '')
    node.strokeWidth = num(raw.strokeWidth, 1, 0, 40)
    normalizeShadow(node, raw, 'ellipse')
    node.fillImage = normalizeFillImage(raw.fillImage)
  } else if (type === 'path') {
    node.fill = color(raw.fill, '#d7dce5')
    node.stroke = color(raw.stroke, '')
    node.strokeWidth = num(raw.strokeWidth, 1, 0, 40)
    normalizeShadow(node, raw, 'path')
    node.fillImage = normalizeFillImage(raw.fillImage)
    node.points = normalizePathPoints(raw.points)
    node.closed = raw.closed !== false && node.points.length >= 3
  } else if (type === 'text') {
    node.text = text(raw.text, '文本', 20000)
    node.fontFamily = text(raw.fontFamily, '', 200)
    node.fontSize = num(raw.fontSize, 16, 6, 400)
    node.fontWeight = num(raw.fontWeight, 400, 100, 900)
    node.lineHeight = num(raw.lineHeight, 1.4, 0.8, 4)
    node.color = color(raw.color, '#1f2328')
    node.align = ['left', 'center', 'right'].includes(raw.align) ? raw.align : 'left'
    node.valign = ['top', 'middle', 'bottom'].includes(raw.valign) ? raw.valign : 'top'
  } else if (type === 'image') {
    node.src = typeof raw.src === 'string' && raw.src.length <= 8_000_000 ? raw.src : ''
    node.fit = ['cover', 'contain', 'fill'].includes(raw.fit) ? raw.fit : 'cover'
    node.radius = num(raw.radius, 0, 0, 400)
  }
  return node
}

function defaultName(type) {
  return { frame: '画板', group: '组合', rect: '矩形', ellipse: '椭圆', text: '文本', image: '图片', path: '路径' }[type] ?? '图层'
}

/** Validate and fill a document. Throws DesignerError on an unusable shape. */
export function normalizeDoc(raw) {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new DesignerError('invalid-doc', 'document is not an object')
  }
  const fileSchema = raw.schema == null ? 1 : Number(raw.schema)
  if (!Number.isInteger(fileSchema) || fileSchema < 1) {
    throw new DesignerError('invalid-doc', 'document schema is invalid')
  }
  if (fileSchema > SCHEMA_VERSION) {
    throw new DesignerError(
      'update-required',
      `this design file needs a newer Syskuku Designer for DSH (file schema ${fileSchema}, this version reads schema ${SCHEMA_VERSION}); update the plugin first`,
      { fileSchema, currentSchema: SCHEMA_VERSION },
    )
  }
  const requiredReader = typeof raw.minReaderVersion === 'string' ? raw.minReaderVersion.trim() : ''
  if (requiredReader && compareVersions(APP_VERSION, requiredReader) < 0) {
    throw new DesignerError(
      'update-required',
      `this design file needs Syskuku Designer for DSH ${requiredReader} or newer (this version is ${APP_VERSION}); update the plugin first`,
      { minReaderVersion: requiredReader, appVersion: APP_VERSION },
    )
  }
  const seen = new Set()
  const normalizeList = (list) => {
    if (!Array.isArray(list)) return []
    if (list.length > MAX_NODES) {
      throw new DesignerError('invalid-doc', `a page has more than ${MAX_NODES} top-level nodes`)
    }
    return list.map((node, index) => normalizeNode(node, index, seen))
  }
  const pageIds = new Set()
  const rawPages = Array.isArray(raw.pages) ? raw.pages.slice(0, 100) : []
  const pages = rawPages
    .filter((page) => page !== null && typeof page === 'object' && !Array.isArray(page))
    .map((page, index) => {
      let id = typeof page.id === 'string' && page.id ? page.id.slice(0, 80) : newId('page')
      if (pageIds.has(id)) id = newId('page')
      pageIds.add(id)
      return { id, name: text(page.name, `页面 ${index + 1}`, 120), nodes: [], raw: page }
    })
  if (pages.length === 0) {
    const id = newId('page')
    pages.push({ id, name: '页面 1', nodes: [], raw: { nodes: Array.isArray(raw.nodes) ? raw.nodes : [] } })
  }
  let activePageId = typeof raw.activePageId === 'string' ? raw.activePageId : pages[0].id
  if (!pages.some((page) => page.id === activePageId)) activePageId = pages[0].id
  const activePage = pages.find((page) => page.id === activePageId)
  const activeSource = Array.isArray(raw.nodes)
    ? raw.nodes
    : Array.isArray(activePage.raw.nodes) ? activePage.raw.nodes : []
  activePage.nodes = normalizeList(activeSource)
  for (const page of pages) {
    if (page === activePage) continue
    page.nodes = normalizeList(page.raw.nodes)
  }
  const normalized = {
    schema: SCHEMA_VERSION,
    appVersion: APP_VERSION,
    minReaderVersion: MIN_READER_VERSION,
    version: Math.max(1, Math.floor(num(raw.version, 1, 1, 1_000_000_000))),
    title: text(raw.title, '未命名设计', 200),
    brief: {
      text: text(raw.brief && raw.brief.text, '', 200000),
    },
    designSystem: text(raw.designSystem, '', 200000),
    comments: Array.isArray(raw.comments)
      ? raw.comments
        .filter((comment) => comment !== null && typeof comment === 'object' && !Array.isArray(comment))
        .slice(0, 500)
        .map((comment, index) => {
          const targets = normalizeCommentTargets(comment)
          const first = targets[0] || {}
          return {
            id: typeof comment.id === 'string' && comment.id ? comment.id.slice(0, 80) : newId('comment'),
            nodeId: typeof comment.nodeId === 'string' && comment.nodeId ? comment.nodeId.slice(0, 80) : (first.nodeId || ''),
            nodeName: text(comment.nodeName, first.nodeName || targets.map((target) => target.nodeName).filter(Boolean).join('、'), 120),
            parentId: typeof comment.parentId === 'string' && comment.parentId ? comment.parentId.slice(0, 80) : (first.parentId || ''),
            parentName: text(comment.parentName, first.parentName || '', 120),
            targets,
            ...(typeof comment.htmlSelector === 'string' && comment.htmlSelector.trim()
              ? { htmlSelector: comment.htmlSelector.trim().slice(0, 4000) }
              : {}),
            text: text(comment.text, '', 4000),
            x: num(comment.x, 0),
            y: num(comment.y, 0),
            pageId: typeof comment.pageId === 'string' ? comment.pageId.slice(0, 80) : '',
            createdAt: typeof comment.createdAt === 'number' ? comment.createdAt : Date.now(),
            order: num(comment.order, index, 0, 100000),
          }
        })
      : [],
    canvas: {
      background: color(raw.canvas && raw.canvas.background, DEFAULT_CANVAS),
    },
    pages: pages.map(({ raw: _raw, ...page }) => page),
    activePageId,
    nodes: activePage.nodes,
  }
  return normalized
}

/** Visit every node depth-first, with its parent frame and sibling list. */
export function walkNodes(nodes, visit, parent = null) {
  for (let index = 0; index < nodes.length; index += 1) {
    const node = nodes[index]
    visit(node, parent, index)
    if (node.type === 'frame' || node.type === 'group') walkNodes(node.children, visit, node)
  }
}

/** Find one node and its location. */
export function findNode(nodes, id, parent = null) {
  for (let index = 0; index < nodes.length; index += 1) {
    const node = nodes[index]
    if (node.id === id) return { node, parent, siblings: nodes, index }
    if (node.type === 'frame' || node.type === 'group') {
      const found = findNode(node.children, id, node)
      if (found !== undefined) return found
    }
  }
  return undefined
}

/** Absolute canvas position of a node. */
export function absoluteOf(nodes, id) {
  const chain = []
  const locate = (list, parentAbs) => {
    for (const node of list) {
      const abs = { x: parentAbs.x + node.x, y: parentAbs.y + node.y, w: node.w, h: node.h }
      if (node.id === id) {
        chain.push(abs)
        return true
      }
      if (node.type === 'frame' && locate(node.children, abs)) return true
    }
    return false
  }
  locate(nodes, { x: 0, y: 0 })
  return chain[0]
}

/** Count nodes by type. */
export function countNodes(doc) {
  const counts = { frame: 0, group: 0, rect: 0, ellipse: 0, text: 0, image: 0, path: 0, total: 0 }
  walkNodes(doc.nodes, (node) => {
    counts[node.type] += 1
    counts.total += 1
  })
  return counts
}

/** A compact, model-readable description of a document. */
export function summarizeDoc(doc) {
  const counts = countNodes(doc)
  return {
    title: doc.title,
    version: doc.version,
    canvas: doc.canvas,
    pages: (doc.pages || []).map((page) => ({
      id: page.id,
      name: page.name,
      nodes: page.nodes.length,
      frames: page.nodes.filter((node) => node.type === 'frame').length,
    })),
    activePageId: doc.activePageId,
    frames: doc.nodes.map((node) => ({
      id: node.id,
      name: node.name,
      w: node.w,
      h: node.h,
      children: node.type === 'frame' || node.type === 'group' ? node.children.length : 0,
      ...(node.type === 'frame' && node.mode === 'html' ? { mode: 'html', htmlLength: String(node.html || '').length } : {}),
    })),
    counts,
  }
}

/** Add a node under a frame or at the document root. */
export function addNode(doc, rawNode, parentId, index) {
  const node = normalizeNode(rawNode, 0, new Set())
  if (parentId) {
    const found = findNode(doc.nodes, parentId)
    if (found === undefined) throw new DesignerError('not-found', `no node "${parentId}"`)
    if (found.node.type !== 'frame' || found.node.mode === 'html') throw new DesignerError('invalid-parent', `node "${parentId}" is not an editable general frame`)
    const at = Number.isInteger(index) ? Math.max(0, Math.min(found.node.children.length, index)) : found.node.children.length
    found.node.children.splice(at, 0, node)
  } else {
    const at = Number.isInteger(index) ? Math.max(0, Math.min(doc.nodes.length, index)) : doc.nodes.length
    doc.nodes.splice(at, 0, node)
  }
  return node
}

/** Apply a partial update to one node. Unknown fields are ignored. */
export function updateNode(doc, id, patch) {
  const found = findNode(doc.nodes, id)
  if (found === undefined) throw new DesignerError('not-found', `no node "${id}"`)
  if (patch === null || typeof patch !== 'object' || Array.isArray(patch)) {
    throw new DesignerError('invalid-patch', 'patch must be an object')
  }
  const node = found.node
  const allowed = [...COMMON_FIELDS, 'fill', 'fillImage', 'radius', 'stroke', 'strokeWidth', 'shadow', 'shadowX', 'shadowY', 'shadowBlur', 'shadowSpread', 'shadowColor', 'shadowOpacity', 'clip', 'autoHeight', 'minHeight', 'points', 'closed', 'text', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'color', 'align', 'valign', 'src', 'fit', 'mode', 'html']
  for (const key of allowed) {
    if (!(key in patch)) continue
    if (key === 'id' || key === 'type') continue
    node[key] = patch[key]
  }
  if (node.type === 'frame' || node.type === 'group') {
    if (Array.isArray(patch.children)) {
      throw new DesignerError('invalid-patch', 'children are changed with add/remove, not update')
    }
  }
  const children = node.type === 'frame' || node.type === 'group' ? node.children : undefined
  const normalized = normalizeNode({ ...node, ...(children === undefined ? {} : { children: [] }) }, 0, new Set())
  Object.keys(node).forEach((key) => { if (!(key in normalized)) delete node[key] })
  Object.assign(node, normalized)
  if (children !== undefined) {
    node.children = children
    if (node.autoHeight) {
      const bottom = node.children.reduce((max, child) => Math.max(max, child.y + child.h), 0)
      node.h = Math.max(1, Math.round(Math.max(node.minHeight || 0, bottom)))
    }
  }
  return node
}

/** Remove one node. */
export function removeNode(doc, id) {
  const found = findNode(doc.nodes, id)
  if (found === undefined) throw new DesignerError('not-found', `no node "${id}"`)
  found.siblings.splice(found.index, 1)
  return found.node
}

/** Duplicate one node (and its children) after itself, offset slightly. */
export function duplicateNode(doc, id) {
  const found = findNode(doc.nodes, id)
  if (found === undefined) throw new DesignerError('not-found', `no node "${id}"`)
  const makeIds = (node) => {
    node.id = newId(node.type)
    if (node.type === 'frame' || node.type === 'group') node.children.forEach(makeIds)
  }
  const copy = cloneDoc(found.node)
  makeIds(copy)
  copy.x += 16
  copy.y += 16
  copy.name = `${copy.name} 副本`.slice(0, 120)
  found.siblings.splice(found.index + 1, 0, copy)
  return copy
}

/** Reorder one node among its siblings. */
export function reorderNode(doc, id, toIndex) {
  const found = findNode(doc.nodes, id)
  if (found === undefined) throw new DesignerError('not-found', `no node "${id}"`)
  const [node] = found.siblings.splice(found.index, 1)
  const at = Math.max(0, Math.min(found.siblings.length, Math.floor(Number(toIndex) || 0)))
  found.siblings.splice(at, 0, node)
  return node
}

/** Replace the whole document body while keeping its version. */
export function replaceDoc(doc, raw) {
  const next = normalizeDoc({ ...raw, version: doc.version })
  return next
}

/** A workspace-scoped file store with serialized durable writes. */
export class DocStore {
  constructor(options = {}) {
    this.root = options.root || path.join(os.homedir(), '.dsh', 'designer')
    this.maxBytes = options.maxBytes || 16 * 1024 * 1024
    this.cache = new Map()
    this.locks = new Map()
  }

  /** Resolve the on-disk identity of one workspace. */
  keyFor(cwd) {
    const normalized = path.resolve(cwd || process.cwd()).toLowerCase()
    return createHash('sha1').update(normalized).digest('hex').slice(0, 20)
  }

  fileFor(cwd) {
    return path.join(this.root, `${this.keyFor(cwd)}.json`)
  }

  async read(cwd) {
    const key = this.keyFor(cwd)
    if (this.cache.has(key)) return this.cache.get(key)
    const file = this.fileFor(cwd)
    let doc
    try {
      const raw = await readFile(file, 'utf8')
      const parsed = JSON.parse(raw)
      doc = normalizeDoc(parsed.doc ?? parsed)
    } catch (error) {
      if (error && error.code === 'ENOENT') {
        doc = createEmptyDoc()
        await this.write(cwd, doc)
      } else if (error instanceof DesignerError && error.code === 'update-required') {
        throw error
      } else {
        throw new DesignerError('read-failed', `cannot read ${file}: ${error instanceof Error ? error.message : String(error)}`)
      }
    }
    this.cache.set(key, doc)
    return doc
  }

  async write(cwd, doc) {
    const file = this.fileFor(cwd)
    await mkdir(path.dirname(file), { recursive: true })
    const payload = JSON.stringify({ cwd, doc }, null, 0)
    if (Buffer.byteLength(payload) > this.maxBytes) {
      throw new DesignerError('too-large', `design document exceeds ${this.maxBytes} bytes`)
    }
    const temporary = `${file}.${process.pid}.${Date.now()}.tmp`
    await writeFile(temporary, payload, 'utf8')
    await rename(temporary, file)
    this.cache.set(this.keyFor(cwd), doc)
  }

  async withLock(cwd, operation) {
    const key = this.keyFor(cwd)
    const previous = this.locks.get(key) ?? Promise.resolve()
    let release
    const gate = new Promise((resolve) => { release = resolve })
    const chain = previous.then(() => gate)
    this.locks.set(key, chain)
    await previous
    try {
      return await operation()
    } finally {
      release()
      if (this.locks.get(key) === chain) this.locks.delete(key)
    }
  }

  /** Read the current document for a workspace. */
  async load(cwd) {
    return this.withLock(cwd, async () => {
      const doc = await this.read(cwd)
      return cloneDoc(doc)
    })
  }

  /**
   * Persist a complete document.
   * @returns {{doc: object, version: number}} the stored document and its version.
   * @throws ConflictError when `baseVersion` does not match the stored version.
   */
  async save(cwd, incoming, baseVersion, force = false) {
    return this.withLock(cwd, async () => {
      const current = await this.read(cwd)
      if (!force && Number(baseVersion) !== current.version) {
        throw new ConflictError(cloneDoc(current))
      }
      const next = normalizeDoc({ ...incoming, version: current.version + 1 })
      next.version = current.version + 1
      await this.write(cwd, next)
      return { doc: cloneDoc(next), version: next.version }
    })
  }

  /** Apply a mutation to the stored document atomically. */
  async mutate(cwd, operation) {
    return this.withLock(cwd, async () => {
      const current = await this.read(cwd)
      const draft = cloneDoc(current)
      const result = operation(draft)
      const next = normalizeDoc({ ...draft, version: current.version + 1 })
      next.version = current.version + 1
      await this.write(cwd, next)
      return { doc: cloneDoc(next), version: next.version, result }
    })
  }
}
