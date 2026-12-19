import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const source = await readFile(path.join(here, '..', 'client.js'), 'utf8')
const start = source.indexOf('    function escapeHtml(value) {')
const end = source.indexOf('    function downloadBlob(name, blob) {')
assert.ok(start > 0 && end > start, 'export helpers are present in client.js')
const slice = source.slice(start, end)

function docBBox(doc) {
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

const familyOfFontStack = (stack) => String(stack || '').trim().split(',')[0].trim().replace(/^["']|["']$/g, '')
const SYSTEM_FONTS = { fontData: [] }
const transparentStart = source.indexOf('    /** A fill that should export/render as fully transparent. */')
const transparentEnd = source.indexOf('    function escapeXml(value) {')
assert.ok(transparentStart > 0 && transparentEnd > transparentStart, 'transparent helper is present')
const isTransparentFill = new Function(`${source.slice(transparentStart, transparentEnd)}\nreturn isTransparentFill`)()
const helpersStart = source.indexOf('    function colorParts(value) {')
const helpersEnd = source.indexOf('    function readStoredTool() {')
assert.ok(helpersStart > 0 && helpersEnd > helpersStart, 'render helpers are present')
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const helpers = new Function('clamp', `${source.slice(helpersStart, helpersEnd)}\nreturn { colorParts, shadowCssFor, shadowDropFor, fillImageStyle, pathDForPoints, pathDForNode }`)(clamp)
const factory = new Function('docBBox', 'Blob', 'TextEncoder', 'familyOfFontStack', 'SYSTEM_FONTS', 'isTransparentFill', 'shadowCssFor', 'shadowDropFor', 'fillImageStyle', 'pathDForNode', `${slice}\nreturn { docToHtml, zipStore, encodeDesignFile, decodeDesignFile, summaryMarkdown, buildSyskukuDesignArchive, unpackSyskukuDesignArchive, unzipStore, pdfFromJpegPages }`)
const { docToHtml, zipStore, encodeDesignFile, decodeDesignFile, summaryMarkdown, buildSyskukuDesignArchive, unpackSyskukuDesignArchive, unzipStore, pdfFromJpegPages } = factory(docBBox, Blob, TextEncoder, familyOfFontStack, SYSTEM_FONTS, isTransparentFill, helpers.shadowCssFor, helpers.shadowDropFor, helpers.fillImageStyle, helpers.pathDForNode)

const doc = {
  schema: 1,
  version: 3,
  title: '测试 <设计>',
  canvas: { background: '#eef0f3' },
  nodes: [{
    id: 'f1', type: 'frame', name: 'Mobile', x: 0, y: 0, w: 390, h: 844,
    fill: '#ffffff', radius: 16, clip: true, visible: true, locked: false, opacity: 1,
    children: [
      { id: 'r1', type: 'rect', name: 'Card', x: 20, y: 40, w: 350, h: 120, fill: '#ff7429', radius: 12, opacity: 1, visible: true, locked: false },
      { id: 't1', type: 'text', name: 'Title', x: 20, y: 180, w: 350, h: 40, text: '你好 <DSH>\n第二行', fontFamily: '"Noto Sans SC", sans-serif', fontSize: 24, fontWeight: 600, lineHeight: 1.4, color: '#1f2328', align: 'left', valign: 'top', opacity: 1, visible: true, locked: false },
    ],
  }],
}

test('html export is a self-contained document with escaped content', () => {
  const html = docToHtml(doc)
  assert.match(html, /^<!doctype html>/)
  assert.match(html, /测试 &lt;设计&gt;/)
  assert.match(html, /你好 &lt;DSH&gt;/)
  assert.match(html, /Noto Sans SC/)
  assert.match(html, /background:#ffffff/)
  assert.match(html, /width:390px;height:844px/)
  // children are absolutely positioned inside their parent's div → local coordinates
  assert.match(html, /position:absolute;left:40px;top:40px;width:390px;height:844px/)
  assert.match(html, /position:absolute;left:20px;top:40px;width:350px;height:120px/)
})

test('html export keeps children aligned when the frame is not at the canvas origin', () => {
  const shifted = JSON.parse(JSON.stringify(doc))
  shifted.nodes[0].x = 1520
  shifted.nodes[0].y = 140
  const html = docToHtml(shifted)
  // the frame itself is placed relative to the padded canvas, the child relative to the frame
  assert.match(html, /position:absolute;left:40px;top:40px;width:390px;height:844px/)
  assert.match(html, /position:absolute;left:20px;top:40px;width:350px;height:120px/)
  assert.match(html, /position:absolute;left:20px;top:180px;width:350px;height:40px/)
})

const svgStart = source.indexOf('    function escapeXml(value) {')
const svgEnd = source.indexOf('    function escapeHtml(value) {')
assert.ok(svgStart > 0 && svgEnd > svgStart)
const svgSlice = source.slice(svgStart, svgEnd)
const svgFactory = new Function('docBBox', 'isTransparentFill', 'colorParts', 'pathDForNode', `${svgSlice}\nreturn { docToSvg }`)
const { docToSvg } = svgFactory(docBBox, isTransparentFill, helpers.colorParts, helpers.pathDForNode)

test('svg export is transparent behind the design (no opaque canvas background)', () => {
  const svg = docToSvg(doc)
  assert.match(svg, /^<svg /)
  assert.ok(!svg.includes('fill="#eef0f3"'), 'no canvas-colour background rect')
  assert.match(svg, /fill="#ffffff"/)
})

test('transparent frame/rect fills export as truly transparent in SVG and HTML', () => {
  const seeThrough = JSON.parse(JSON.stringify(doc))
  seeThrough.nodes[0].fill = 'transparent'
  seeThrough.nodes[0].children[0].fill = 'transparent'
  const svg = docToSvg(seeThrough)
  assert.ok(!svg.includes('fill="#ffffff"'), 'transparent frame does not paint a white fill')
  assert.ok(!svg.includes('fill="#ff7429"'), 'transparent rect does not paint its fill')
  assert.match(svg, /fill="none"/)
  const html = docToHtml(seeThrough)
  assert.ok(!html.includes('background:#ffffff'), 'transparent frame has no background in HTML')
  assert.ok(!html.includes('background:#ff7429'), 'transparent rect has no background in HTML')
})

test('PDF export builder makes one JPEG page per artboard with a valid xref', () => {
  const jpegA = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x50, 0x41, 0xff, 0xd9])
  const jpegB = new Uint8Array([0xff, 0xd8, 0xff, 0xe1, 0x01, 0x02, 0xff, 0xd9])
  const pdf = pdfFromJpegPages([
    { jpeg: jpegA, width: 585, height: 1266, pageWidth: 292.5, pageHeight: 633 },
    { jpeg: jpegB, width: 585, height: 1266, pageWidth: 292.5, pageHeight: 633 },
  ])
  const text = new TextDecoder('latin1').decode(pdf)
  assert.match(text, /^%PDF-1\.4\n/)
  assert.match(text, /\/Type \/Catalog/)
  assert.match(text, /\/Type \/Pages \/Kids \[3 0 R 6 0 R\] \/Count 2/)
  assert.match(text, /\/Type \/Page /)
  assert.match(text, /\/Filter \/DCTDecode/)
  assert.match(text, /\/Width 585 \/Height 1266/)
  assert.match(text, /startxref\n(\d+)\n%%EOF/)
  const xrefOffset = Number(/startxref\n(\d+)\n%%EOF/.exec(text)[1])
  assert.equal(text.slice(xrefOffset, xrefOffset + 4), 'xref')
  // every xref in-use entry points at the matching "N 0 obj"
  const entries = [...text.slice(xrefOffset).matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => Number(m[1]))
  assert.equal(entries.length, 8)
  entries.forEach((offset, index) => {
    assert.equal(text.slice(offset, offset + 6 + String(index + 1).length), `${index + 1} 0 obj`)
  })
  // JPEG bytes are embedded unchanged
  assert.ok(text.includes('\xff\xd8\xff\xe0'))
  assert.ok(text.includes('\xff\xd8\xff\xe1'))
})

test('zip export writes a valid store-only zip with the expected entries', async () => {
  const blob = zipStore([
    { name: 'index.html', data: docToHtml(doc) },
    { name: 'design.json', data: JSON.stringify(doc) },
    { name: 'README.txt', data: 'hello' },
  ])
  const bytes = Buffer.from(await blob.arrayBuffer())
  assert.equal(bytes.readUInt32LE(0), 0x04034b50)
  assert.equal(bytes.readUInt32LE(bytes.length - 22), 0x06054b50)
  const names = []
  for (let offset = 0; offset < bytes.length - 4;) {
    if (bytes.readUInt32LE(offset) !== 0x04034b50) break
    const nameLength = bytes.readUInt16LE(offset + 26)
    const extraLength = bytes.readUInt16LE(offset + 28)
    const size = bytes.readUInt32LE(offset + 18)
    names.push(bytes.subarray(offset + 30, offset + 30 + nameLength).toString('utf8'))
    offset += 30 + nameLength + extraLength + size
  }
  assert.deepEqual(names, ['index.html', 'design.json', 'README.txt'])
})

test('design file round-trips and rejects unrelated JSON', () => {
  const text = encodeDesignFile(doc)
  const parsed = JSON.parse(text)
  assert.equal(parsed.format, 'dsh-design')
  assert.equal(parsed.doc.title, '测试 <设计>')
  assert.equal(parsed.appVersion, '0.2.6')
  assert.equal(parsed.documentSchema, 1)
  assert.equal(parsed.minReaderVersion, '0.2.5')
  const decoded = decodeDesignFile(text)
  assert.equal(decoded.nodes[0].children[1].fontFamily, '"Noto Sans SC", sans-serif')
  assert.throws(() => decodeDesignFile('{"hello":true}'))
  const future = JSON.parse(text)
  future.doc.schema = 5
  future.documentSchema = 5
  assert.throws(
    () => decodeDesignFile(JSON.stringify(future)),
    (error) => Boolean(error) && error.code === 'update-required',
  )
  const futureReader = JSON.parse(text)
  futureReader.doc.minReaderVersion = '99.0.0'
  futureReader.minReaderVersion = '99.0.0'
  assert.throws(
    () => decodeDesignFile(JSON.stringify(futureReader)),
    (error) => Boolean(error) && error.code === 'update-required',
  )
  assert.doesNotThrow(() => decodeDesignFile(JSON.stringify({ format: 'dsh-design', doc: { nodes: [] } })))
})

const pixel = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

test('.syskukudesign is a store-only zip with split assets and restores them on import', async () => {
  const rich = JSON.parse(JSON.stringify(doc))
  rich.title = '打包测试'
  rich.nodes[0].children.push({ id: 'img1', type: 'image', name: 'Logo', x: 200, y: 300, w: 40, h: 40, src: pixel, fit: 'contain', radius: 8, opacity: 1, visible: true, locked: false })
  rich.nodes[0].children[1].fontFamily = '"Demo Sans", sans-serif'
  const blob = await buildSyskukuDesignArchive(rich, { includeFonts: false })
  const bytes = new Uint8Array(await blob.arrayBuffer())
  const view = new DataView(bytes.buffer)
  assert.equal(view.getUint32(0, true), 0x04034b50)
  assert.equal(view.getUint16(8, true), 0, 'first local file header uses method 0 (stored)')
  const entries = unzipStore(bytes)
  assert.ok(entries.has('syskukudesign.json'))
  assert.ok(entries.has('design.json'))
  assert.ok(entries.has('assets/images/img-01.png'))
  assert.ok(!Array.from(entries.keys()).some((name) => name.endsWith('.dshdesign')))
  const manifest = JSON.parse(new TextDecoder().decode(entries.get('syskukudesign.json')))
  assert.equal(manifest.format, 'syskukudesign')
  assert.equal(manifest.compression, 'store')
  assert.equal(manifest.appVersion, '0.2.6')
  assert.equal(manifest.minReaderVersion, '0.2.5')
  assert.equal(typeof manifest.documentSchema, 'number')
  assert.equal(manifest.includesFonts, false)
  assert.equal(manifest.assets.length, 1)
  const storedDoc = JSON.parse(new TextDecoder().decode(entries.get('design.json')))
  assert.equal(storedDoc.nodes[0].children.find((n) => n.id === 'img1').src, 'assets/images/img-01.png')
  const { doc: restored, embeddedFonts } = await unpackSyskukuDesignArchive(bytes)
  assert.equal(restored.nodes[0].children.find((n) => n.id === 'img1').src, pixel)
  assert.equal(restored.title, '打包测试')
  assert.equal(embeddedFonts.length, 0)
})

test('.syskukudesign rejects an archive that needs a newer plugin', async () => {
  const newer = JSON.parse(JSON.stringify(doc))
  newer.schema = 5
  newer.appVersion = '9.0.0'
  newer.minReaderVersion = '9.0.0'
  const blob = await buildSyskukuDesignArchive(newer, { includeFonts: false })
  const bytes = new Uint8Array(await blob.arrayBuffer())
  await assert.rejects(
    () => unpackSyskukuDesignArchive(bytes),
    (error) => Boolean(error) && error.code === 'update-required',
  )
})

test('static full-document HTML embeds a dynamic frame as a sandboxed iframe', () => {
  const dynamic = JSON.parse(JSON.stringify(doc))
  dynamic.nodes = [{
    ...dynamic.nodes[0],
    name: '动态首页',
    mode: 'html',
    html: '<!doctype html><html><body><button id="go">点我</button><script>document.title="live"</script></body></html>',
    children: [],
  }]
  const html = docToHtml(dynamic)
  assert.match(html, /<iframe sandbox="allow-scripts" title="动态首页"/)
  assert.match(html, /srcdoc="[^"]*&lt;!doctype html&gt;.*&lt;button id=&quot;go&quot;&gt;点我&lt;\/button&gt;/)
  assert.match(html, /\&lt;script&gt;document\.title=&quot;live&quot;&lt;\/script&gt;/)
  assert.doesNotMatch(html.match(/<iframe[^>]+>/)[0], /pointer-events:none/)
})

test('.syskukudesign can embed current fonts when requested', async () => {
  const rich = JSON.parse(JSON.stringify(doc))
  rich.nodes[0].children[1].fontFamily = '"Demo Sans", sans-serif'
  rich.nodes[0].children[1].fontWeight = 400
  const extraFonts = [{
    family: 'Demo Sans', weight: 400, style: 'normal', fullName: 'Demo Sans Regular',
    postscriptName: 'DemoSans-Regular', mime: 'font/ttf', bytes: new Uint8Array([0, 1, 0, 0, 1, 2, 3, 4]),
  }]
  const blob = await buildSyskukuDesignArchive(rich, { includeFonts: true, extraFonts })
  const bytes = new Uint8Array(await blob.arrayBuffer())
  const entries = unzipStore(bytes)
  const manifest = JSON.parse(new TextDecoder().decode(entries.get('syskukudesign.json')))
  assert.equal(manifest.includesFonts, true)
  assert.equal(manifest.fonts.length, 1)
  assert.equal(manifest.fonts[0].family, 'Demo Sans')
  assert.equal(manifest.fonts[0].file, 'fonts/Demo-Sans/DemoSans-Regular.ttf')
  assert.ok(entries.has('fonts/Demo-Sans/DemoSans-Regular.ttf'))
  const { embeddedFonts } = await unpackSyskukuDesignArchive(bytes)
  assert.equal(embeddedFonts.length, 1)
  assert.deepEqual(Array.from(embeddedFonts[0].bytes), [0, 1, 0, 0, 1, 2, 3, 4])
  // without fonts requested, no font entries are written
  const plain = await buildSyskukuDesignArchive(rich, { includeFonts: false, extraFonts })
  const plainManifest = JSON.parse(new TextDecoder().decode(unzipStore(new Uint8Array(await plain.arrayBuffer())).get('syskukudesign.json')))
  assert.equal(plainManifest.includesFonts, false)
  assert.equal(plainManifest.fonts.length, 0)
})
