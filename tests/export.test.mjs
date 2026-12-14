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

const factory = new Function('docBBox', 'Blob', 'TextEncoder', `${slice}\nreturn { docToHtml, zipStore, encodeDesignFile, decodeDesignFile, summaryMarkdown }`)
const { docToHtml, zipStore, encodeDesignFile, decodeDesignFile, summaryMarkdown } = factory(docBBox, Blob, TextEncoder)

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
  const decoded = decodeDesignFile(text)
  assert.equal(decoded.nodes[0].children[1].fontFamily, '"Noto Sans SC", sans-serif')
  assert.throws(() => decodeDesignFile('{"hello":true}'))
})
