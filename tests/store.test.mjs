import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import {
  APP_VERSION,
  ConflictError,
  DocStore,
  MIN_READER_VERSION,
  SCHEMA_VERSION,
  addNode,
  createPresetDoc,
  duplicateNode,
  findNode,
  normalizeDoc,
  removeNode,
  summarizeDoc,
  updateNode,
} from '../store.js'

test('document operations keep ids and structure', () => {
  const doc = createPresetDoc('mobile', 'Demo')
  assert.equal(doc.nodes.length, 1)
  assert.equal(doc.nodes[0].type, 'frame')
  assert.equal(doc.nodes[0].w, 390)
  assert.equal(doc.nodes[0].autoHeight, true)
  assert.equal(doc.nodes[0].minHeight, 844)

  const rect = addNode(doc, { type: 'rect', name: 'Card', x: 12, y: 24, w: 100, h: 80, fill: '#ff0000' }, doc.nodes[0].id)
  assert.equal(doc.nodes[0].children.length, 1)
  assert.equal(findNode(doc.nodes, rect.id).parent.id, doc.nodes[0].id)

  updateNode(doc, rect.id, { x: 30, fill: '#00ff00', ignored: true })
  assert.equal(findNode(doc.nodes, rect.id).node.x, 30)
  assert.equal(findNode(doc.nodes, rect.id).node.fill, '#00ff00')

  const copy = duplicateNode(doc, rect.id)
  assert.notEqual(copy.id, rect.id)
  assert.equal(doc.nodes[0].children.length, 2)

  removeNode(doc, rect.id)
  assert.equal(doc.nodes[0].children.length, 1)
  assert.equal(summarizeDoc(doc).counts.rect, 1)
})

test('auto-height frames grow with children and text keeps its font', () => {
  const doc = createPresetDoc('mobile')
  addNode(doc, {
    type: 'text', name: 'Long page', x: 20, y: 1200, w: 350, h: 60,
    text: 'Hello', fontFamily: '"Noto Sans SC", sans-serif',
  }, doc.nodes[0].id)
  const normalized = normalizeDoc(doc)
  assert.equal(normalized.nodes[0].h, 1260)
  assert.equal(normalized.nodes[0].children[0].fontFamily, '"Noto Sans SC", sans-serif')
})

test('pages keep their names and the active page mirrors nodes', () => {
  const doc = createPresetDoc('desktop')
  assert.equal(doc.pages.length, 1)
  assert.equal(doc.activePageId, doc.pages[0].id)
  assert.deepEqual(doc.nodes, doc.pages[0].nodes)
  doc.pages.push({ id: 'p2', name: '第二页', nodes: [] })
  doc.activePageId = 'p2'
  doc.nodes = []
  const normalized = normalizeDoc(doc)
  assert.equal(normalized.pages.length, 2)
  assert.equal(normalized.pages[1].name, '第二页')
  assert.equal(normalized.activePageId, 'p2')
})

test('group nodes keep normalized children', () => {
  const doc = createPresetDoc('desktop')
  const group = addNode(doc, {
    type: 'group', name: '组合 1', x: 10, y: 20, w: 100, h: 100,
    children: [{ type: 'rect', x: 0, y: 0, w: 50, h: 50, fill: '#ff0000' }],
  })
  assert.equal(group.type, 'group')
  assert.equal(group.children.length, 1)
  assert.equal(findNode(doc.nodes, group.id).node.children[0].type, 'rect')
})

test('comments survive normalization with stable ids', () => {
  const doc = createPresetDoc('mobile')
  doc.comments = [
    { id: 'c1', nodeId: 'n1', nodeName: '按钮', parentId: 'p1', parentName: '底部操作栏', text: '太暗', x: 10, y: 20, pageId: doc.pages[0].id },
    { text: '没写 id' },
  ]
  const normalized = normalizeDoc(doc)
  assert.equal(normalized.comments.length, 2)
  assert.equal(normalized.comments[0].id, 'c1')
  assert.equal(normalized.comments[0].text, '太暗')
  assert.equal(normalized.comments[0].parentId, 'p1')
  assert.equal(normalized.comments[0].parentName, '底部操作栏')
  assert.equal(typeof normalized.comments[1].id, 'string')
  assert.ok(normalized.comments[1].id.length > 0)
})

test('store persists and rejects stale writes', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'dsh-design-studio-'))
  try {
    const store = new DocStore({ root })
    const cwd = path.join(root, 'workspace')
    const first = await store.load(cwd)
    assert.equal(first.version, 1)
    assert.equal(first.nodes.length, 0)

    const withFrame = { ...first, nodes: createPresetDoc('desktop').nodes }
    const saved = await store.save(cwd, withFrame, first.version)
    assert.equal(saved.version, 2)
    assert.equal(saved.doc.nodes.length, 1)

    await assert.rejects(
      () => store.save(cwd, { ...saved.doc, title: 'stale' }, 1),
      (error) => error instanceof ConflictError && error.doc.version === 2,
    )

    const mutated = await store.mutate(cwd, (doc) => {
      addNode(doc, { type: 'text', name: 'Title', x: 10, y: 10, w: 200, h: 40, text: 'Hello' }, doc.nodes[0].id)
      return 'ok'
    })
    assert.equal(mutated.version, 3)
    assert.equal(mutated.doc.nodes[0].children.length, 1)
    assert.equal(mutated.result, 'ok')
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('transparent fills survive document normalization', () => {
  const doc = createPresetDoc('mobile')
  doc.nodes[0].fill = 'transparent'
  const normalized = normalizeDoc(doc)
  assert.equal(normalized.nodes[0].fill, 'transparent')
})

test('vector paths keep rounded corners, handles, image fills and adjustable shadows', () => {
  const doc = createPresetDoc('mobile')
  const points = [
    { x: 0, y: 0, radius: 16 },
    { x: 1, y: 0, radius: 8, outX: 0.18, outY: 0.3, inX: -0.18, inY: -0.3 },
    { x: 0.72, y: 1, radius: 6 },
    { x: 0.2, y: 0.82, radius: 4 },
  ]
  const path = addNode(doc, {
    type: 'path', name: 'Wave', x: 20, y: 30, w: 180, h: 120,
    fill: '#112233', stroke: '#445566', strokeWidth: 3, points, closed: true,
    fillImage: { src: 'data:image/png;base64,AAAA', fit: 'contain' },
    shadow: true, shadowX: -4, shadowY: 9, shadowBlur: 18, shadowSpread: -2, shadowColor: '#224466', shadowOpacity: 0.35,
  }, doc.nodes[0].id)
  assert.equal(path.type, 'path')
  assert.equal(path.points.length, 4)
  assert.equal(path.points[0].radius, 16)
  assert.equal(path.points[1].outX, 0.18)
  assert.equal(path.points[1].inY, -0.3)
  assert.equal(path.closed, true)
  assert.equal(path.fillImage.fit, 'contain')
  assert.equal(path.shadowSpread, -2)
  assert.equal(path.shadowOpacity, 0.35)
  assert.equal(summarizeDoc(doc).counts.path, 1)

  updateNode(doc, path.id, {
    fillImage: { src: 'https://example.com/cover.png', fit: 'fill' },
    points: [{ x: 0, y: 0, radius: 3 }, { x: 0.5, y: 0.5, radius: 2 }, { x: 1, y: 1 }],
    closed: false, shadowSpread: 6, shadowColor: '#abcdef',
  })
  const updated = findNode(doc.nodes, path.id).node
  assert.equal(updated.fillImage.fit, 'fill')
  assert.equal(updated.points[2].radius, 0)
  assert.equal(updated.closed, false)
  assert.equal(updated.shadowSpread, 6)
  assert.equal(updated.shadowColor, '#abcdef')
})

test('multi-target comments keep shared questions and legacy single-target fields', () => {
  const doc = createPresetDoc('mobile')
  doc.comments = [
    {
      id: 'c1', nodeId: 'n1', nodeName: '按钮', parentId: 'f1', parentName: '表单', text: '两个一起改', x: 10, y: 20,
      targets: [
        { nodeId: 'n1', nodeName: '按钮', parentId: 'f1', parentName: '表单' },
        { nodeId: 'n2', nodeName: '标签', parentId: 'f1', parentName: '表单' },
      ],
    },
    { id: 'c2', nodeId: 'n3', nodeName: '旧评论', parentId: 'f1', parentName: '表单', text: '保留旧结构', x: 1, y: 2 },
  ]
  const normalized = normalizeDoc(doc)
  assert.equal(normalized.comments[0].targets.length, 2)
  assert.deepEqual(normalized.comments[0].targets.map((target) => target.nodeId), ['n1', 'n2'])
  assert.equal(normalized.comments[0].nodeId, 'n1')
  assert.equal(normalized.comments[1].targets.length, 1)
  assert.equal(normalized.comments[1].targets[0].nodeId, 'n3')
  assert.equal(normalized.comments[1].targets[0].parentName, '表单')
})

test('documents carry writer metadata and old schemas remain readable', () => {
  const current = createPresetDoc('mobile')
  assert.equal(current.schema, SCHEMA_VERSION)
  assert.equal(current.appVersion, APP_VERSION)
  assert.equal(current.minReaderVersion, MIN_READER_VERSION)

  const legacyWithoutSchema = createPresetDoc('mobile')
  delete legacyWithoutSchema.schema
  delete legacyWithoutSchema.appVersion
  delete legacyWithoutSchema.minReaderVersion
  legacyWithoutSchema.version = 7
  const migrated = normalizeDoc(legacyWithoutSchema)
  assert.equal(migrated.schema, SCHEMA_VERSION)
  assert.equal(migrated.version, 7, 'format upgrades do not reset the revision counter')
  assert.equal(migrated.appVersion, APP_VERSION)
  assert.equal(migrated.minReaderVersion, MIN_READER_VERSION)

  const oldSchema = normalizeDoc({ schema: 1, version: 3, title: '旧稿', nodes: [] })
  assert.equal(oldSchema.schema, SCHEMA_VERSION)
  assert.equal(oldSchema.title, '旧稿')
})

test('newer schemas and reader requirements ask for a plugin update', () => {
  assert.throws(
    () => normalizeDoc({ schema: SCHEMA_VERSION + 1, nodes: [] }),
    (error) => error.code === 'update-required' && error.details.fileSchema === SCHEMA_VERSION + 1,
  )
  assert.throws(
    () => normalizeDoc({ schema: 2, minReaderVersion: '99.0.0', nodes: [] }),
    (error) => error.code === 'update-required' && error.details.minReaderVersion === '99.0.0',
  )
  assert.doesNotThrow(() => normalizeDoc({ schema: 2, minReaderVersion: APP_VERSION, nodes: [] }))
})

test('reading a newer on-disk document keeps its update-required code', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'dsh-design-studio-newer-'))
  try {
    const cwd = path.join(root, 'workspace')
    const store = new DocStore({ root })
    await store.write(cwd, { schema: SCHEMA_VERSION + 1, version: 4, title: '来自未来', nodes: [] })
    const reader = new DocStore({ root })
    await assert.rejects(
      () => reader.read(cwd),
      (error) => error instanceof Error && error.code === 'update-required',
    )
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('dynamic HTML frames keep interactive HTML as fixed-size leaf frames', () => {
  const doc = createPresetDoc('mobile', '动态演示', 'html')
  const frame = doc.nodes[0]
  assert.equal(frame.mode, 'html')
  assert.equal(frame.autoHeight, false)
  assert.equal(frame.minHeight, 0)
  assert.deepEqual(frame.children, [])
  assert.match(frame.html, /^<!doctype html>/)

  const plain = createPresetDoc('mobile')
  assert.equal('mode' in plain.nodes[0], false)
  assert.equal('html' in plain.nodes[0], false)

  updateNode(doc, frame.id, { html: '<h1>Dynamic</h1><button>Click</button><script>window.ok=true</script>' })
  assert.equal(frame.html, '<h1>Dynamic</h1><button>Click</button><script>window.ok=true</script>')
  assert.equal(frame.mode, 'html')

  const raw = normalizeDoc({
    schema: SCHEMA_VERSION,
    title: '动态清洗',
    nodes: [{
      id: 'dynamic-1', type: 'frame', name: '动态', x: 0, y: 0, w: 360, h: 640,
      mode: 'html', html: '<p>Hello</p>', autoHeight: true, minHeight: 900,
      children: [{ id: 'nested', type: 'rect', name: 'Should disappear', x: 0, y: 0, w: 20, h: 20 }],
    }],
  })
  assert.deepEqual(raw.nodes[0].children, [])
  assert.equal(raw.nodes[0].autoHeight, false)
  assert.equal(raw.nodes[0].minHeight, 0)
  assert.equal(raw.nodes[0].html, '<p>Hello</p>')
  assert.ok(summarizeDoc(raw).frames[0].htmlLength > 0)
  assert.equal(summarizeDoc(raw).frames[0].mode, 'html')

  assert.throws(
    () => addNode(raw, { type: 'rect', name: 'Into HTML' }, 'dynamic-1'),
    (error) => error.code === 'invalid-parent',
  )
})

test('HTML element selectors on comments survive document normalization', () => {
  const doc = normalizeDoc({
    schema: SCHEMA_VERSION,
    nodes: [],
    comments: [
      {
        id: 'c1', nodeId: 'f1', nodeName: '动态页', text: '让按钮更醒目',
        x: 20, y: 40, htmlSelector: 'main:nth-child(1) > button:nth-child(1)',
      },
      { id: 'c2', nodeId: 'f1', nodeName: '动态页', text: '旧评论', x: 1, y: 2 },
    ],
  })
  assert.equal(doc.comments[0].htmlSelector, 'main:nth-child(1) > button:nth-child(1)')
  assert.equal('htmlSelector' in doc.comments[1], false)
})
