/**
 * Flutter / Dart project export for Syskuku Designer for DSH.
 *
 * This module is deliberately dependency-free: both the Host HTTP route and the
 * `designer` tool import it directly. The client receives the generated JSON
 * manifest and packages its text files + base64 image assets into a ZIP.
 *
 * The generated app is a faithful fixed-size reproduction of each artboard:
 * Stack + Positioned keeps every layer's exact coordinates, while readable
 * class names, separate files and named colors/text styles make the result a
 * practical starting point for a real Flutter project.
 */

export class FlutterExportError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'FlutterExportError'
    this.code = code
  }
}

export const FLUTTER_EXPORT_FORMAT = 'syskuku-flutter-project'
export const FLUTTER_EXPORT_VERSION = 1

const TWO = '  '

function fail(code, message) {
  throw new FlutterExportError(code, message)
}

/** Format a number for Dart source without noisy trailing zeroes. */
function num(value, digits = 3) {
  const n = Number(value)
  if (!Number.isFinite(n)) return '0'
  const rounded = Number(n.toFixed(digits))
  return Object.is(rounded, -0) ? '0' : String(rounded)
}

function cleanLine(value) {
  return String(value == null ? '' : value).replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim()
}

function dartString(value) {
  const escaped = String(value == null ? '' : value)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\$/g, '\\$')
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')
    .replace(/\t/g, '\\t')
  return `'${escaped}'`
}

function indent(text, spaces) {
  const pad = ' '.repeat(spaces)
  return String(text).split('\n').map((line) => pad + line).join('\n')
}

function inlineAfterPrefix(prefix, text) {
  const lines = String(text).split('\n')
  return lines[0] + '\n' + lines.slice(1).map((line) => TWO + line).join('\n')
}

function place(indentSpaces, prefix, text) {
  const lines = String(text).split('\n')
  const pad = ' '.repeat(indentSpaces)
  const first = pad + prefix + lines[0]
  return [first, ...lines.slice(1).map((line) => pad + line)].join('\n')
}

/**
 * A tiny Dart widget-expression writer. Values may contain nested widget
 * expressions produced by the same writer.
 */
function widget(name, options = {}) {
  const { positional = [], named = [], child = null, children = null } = options
  const lines = [`${name}(`]
  for (const item of positional) {
    lines.push(place(2, '', String(item)) + ',')
  }
  for (const { key, value } of named) {
    const valueLines = String(value).split('\n')
    lines.push(`  ${key}: ${valueLines[0]}`)
    for (const line of valueLines.slice(1)) lines.push('  ' + line)
    lines[lines.length - 1] += ','
  }
  if (children) {
    lines.push('  children: [')
    for (const item of children) {
      if (!item) continue
      lines.push(indent(String(item) + ',', 4))
    }
    lines.push('  ],')
  }
  if (child !== null) {
    lines.push(`  child: ${inlineAfterPrefix('', String(child))},`)
  }
  lines.push(')')
  return lines.join('\n')
}

function simpleWidget(name, args = []) {
  return [
    `${name}(`,
    ...args.map((arg) => `  ${arg},`),
    ')',
  ].join('\n')
}

/** Parse CSS color formats produced by the designer and return Dart `Color(...)`. */
export function flutterColor(value, fallback = null) {
  const raw = typeof value === 'string' ? value.trim() : ''
  if (!raw || /^(transparent|none)$/i.test(raw)) return fallback
  let r
  let g
  let b
  let a = 1
  let match = /^#([0-9a-f]{3,8})$/i.exec(raw)
  if (match) {
    const hex = match[1]
    if (hex.length === 3 || hex.length === 4) {
      r = parseInt(hex[0] + hex[0], 16)
      g = parseInt(hex[1] + hex[1], 16)
      b = parseInt(hex[2] + hex[2], 16)
      if (hex.length === 4) a = parseInt(hex[3] + hex[3], 16) / 255
    } else if (hex.length === 6 || hex.length === 8) {
      r = parseInt(hex.slice(0, 2), 16)
      g = parseInt(hex.slice(2, 4), 16)
      b = parseInt(hex.slice(4, 6), 16)
      if (hex.length === 8) a = parseInt(hex.slice(6, 8), 16) / 255
    } else {
      return fallback
    }
  } else {
    match = /^rgba?\(([^)]+)\)$/i.exec(raw)
    if (!match) return fallback
    const bits = match[1].replace(/\//g, ' ').replace(/,/g, ' ').trim().split(/\s+/).filter(Boolean)
    if (bits.length < 3) return fallback
    const channel = (part) => part.endsWith('%')
      ? Math.round(parseFloat(part) * 2.55)
      : Math.round(parseFloat(part))
    r = channel(bits[0])
    g = channel(bits[1])
    b = channel(bits[2])
    if (bits[3] !== undefined) {
      a = bits[3].endsWith('%') ? parseFloat(bits[3]) / 100 : parseFloat(bits[3])
    }
    if (![r, g, b, a].every(Number.isFinite)) return fallback
  }
  if (![r, g, b].every(Number.isFinite)) return fallback
  a = Math.min(1, Math.max(0, a))
  const alpha = Math.round(a * 255)
  if (alpha <= 0) return null
  const hex = (n) => Math.min(255, Math.max(0, Math.round(n))).toString(16).padStart(2, '0').toUpperCase()
  return `Color(0x${hex(alpha)}${hex(r)}${hex(g)}${hex(b)})`
}

function weight(weightValue) {
  const n = Math.round(Math.min(900, Math.max(100, Number(weightValue) || 400)) / 100) * 100
  return `FontWeight.w${n}`
}

function firstFamily(stack) {
  const first = String(stack || '').trim().split(',')[0].trim().replace(/^["']|["']$/g, '')
  if (!first || /^(system-ui|-apple-system|sans-serif|serif|monospace|ui-sans-serif|ui-serif|ui-monospace|BlinkMacSystemFont)$/i.test(first)) return ''
  return first
}

const MIME_EXTENSION = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/svg+xml': 'svg',
  'image/bmp': 'bmp',
  'image/x-icon': 'ico',
  'image/vnd.microsoft.icon': 'ico',
  'image/avif': 'avif',
  'image/tiff': 'tiff',
}

function parseDataUrl(src) {
  if (typeof src !== 'string' || !src.startsWith('data:')) return null
  const comma = src.indexOf(',')
  if (comma < 0) return null
  const header = src.slice(5, comma)
  const bits = header.split(';')
  const mime = (bits[0] || 'image/png').toLowerCase()
  const base64Flag = bits.slice(1).some((item) => item.toLowerCase() === 'base64')
  const payload = src.slice(comma + 1)
  if (base64Flag) return { mime, base64: payload.replace(/\s+/g, '') }
  try {
    return { mime, base64: Buffer.from(decodeURIComponent(payload), 'utf8').toString('base64') }
  } catch {
    return null
  }
}

function fitName(fit) {
  if (fit === 'contain') return 'BoxFit.contain'
  if (fit === 'fill') return 'BoxFit.fill'
  return 'BoxFit.cover'
}

function shadowExpression(node) {
  if (!node.shadow) return ''
  const frame = node.type === 'frame'
  const read = (value, fallback) => (Number.isFinite(Number(value)) ? Number(value) : fallback)
  const x = read(node.shadowX, 0)
  const y = read(node.shadowY, frame ? 12 : 8)
  const blur = Math.max(0, read(node.shadowBlur, frame ? 30 : 22))
  const spread = read(node.shadowSpread, 0)
  const opacity = Math.max(0, Math.min(1, read(node.shadowOpacity, 0.12)))
  const raw = flutterColor(node.shadowColor || '#0f172a', 'Color(0xFF0F172A)') || 'Color(0xFF0F172A)'
  const match = /^Color\(0x([0-9A-Fa-f]{8})\)$/.exec(raw)
  let color = raw
  if (match) {
    const hex = match[1].toUpperCase()
    const alpha = Math.round(parseInt(hex.slice(0, 2), 16) * opacity).toString(16).padStart(2, '0').toUpperCase()
    color = `Color(0x${alpha}${hex.slice(2)})`
  }
  const args = [`color: ${color}`, `offset: Offset(${num(x)}, ${num(y)})`, `blurRadius: ${num(blur)}`]
  if (spread) args.push(`spreadRadius: ${num(spread)}`)
  return `BoxShadow(${args.join(', ')})`
}

/**
 * Build the Dart path expression for a normalized Designer polygon/path.
 * The geometry mirrors pathDForPoints in client.js: straight segments,
 * optional cubic handles and a quadratic corner smoothing radius.
 */
function dartPathExpression(node) {
  const source = Array.isArray(node.points) ? node.points : []
  if (source.length < 2) return 'Path()'
  const w = Number(node.w) || 0
  const h = Number(node.h) || 0
  const f = (value) => num(Number(value || 0), 3)
  const closed = node.closed !== false
  const anchors = source.map((point) => ({
    x: Number(point.x) * w,
    y: Number(point.y) * h,
    point,
  }))
  const hasIn = (point) => Number.isFinite(Number(point.inX)) && Number.isFinite(Number(point.inY))
  const hasOut = (point) => Number.isFinite(Number(point.outX)) && Number.isFinite(Number(point.outY))
  const absIn = (i) => (hasIn(source[i])
    ? { x: (source[i].x + Number(source[i].inX)) * w, y: (source[i].y + Number(source[i].inY)) * h }
    : null)
  const absOut = (i) => (hasOut(source[i])
    ? { x: (source[i].x + Number(source[i].outX)) * w, y: (source[i].y + Number(source[i].outY)) * h }
    : null)
  const rounded = anchors.map((anchor, i) => {
    if (!(closed || (i > 0 && i < anchors.length - 1))) return false
    const radius = Number(source[i].radius) || 0
    return radius > 0 && !absIn(i) && !absOut(i)
  })
  const trimBefore = anchors.map((anchor) => ({ x: anchor.x, y: anchor.y }))
  const trimAfter = anchors.map((anchor) => ({ x: anchor.x, y: anchor.y }))
  for (let i = 0; i < anchors.length; i += 1) {
    if (!rounded[i]) continue
    const prev = closed ? (i - 1 + anchors.length) % anchors.length : i - 1
    const next = closed ? (i + 1) % anchors.length : i + 1
    if (prev < 0 || next >= anchors.length) { rounded[i] = false; continue }
    const dPrev = Math.hypot(anchors[prev].x - anchors[i].x, anchors[prev].y - anchors[i].y)
    const dNext = Math.hypot(anchors[next].x - anchors[i].x, anchors[next].y - anchors[i].y)
    const radius = Math.min(Number(source[i].radius) || 0, dPrev * 0.45, dNext * 0.45)
    if (dPrev > 0 && dNext > 0) {
      trimBefore[i] = {
        x: anchors[i].x + (anchors[prev].x - anchors[i].x) * radius / dPrev,
        y: anchors[i].y + (anchors[prev].y - anchors[i].y) * radius / dPrev,
      }
      trimAfter[i] = {
        x: anchors[i].x + (anchors[next].x - anchors[i].x) * radius / dNext,
        y: anchors[i].y + (anchors[next].y - anchors[i].y) * radius / dNext,
      }
    }
  }
  const start = rounded[0] ? trimBefore[0] : anchors[0]
  let expression = `Path()..moveTo(${f(start.x)}, ${f(start.y)})`
  const line = (target) => {
    expression += `..lineTo(${f(target.x)}, ${f(target.y)})`
  }
  const cubic = (c1, c2, target) => {
    expression += `..cubicTo(${f(c1.x)}, ${f(c1.y)}, ${f(c2.x)}, ${f(c2.y)}, ${f(target.x)}, ${f(target.y)})`
  }
  const quad = (control, target) => {
    expression += `..quadraticBezierTo(${f(control.x)}, ${f(control.y)}, ${f(target.x)}, ${f(target.y)})`
  }
  if (closed) {
    for (let i = 0; i < anchors.length; i += 1) {
      if (rounded[i]) quad(anchors[i], trimAfter[i])
      const next = (i + 1) % anchors.length
      const target = rounded[next] ? trimBefore[next] : anchors[next]
      const c1 = absOut(i) || (rounded[i] ? trimAfter[i] : anchors[i])
      const c2 = absIn(next) || target
      if (absOut(i) || absIn(next)) cubic(c1, c2, target)
      else line(target)
    }
    expression += '..close()'
    return expression
  }
  for (let i = 0; i < anchors.length - 1; i += 1) {
    const next = i + 1
    const target = rounded[next] ? trimBefore[next] : anchors[next]
    const c1 = absOut(i) || (rounded[i] ? trimAfter[i] : anchors[i])
    const c2 = absIn(next) || target
    if (absOut(i) || absIn(next)) cubic(c1, c2, target)
    else line(target)
    if (rounded[next]) quad(anchors[next], trimAfter[next])
  }
  return expression
}

/**
 * Resolve a shape's fill image to either a Dart ImageProvider expression
 * (raster) or a full-size SVG widget (flutter_svg). Returns null when empty.
 */
function fillImageProvider(node, ctx, artboard) {
  const source = node && node.fillImage
  const src = source && typeof source.src === 'string' ? source.src.trim() : ''
  if (!src) return null
  const fit = fitName(source.fit)
  let raster = null
  let svg = null
  if (src.startsWith('data:')) {
    const parsed = parseDataUrl(src)
    if (!parsed) return null
    let asset = ctx.assetBySrc.get(src)
    if (!asset) {
      const extension = MIME_EXTENSION[parsed.mime] || 'img'
      const file = `image_${String(ctx.assets.length + 1).padStart(2, '0')}.${extension}`
      asset = {
        path: `assets/images/${file}`,
        mime: parsed.mime,
        base64: parsed.base64,
        nodeId: node.id,
        name: node.name || '',
      }
      ctx.assetBySrc.set(src, asset)
      ctx.assets.push(asset)
    }
    if (parsed.mime === 'image/svg+xml') {
      artboard.usesSvg = true
      svg = widget('SvgPicture.asset', {
        positional: [dartString(asset.path)],
        named: [{ key: 'fit', value: fit }, { key: 'alignment', value: 'Alignment.center' }],
      })
    } else {
      raster = `AssetImage(${dartString(asset.path)})`
    }
  } else if (/^https?:\/\//i.test(src)) {
    if (/\.svg(?:\?|#|$)/i.test(src)) {
      artboard.usesSvg = true
      svg = widget('SvgPicture.network', {
        positional: [dartString(src)],
        named: [{ key: 'fit', value: fit }, { key: 'alignment', value: 'Alignment.center' }],
      })
    } else {
      raster = `NetworkImage(${dartString(src)})`
    }
  } else {
    raster = `AssetImage(${dartString(src)})`
  }
  return { raster, svg, fit }
}

function svgFillOverlay(node, ctx, artboard) {
  if (!node || !node.fillImage || !node.fillImage.src) return null
  const info = fillImageProvider(node, ctx, artboard)
  if (!info || !info.svg) return null
  let clipped = info.svg
  if (node.type === 'ellipse') {
    clipped = widget('ClipOval', { child: clipped })
  } else if (Number(node.radius) > 0) {
    clipped = widget('ClipRRect', {
      named: [{ key: 'borderRadius', value: `BorderRadius.circular(${num(node.radius)})` }],
      child: clipped,
    })
  }
  return widget('Positioned.fill', { child: clipped })
}

function decorationExpression(node, ctx, artboard) {
  const args = []
  const color = flutterColor(node.fill)
  if (color) args.push({ key: 'color', value: color })
  if (node.type === 'ellipse') {
    args.push({
      key: 'borderRadius',
      value: `BorderRadius.all(Radius.elliptical(${num(node.w / 2)}, ${num(node.h / 2)}))`,
    })
  } else if (node.radius > 0) {
    args.push({ key: 'borderRadius', value: `BorderRadius.circular(${num(node.radius)})` })
  }
  const stroke = flutterColor(node.stroke)
  if (stroke && node.strokeWidth > 0) {
    args.push({ key: 'border', value: `Border.all(color: ${stroke}, width: ${num(node.strokeWidth)})` })
  }
  const shadow = shadowExpression(node)
  if (shadow) args.push({ key: 'boxShadow', value: `[${shadow}]` })
  if (node.fillImage && node.fillImage.src) {
    const image = fillImageProvider(node, ctx, artboard)
    if (image && image.raster) {
      args.push({
        key: 'image',
        value: `DecorationImage(image: ${image.raster}, fit: ${image.fit}, alignment: Alignment.center)`,
      })
    }
  }
  if (!args.length) return null
  return widget('BoxDecoration', { named: args })
}

function textAlignment(node) {
  const horizontal = node.align === 'center' ? 'center' : node.align === 'right' ? 'right' : 'left'
  const vertical = node.valign === 'middle' ? 'center' : node.valign === 'bottom' ? 'bottom' : 'top'
  if (horizontal === 'left') {
    return vertical === 'center' ? 'centerLeft' : vertical === 'bottom' ? 'bottomLeft' : 'topLeft'
  }
  if (horizontal === 'center') {
    return vertical === 'center' ? 'center' : vertical === 'bottom' ? 'bottomCenter' : 'topCenter'
  }
  return vertical === 'center' ? 'centerRight' : vertical === 'bottom' ? 'bottomRight' : 'topRight'
}

function textVisual(node, ctx) {
  const styleArgs = []
  const color = flutterColor(node.color)
  if (color) styleArgs.push({ key: 'color', value: color })
  const family = firstFamily(node.fontFamily)
  if (family) {
    ctx.usedFonts.add(family)
    styleArgs.push({ key: 'fontFamily', value: dartString(family) })
  }
  styleArgs.push({ key: 'fontSize', value: num(node.fontSize || 16) })
  styleArgs.push({ key: 'fontWeight', value: weight(node.fontWeight) })
  styleArgs.push({ key: 'height', value: num(node.lineHeight || 1.4) })
  const style = widget('TextStyle', { named: styleArgs })
  const alignValue = node.align === 'center' ? 'center' : node.align === 'right' ? 'right' : 'left'
  const text = widget('Text', {
    positional: [dartString(node.text || ' ')],
    named: [
      { key: 'textAlign', value: `TextAlign.${alignValue}` },
      { key: 'style', value: style },
    ],
  })
  return widget('Align', {
    named: [{ key: 'alignment', value: `Alignment.${textAlignment(node)}` }],
    child: text,
  })
}

function imageVisual(node, ctx, artboard) {
  const src = typeof node.src === 'string' ? node.src.trim() : ''
  if (!src) return 'const SizedBox.shrink()'
  let image
  if (src.startsWith('data:')) {
    const parsed = parseDataUrl(src)
    if (!parsed) return 'const SizedBox.shrink()'
    let asset = ctx.assetBySrc.get(src)
    if (!asset) {
      const extension = MIME_EXTENSION[parsed.mime] || 'img'
      const file = `image_${String(ctx.assets.length + 1).padStart(2, '0')}.${extension}`
      asset = {
        path: `assets/images/${file}`,
        mime: parsed.mime,
        base64: parsed.base64,
        nodeId: node.id,
        name: node.name || '',
      }
      ctx.assetBySrc.set(src, asset)
      ctx.assets.push(asset)
    }
    if (parsed.mime === 'image/svg+xml') {
      artboard.usesSvg = true
      image = widget('SvgPicture.asset', {
        positional: [dartString(asset.path)],
        named: [
          { key: 'fit', value: fitName(node.fit) },
          { key: 'width', value: num(node.w) },
          { key: 'height', value: num(node.h) },
        ],
      })
    } else {
      image = widget('Image.asset', {
        positional: [dartString(asset.path)],
        named: [
          { key: 'fit', value: fitName(node.fit) },
          { key: 'width', value: num(node.w) },
          { key: 'height', value: num(node.h) },
        ],
      })
    }
  } else if (/^https?:\/\//i.test(src)) {
    if (/\.svg(?:\?|#|$)/i.test(src)) {
      artboard.usesSvg = true
      image = widget('SvgPicture.network', {
        positional: [dartString(src)],
        named: [
          { key: 'fit', value: fitName(node.fit) },
          { key: 'width', value: num(node.w) },
          { key: 'height', value: num(node.h) },
        ],
      })
    } else {
      image = widget('Image.network', {
        positional: [dartString(src)],
        named: [
          { key: 'fit', value: fitName(node.fit) },
          { key: 'width', value: num(node.w) },
          { key: 'height', value: num(node.h) },
        ],
      })
    }
  } else {
    image = widget('Image.asset', {
      positional: [dartString(src)],
      named: [
        { key: 'fit', value: fitName(node.fit) },
        { key: 'width', value: num(node.w) },
        { key: 'height', value: num(node.h) },
      ],
    })
  }
  if (node.radius > 0) {
    return widget('ClipRRect', {
      named: [{ key: 'borderRadius', value: `BorderRadius.circular(${num(node.radius)})` }],
      child: image,
    })
  }
  return image
}

function stackChildren(children, ctx, artboard, leading = []) {
  const rendered = Array.isArray(children)
    ? children.filter((node) => node && node.visible !== false).map((node) => renderNode(node, ctx, artboard))
    : []
  const items = [...leading.filter(Boolean), ...rendered]
  if (!items.length) return null
  return widget('Stack', { named: [{ key: 'clipBehavior', value: 'Clip.none' }], children: items })
}

function transformVisual(node, visual) {
  let result = visual
  if (Number.isFinite(Number(node.opacity)) && Number(node.opacity) < 1) {
    result = widget('Opacity', {
      named: [{ key: 'opacity', value: num(node.opacity) }],
      child: result,
    })
  }
  if (Number(node.rotation)) {
    result = widget('Transform.rotate', {
      named: [{ key: 'angle', value: num((Number(node.rotation) * Math.PI) / 180, 6) }],
      child: result,
    })
  }
  return result
}

function frameVisual(node, ctx, artboard) {
  const overlay = svgFillOverlay(node, ctx, artboard)
  const stack = stackChildren(node.children, ctx, artboard, overlay ? [overlay] : [])
  const decoration = decorationExpression(node, ctx, artboard)
  if (!decoration) {
    const clipped = node.clip === false
      ? (stack || 'const SizedBox.expand()')
      : widget('ClipRect', { child: stack || 'const SizedBox.expand()' })
    return clipped
  }
  const named = [
    { key: 'decoration', value: decoration },
    { key: 'clipBehavior', value: node.clip === false ? 'Clip.none' : 'Clip.antiAlias' },
  ]
  if (stack) named.push({ key: 'child', value: stack })
  return widget('Container', { named })
}

function groupVisual(node, ctx, artboard) {
  return stackChildren(node.children, ctx, artboard) || 'const SizedBox.shrink()'
}

function rectVisual(node, ctx, artboard) {
  const decoration = decorationExpression(node, ctx, artboard)
  const overlay = svgFillOverlay(node, ctx, artboard)
  if (overlay) {
    const base = decoration
      ? widget('Container', { named: [{ key: 'decoration', value: decoration }] })
      : 'const SizedBox.expand()'
    return widget('Stack', {
      named: [{ key: 'fit', value: 'StackFit.expand' }],
      children: [base, overlay],
    })
  }
  if (!decoration) return 'const SizedBox.expand()'
  return widget('Container', { named: [{ key: 'decoration', value: decoration }] })
}

function pathVisual(node, ctx, artboard) {
  const image = fillImageProvider(node, ctx, artboard)
  const args = [{ key: 'path', value: dartPathExpression(node) }]
  const fill = flutterColor(node.fill)
  if (fill && !(image && (image.raster || image.svg))) args.push({ key: 'fillColor', value: fill })
  const stroke = flutterColor(node.stroke)
  if (stroke && Number(node.strokeWidth) > 0) {
    args.push({ key: 'strokeColor', value: stroke })
    args.push({ key: 'strokeWidth', value: num(node.strokeWidth) })
  }
  const shadow = shadowExpression(node)
  if (shadow) args.push({ key: 'shadow', value: shadow })
  if (image && image.raster) {
    args.push({ key: 'image', value: image.raster })
    args.push({ key: 'fit', value: image.fit })
  }
  if (image && image.svg) args.push({ key: 'svgImage', value: image.svg })
  return widget('DesignPath', { named: args })
}

function renderNode(node, ctx, artboard) {
  if (!node || node.visible === false) return ''
  let visual
  if (node.type === 'frame') visual = frameVisual(node, ctx, artboard)
  else if (node.type === 'group') visual = groupVisual(node, ctx, artboard)
  else if (node.type === 'text') visual = textVisual(node, ctx)
  else if (node.type === 'image') visual = imageVisual(node, ctx, artboard)
  else if (node.type === 'ellipse') visual = rectVisual(node, ctx, artboard)
  else if (node.type === 'rect') visual = rectVisual(node, ctx, artboard)
  else if (node.type === 'path') visual = pathVisual(node, ctx, artboard)
  else visual = 'const SizedBox.shrink()'
  visual = transformVisual(node, visual)
  const positioned = widget('Positioned', {
    named: [
      { key: 'left', value: num(node.x) },
      { key: 'top', value: num(node.y) },
      { key: 'width', value: num(node.w) },
      { key: 'height', value: num(node.h) },
    ],
    child: visual,
  })
  const label = cleanLine(node.name)
  return label ? `// ${label}\n${positioned}` : positioned
}

function rootFrameVisual(node, ctx, artboard) {
  return transformVisual(node, frameVisual(node, ctx, artboard))
}

function dartClass(index) {
  return `Artboard${String(index).padStart(2, '0')}`
}

function dartFile(index) {
  return `lib/artboards/artboard_${String(index).padStart(2, '0')}.dart`
}

function artboardSource(frame, index, ctx) {
  const className = dartClass(index)
  const artboard = { usesSvg: false }
  const rootVisual = rootFrameVisual(frame, ctx, artboard)
  const stage = widget('DesignStage', {
    named: [
      { key: 'designWidth', value: num(frame.w) },
      { key: 'designHeight', value: num(frame.h) },
      { key: 'child', value: rootVisual },
    ],
  })
  const background = flutterColor(ctx.doc.canvas && ctx.doc.canvas.background, 'Color(0xFFEEF0F3)')
  const scaffold = widget('Scaffold', {
    named: [
      { key: 'backgroundColor', value: background || 'Color(0xFFEEF0F3)' },
      { key: 'body', value: stage },
    ],
  })
  const name = cleanLine(frame.name || `画板 ${index}`)
  const lines = [
    "import 'package:flutter/material.dart';",
    ...(artboard.usesSvg ? ["import 'package:flutter_svg/flutter_svg.dart';"] : []),
    '',
    "import '../widgets/design_stage.dart';",
    '',
    `/// ${name}`,
    '///',
    '/// Generated by Syskuku Designer for DSH.',
    `class ${className} extends StatelessWidget {`,
    `  const ${className}({super.key});`,
    '',
    '  @override',
    '  Widget build(BuildContext context) {',
    place(4, 'return ', scaffold) + ';',
    '  }',
    '}',
    '',
  ]
  return { className, source: lines.join('\n'), usesSvg: artboard.usesSvg }
}

const DESIGN_STAGE_SOURCE = `import 'package:flutter/material.dart';

/// Fits the fixed-size artboard into the available space while preserving its
/// aspect ratio. Replace this with your own responsive layout when you adapt
/// the design to real screens.
class DesignStage extends StatelessWidget {
  const DesignStage({
    super.key,
    required this.designWidth,
    required this.designHeight,
    required this.child,
  });

  final double designWidth;
  final double designHeight;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: FittedBox(
        fit: BoxFit.contain,
        child: SizedBox(
          width: designWidth,
          height: designHeight,
          child: child,
        ),
      ),
    );
  }
}

/// Paints one designer shape using an already-projected Path. Fill images are
/// clipped to the same path; shadows use the designer's BoxShadow values.
class DesignPath extends StatelessWidget {
  const DesignPath({
    super.key,
    required this.path,
    this.fillColor,
    this.strokeColor,
    this.strokeWidth = 0,
    this.shadow,
    this.image,
    this.fit = BoxFit.cover,
    this.svgImage,
  });

  final Path path;
  final Color? fillColor;
  final Color? strokeColor;
  final double strokeWidth;
  final BoxShadow? shadow;
  final ImageProvider? image;
  final BoxFit fit;
  final Widget? svgImage;

  @override
  Widget build(BuildContext context) {
    final layers = <Widget>[];
    if (shadow != null) {
      layers.add(Positioned.fill(
        child: CustomPaint(
          painter: _DesignPathShadowPainter(path, shadow!),
        ),
      ));
    }
    if (image != null || svgImage != null) {
      layers.add(Positioned.fill(
        child: ClipPath(
          clipper: _DesignPathClipper(path),
          child: svgImage ??
              Image(
                image: image!,
                fit: fit,
                alignment: Alignment.center,
              ),
        ),
      ));
    } else if (fillColor != null) {
      final paint = Paint()..color = fillColor!;
      layers.add(Positioned.fill(
        child: CustomPaint(painter: _DesignPathPaintPainter(path, paint)),
      ));
    }
    if (strokeColor != null && strokeWidth > 0) {
      final paint = Paint()
        ..color = strokeColor!
        ..style = PaintingStyle.stroke
        ..strokeWidth = strokeWidth
        ..strokeJoin = StrokeJoin.round
        ..strokeCap = StrokeCap.round;
      layers.add(Positioned.fill(
        child: CustomPaint(painter: _DesignPathPaintPainter(path, paint)),
      ));
    }
    return Stack(children: layers);
  }
}

class _DesignPathClipper extends CustomClipper<Path> {
  const _DesignPathClipper(this.path);

  final Path path;

  @override
  Path getClip(Size size) => path;

  @override
  bool shouldReclip(covariant _DesignPathClipper oldClipper) =>
      oldClipper.path != path;
}

class _DesignPathPaintPainter extends CustomPainter {
  const _DesignPathPaintPainter(this.path, this.drawingPaint);

  final Path path;
  final Paint drawingPaint;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawPath(path, drawingPaint);
  }

  @override
  bool shouldRepaint(covariant _DesignPathPaintPainter oldDelegate) => true;
}

class _DesignPathShadowPainter extends CustomPainter {
  const _DesignPathShadowPainter(this.path, this.shadow);

  final Path path;
  final BoxShadow shadow;

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = shadow.color
      ..isAntiAlias = true;
    if (shadow.blurRadius > 0) {
      final sigma = shadow.blurRadius * 0.57735 + 0.5;
      paint.maskFilter = MaskFilter.blur(BlurStyle.normal, sigma);
    }
    canvas.save();
    canvas.translate(shadow.offset.dx, shadow.offset.dy);
    if (shadow.spreadRadius > 0) {
      final spreadPaint = Paint()
        ..color = shadow.color
        ..isAntiAlias = true
        ..style = PaintingStyle.stroke
        ..strokeWidth = shadow.spreadRadius * 2
        ..strokeJoin = StrokeJoin.round;
      if (paint.maskFilter != null) spreadPaint.maskFilter = paint.maskFilter;
      canvas.drawPath(path, spreadPaint);
    }
    canvas.drawPath(path, paint);
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant _DesignPathShadowPainter oldDelegate) => true;
}
`

function mainSource(doc, artboards) {
  const home = artboards[0].className
  const homeFile = artboards[0].file.replace(/^lib\//, '')
  const extraImports = artboards.slice(1).map((artboard) => {
    const file = artboard.file.replace(/^lib\//, '')
    return `// import '${file}'; // ${artboard.name} → ${artboard.className}`
  })
  const title = dartString(doc.title || 'Syskuku Design')
  return `import 'package:flutter/material.dart';

import '${homeFile}';
${extraImports.length ? '\n' + extraImports.join('\n') + '\n' : ''}

void main() {
  runApp(const SyskukuDesignerApp());
}

/// Generated by Syskuku Designer for DSH.
class SyskukuDesignerApp extends StatelessWidget {
  const SyskukuDesignerApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: ${title},
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
      ),
      home: const ${home}(),
    );
  }
}
`
}

function pubspecSource(hasSvg) {
  return `name: syskuku_design
description: "A Flutter app generated by Syskuku Designer for DSH."
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: '>=3.3.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter
  cupertino_icons: ^1.0.8
${hasSvg ? '  flutter_svg: ^2.0.10\n' : ''}
dev_dependencies:
  flutter_test:
    sdk: flutter

flutter:
  uses-material-design: true
  assets:
    - assets/images/
`
}

function smokeTestSource(artboards) {
  const imports = artboards.map((artboard) => `import 'package:syskuku_design/${artboard.file.replace(/^lib\//, '')}';`).join('\n')
  const screens = artboards.map((artboard, index) => `      const ${artboard.className}(), // ${index + 1}. ${artboard.name}`).join('\n')
  return `import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

${imports}

void main() {
  testWidgets('all artboards render without exceptions', (tester) async {
    final screens = <Widget>[
${screens}
    ];

    for (final screen in screens) {
      await tester.pumpWidget(MaterialApp(home: screen));
      await tester.pump();
      expect(find.byType(Scaffold), findsOneWidget);
    }
  });
}
`
}

function projectReadme(title, artboards, usedFonts) {
  const lines = [
    `# ${title} · Flutter 工程`,
    '',
    '由 **Syskuku Designer for DSH** 从设计稿生成。',
    '',
    '## 包含文件',
    '',
    '- `lib/main.dart`：应用入口，默认展示第一个画板。',
    '- `lib/artboards/`：每个画板一个独立的 Widget 类。',
    '- `lib/widgets/design_stage.dart`：按比例把固定尺寸画板适配到屏幕。',
    '- `test/smoke_test.dart`：渲染所有画板的冒烟测试。',
    '- `assets/images/`：设计里用到的图片资源。',
    '- `pubspec.yaml`：依赖和资源声明。',
    '',
    '## 如何运行',
    '',
    '1. 已有一个 Flutter 项目时，把本包的 `lib/`、`assets/` 复制到项目根目录，再合并 `pubspec.yaml` 中的依赖和 `flutter.assets` 条目。',
    '2. 还没有项目时，先执行 `flutter create my_app` 新建工程，再把上述文件复制进去。',
    '3. 执行 `flutter pub get`，然后 `flutter run`；可以运行 `flutter test` 验证。',
    '',
    '## 画板',
    '',
    ...artboards.map((artboard) => `- \`${artboard.file}\` → \`${artboard.className}\`（${artboard.name}，${num(artboard.width)}×${num(artboard.height)}）`),
    '',
    '默认入口在 `lib/main.dart` 的 `home:`，要预览别的画板，把它换成对应 Widget 类名即可。',
    '其他画板的 import 已在 `lib/main.dart` 顶部注释好，取消注释并替换 `home:` 即可。',
  ]
  if (usedFonts.length) {
    lines.push(
      '',
      '## 字体',
      '',
      `设计中用到的字体：${usedFonts.map((font) => '\`' + font + '\`').join('、')}。`,
      '对应字体的 `fontFamily` 已写入文本样式；如果运行设备没有这些字体，请在 `pubspec.yaml` 的 `flutter.fonts` 中注册字体文件，或改成目标平台上可用的字体。',
    )
  }
  lines.push('', '---', '', 'Generated by Syskuku Designer for DSH.')
  return lines.join('\n') + '\n'
}

export function generateFlutterProject(doc, options = {}) {
  if (!doc || typeof doc !== 'object' || !Array.isArray(doc.nodes)) {
    fail('invalid-doc', 'Flutter export requires a design document')
  }
  const onlyId = typeof options.artboardId === 'string' ? options.artboardId.trim() : ''
  const visibleNodes = doc.nodes.filter((node) => node && node.visible !== false)
  let frames = doc.nodes.filter((node) => node && node.type === 'frame' && node.visible !== false)
  let indexById = new Map(frames.map((frame, index) => [frame.id, index]))

  if (onlyId) {
    const at = frames.findIndex((frame) => frame.id === onlyId)
    if (at < 0) fail('not-found', `no artboard "${onlyId}" in the current page`)
    frames = [frames[at]]
    indexById = new Map([[frames[0].id, at]])
  }

  if (!frames.length) {
    if (!visibleNodes.length) fail('empty', 'the current page has no visible layers to export')
    const box = boundingBox(visibleNodes)
    const shifted = visibleNodes.map((node) => ({
      ...node,
      x: Number(node.x) - box.x,
      y: Number(node.y) - box.y,
    }))
    frames = [{
      id: '__canvas__',
      type: 'frame',
      name: cleanLine(doc.title) || '设计稿',
      x: 0,
      y: 0,
      w: Math.max(1, Math.ceil(box.w)),
      h: Math.max(1, Math.ceil(box.h)),
      fill: 'transparent',
      radius: 0,
      clip: true,
      shadow: false,
      opacity: 1,
      rotation: 0,
      visible: true,
      locked: false,
      children: shifted,
    }]
    indexById = new Map([[frames[0].id, 0]])
  }

  const ctx = {
    doc,
    assets: [],
    assetBySrc: new Map(),
    usedFonts: new Set(),
  }
  const files = []
  const artboards = []
  frames.forEach((frame, position) => {
    const index = frames.length === 1 && !onlyId ? position + 1 : (doc.nodes.filter((n) => n && n.type === 'frame' && n.visible !== false).findIndex((n) => n.id === frame.id) + 1 || position + 1)
    const source = artboardSource(frame, index, ctx)
    const file = dartFile(index)
    files.push({ path: file, content: source.source })
    artboards.push({
      id: frame.id,
      name: cleanLine(frame.name) || `画板 ${index}`,
      className: source.className,
      file,
      width: frame.w,
      height: frame.h,
    })
  })

  const allSvg = artboards.some((_, index) => /flutter_svg/.test(files[index].content))
  files.unshift({ path: 'lib/main.dart', content: mainSource(doc, artboards) })
  files.unshift({ path: 'lib/widgets/design_stage.dart', content: DESIGN_STAGE_SOURCE })
  files.push({ path: 'test/smoke_test.dart', content: smokeTestSource(artboards) })
  files.push({ path: 'pubspec.yaml', content: pubspecSource(allSvg) })
  files.push({ path: 'README.md', content: projectReadme(doc.title || '未命名设计', artboards, [...ctx.usedFonts]) })

  return {
    format: FLUTTER_EXPORT_FORMAT,
    version: FLUTTER_EXPORT_VERSION,
    title: doc.title || '未命名设计',
    generatedAt: new Date().toISOString(),
    artboards,
    files,
    assets: ctx.assets,
    usedFonts: [...ctx.usedFonts],
    usesSvg: allSvg,
  }
}

function boundingBox(nodes) {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const node of nodes) {
    minX = Math.min(minX, Number(node.x) || 0)
    minY = Math.min(minY, Number(node.y) || 0)
    maxX = Math.max(maxX, (Number(node.x) || 0) + (Number(node.w) || 0))
    maxY = Math.max(maxY, (Number(node.y) || 0) + (Number(node.h) || 0))
  }
  if (!Number.isFinite(minX)) return { x: 0, y: 0, w: 800, h: 600 }
  return { x: minX, y: minY, w: Math.max(1, maxX - minX), h: Math.max(1, maxY - minY) }
}
