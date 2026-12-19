import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const source = await readFile(path.join(here, '..', 'client.js'), 'utf8')
let captured = null
globalThis.window = { __ModuleLoader__: { load(spec) { captured = spec } } }
globalThis.localStorage = { getItem: () => null, setItem: () => {} }
globalThis.document = {}
new Function(source)()
const mod = captured.factory(() => ({}))
const { EditorStore } = mod.__test

function makeDoc() {
  const rect = (id, x, y, w = 100, h = 40) => ({
    id, type: 'rect', name: id, x, y, w, h, rotation: 0, opacity: 1, visible: true, locked: false,
  })
  const doc = {
    schema: 2, version: 3, title: 'T', canvas: { background: '#eef0f3' },
    pages: [{ id: 'p1', name: 'Page 1', nodes: [] }], activePageId: 'p1',
    nodes: [{
      id: 'f1', type: 'frame', name: 'F', x: 0, y: 0, w: 390, h: 844,
      rotation: 0, opacity: 1, visible: true, locked: false, fill: '#fff', radius: 12, clip: true,
      children: [
        rect('a', 10, 20),
        rect('b', 30, 40),
        {
          id: 'g1', type: 'group', name: 'G', x: 50, y: 60, w: 120, h: 80,
          rotation: 0, opacity: 1, visible: true, locked: false,
          children: [rect('c', 0, 0), rect('d', 20, 30)],
        },
      ],
    }],
    comments: [],
  }
  doc.pages[0].nodes = doc.nodes
  doc.pages[0].activePageId = 'p1'
  return doc
}

function makeStore(doc = makeDoc()) {
  const store = new EditorStore('s1')
  store.scheduleSave = () => {}
  store.toast = () => {}
  store.patch({ doc, status: 'ready' })
  return store
}

function findById(nodes, id) {
  for (const node of nodes) {
    if (node.id === id) return node
    if (node.children) {
      const found = findById(node.children, id)
      if (found) return found
    }
  }
  return null
}

test('grouping siblings still works and names the group by count', () => {
  const store = makeStore()
  store.patch({ selection: ['a', 'b'] })
  store.groupSelection()
  const group = findById(store.state.doc.nodes, store.state.selection[0])
  assert.ok(group && group.type === 'group')
  assert.deepEqual(group.children.map((n) => n.id), ['a', 'b'])
  assert.equal(group.name, '组合 2')
  assert.equal(group.x, 10)
  assert.equal(group.y, 20)
  assert.equal(group.children[0].x, 0)
  assert.equal(group.children[1].x, 20)
})

test('grouping works across different parent levels (converts to absolute coordinates)', () => {
  const store = makeStore()
  // a is a child of the frame, c lives inside group g1
  store.patch({ selection: ['a', 'c'] })
  store.groupSelection()
  const group = findById(store.state.doc.nodes, store.state.selection[0])
  assert.ok(group && group.type === 'group')
  assert.equal(group.children.length, 2)
  assert.deepEqual(group.children.map((n) => n.id).sort(), ['a', 'c'])
  // absolute position must be preserved: a was at (10,20), c at (50,60)
  assert.equal(group.x, 10)
  assert.equal(group.y, 20)
  const a = group.children.find((n) => n.id === 'a')
  const c = group.children.find((n) => n.id === 'c')
  assert.equal(a.x, 0)
  assert.equal(a.y, 0)
  assert.equal(c.x, 40)
  assert.equal(c.y, 40)
  assert.equal(findById(store.state.doc.nodes, 'g1').children.some((n) => n.id === 'c'), false)
})

test('grouping a container and its own child only moves the outer one', () => {
  const store = makeStore()
  store.patch({ selection: ['g1', 'c'] })
  store.groupSelection()
  // only one top-level layer remains => same as before, nothing is lost
  const g = findById(store.state.doc.nodes, 'g1')
  assert.ok(g && g.type === 'group')
  assert.ok(findById(store.state.doc.nodes, 'c'))
})

test('topGroupAncestorOf finds the outermost group around a node', () => {
  const store = makeStore()
  const inner = findById(store.state.doc.nodes, 'g1')
  inner.children.push({
    id: 'g2', type: 'group', name: 'G2', x: 0, y: 0, w: 50, h: 50,
    rotation: 0, opacity: 1, visible: true, locked: false,
    children: [{ id: 'e', type: 'rect', name: 'e', x: 0, y: 0, w: 20, h: 20, rotation: 0, opacity: 1, visible: true, locked: false }],
  })
  assert.equal(store.topGroupAncestorOf('e').id, 'g1')
  assert.equal(store.topGroupAncestorOf('c').id, 'g1')
  assert.equal(store.topGroupAncestorOf('a'), null)
})

test('artboardDoc keeps a single frame only', () => {
  const store = makeStore()
  store.state.doc.nodes.push({
    id: 'f2', type: 'frame', name: 'Second', x: 500, y: 0, w: 390, h: 844,
    rotation: 0, opacity: 1, visible: true, locked: false, fill: '#fff', radius: 0, clip: true, children: [],
  })
  const sub = store.artboardDoc('f2')
  assert.equal(sub.nodes.length, 1)
  assert.equal(sub.nodes[0].id, 'f2')
  assert.equal(sub.pages.length, 1)
  assert.equal(sub.pages[0].nodes.length, 1)
  assert.equal(store.state.doc.nodes.length, 2)
})

test('new text layers pick up the stored default font', () => {
  const store = makeStore()
  store.setDefaultFont('"Noto Sans SC", sans-serif')
  assert.equal(store.state.defaultFont, '"Noto Sans SC", sans-serif')
  let added = null
  store.commit = (mutator) => { mutator(store.state.doc) }
  store.commit(() => {})
  // call addShape with a patched commit that keeps the state doc for convenience
  const originalCommit = EditorStore.prototype.commit
  store.commit = (mutator) => {
    mutator(store.state.doc)
    store.patch({ editSeq: store.state.editSeq + 1 })
  }
  store.addShape('text', { x: 100, y: 100 })
  const id = store.state.selection[0]
  added = findById(store.state.doc.nodes, id)
  assert.ok(added)
  assert.equal(added.type, 'text')
  assert.equal(added.fontFamily, '"Noto Sans SC", sans-serif')
  // a rect is not affected
  store.addShape('rect', { x: 100, y: 100 })
  const second = findById(store.state.doc.nodes, store.state.selection[0])
  assert.equal(second.type, 'rect')
  assert.equal(second.fontFamily, undefined)
})

test('comment tool places a draft at the clicked point, targets the component and its parent', () => {
  const store = makeStore()
  store.toggleCommentPick()
  assert.equal(store.state.tool, 'comment')
  // c lives inside group g1 at absolute (50,60); the point is inside c
  store.startComment({ x: 60, y: 70 })
  assert.equal(store.state.commentDraft.nodeId, 'c')
  assert.equal(store.state.commentDraft.parentId, 'g1')
  assert.equal(store.state.commentDraft.parentName, 'G')
  store.patch({ commentText: '把按钮改成品牌色' })
  store.saveComment()
  const queue = store.pageComments()
  assert.equal(queue.length, 1)
  assert.equal(queue[0].text, '把按钮改成品牌色')
  assert.equal(queue[0].nodeId, 'c')
  assert.equal(queue[0].parentId, 'g1')
})

test('queue button adds the current draft and rejects empty text', () => {
  const store = makeStore()
  store.patch({ askDraft: '' })
  store.queueRequest()
  assert.equal(store.pageComments().length, 0)
  store.patch({ askDraft: '整体颜色再亮一点' })
  store.queueRequest()
  assert.equal(store.pageComments().length, 1)
  assert.equal(store.pageComments()[0].nodeId, '')
})

test('changing the default font also updates text layers that use the default font', () => {
  const store = makeStore()
  store.commit = (mutator) => {
    mutator(store.state.doc)
    store.patch({ editSeq: store.state.editSeq + 1 })
  }
  // a text layer with fontFamily '' = uses the default font
  store.addShape('text', { x: 10, y: 10 })
  const id = store.state.selection[0]
  let text = findById(store.state.doc.nodes, id)
  assert.equal(text.fontFamily || '', '')
  store.setDefaultFont('Arial, sans-serif')
  text = findById(store.state.doc.nodes, id)
  assert.equal(text.fontFamily, 'Arial, sans-serif')
  store.setDefaultFont('Georgia, serif')
  text = findById(store.state.doc.nodes, id)
  assert.equal(text.fontFamily, 'Georgia, serif')
})

test('fast draft mode is on by default and respects a stored off preference', () => {
  const store = makeStore()
  assert.equal(store.state.fastMode, true)
  const prompt = store.fastDraftPrompt('帮我改标题')
  assert.match(prompt, /^帮我改标题\n\n/)
  assert.match(prompt, /请尽快出稿，减少思考轮数，不要长且反复地考虑问题，限制思考轮数为3，若已经重复思考3回请完成该思考轮数后直接开始执行，不必继续纠结。/)
  store.setFastMode(false)
  assert.equal(store.state.fastMode, false)
  assert.equal(store.fastDraftPrompt('帮我改标题'), '帮我改标题')

  const previous = globalThis.localStorage
  globalThis.localStorage = { getItem: (key) => key === 'dsh.designer.fastMode' ? '0' : null, setItem: () => {} }
  try {
    const explicitlyOff = new EditorStore('s1')
    assert.equal(explicitlyOff.state.fastMode, false)
    assert.equal(explicitlyOff.fastDraftPrompt('帮我改标题'), '帮我改标题')
  } finally {
    globalThis.localStorage = previous
  }
})

test('selection sidebar shortcut opens the requested panel', () => {
  const store = makeStore()
  store.openPanel('layers')
  assert.equal(store.state.panelOpen, true)
  assert.equal(store.state.panelTab, 'layers')
  store.openPanel('properties')
  assert.equal(store.state.panelTab, 'properties')
  assert.equal(store.state.panelOpen, true)
})

test('selecting layers sets the drill scope and Escape walks back up', () => {
  const store = makeStore()
  store.setSelection(['f1'])
  assert.equal(store.state.scopeId, 'f1')
  store.setSelection(['g1'])
  assert.equal(store.state.scopeId, 'g1')
  store.setSelection(['c'])
  assert.equal(store.state.scopeId, 'g1')
  // Escape selects the container in scope...
  store.escapeSelection()
  assert.deepEqual(store.state.selection, ['g1'])
  assert.equal(store.state.scopeId, 'g1')
  // ...and the next Escape leaves it one level up
  store.escapeSelection()
  assert.deepEqual(store.state.selection, ['f1'])
  assert.equal(store.state.scopeId, 'f1')
  store.escapeSelection()
  assert.deepEqual(store.state.selection, [])
  assert.equal(store.state.scopeId, null)
})

test('the multi-selection comment button makes one shared question for all selected layers', async () => {
  const store = makeStore()
  store.patch({ selection: ['a', 'b'], scopeId: 'f1', tool: 'select' })
  store.toggleCommentPick()
  const draft = store.state.commentDraft
  assert.ok(draft)
  assert.equal(store.state.tool, 'select')
  assert.deepEqual(draft.targets.map((target) => target.nodeId), ['a', 'b'])
  assert.deepEqual(draft.targets.map((target) => target.parentName), ['F', 'F'])
  assert.equal(draft.x, 70)
  assert.equal(draft.y, 50)
  store.patch({ commentText: '这两块一起改成更亮的颜色' })
  store.saveComment()
  const saved = store.pageComments()[0]
  assert.equal(saved.targets.length, 2)
  assert.equal(saved.nodeId, 'a')
  assert.equal(saved.nodeName, 'a、b')
  assert.equal(saved.text, '这两块一起改成更亮的颜色')

  const previousFetch = globalThis.fetch
  let sent = null
  globalThis.fetch = async (url, init) => {
    sent = { url, body: JSON.parse(init.body) }
    return { ok: true, text: async () => '{"ok":true}' }
  }
  try {
    await store.sendComments()
  } finally {
    globalThis.fetch = previousFetch
  }
  assert.equal(sent.body.comments[0].targets.length, 2)
  assert.deepEqual(sent.body.comments[0].targets.map((target) => target.nodeId), ['a', 'b'])
})

test('polygon clicks inside a frame create an editable rounded path', () => {
  const store = makeStore()
  store.patch({ tool: 'polygon' })
  store.addPathPoint('polygon', { x: 30, y: 30 })
  store.addPathPoint('polygon', { x: 130, y: 30 })
  store.addPathPoint('polygon', { x: 110, y: 80 })
  assert.equal(store.state.pathDraft.points.length, 3)
  assert.equal(store.state.pathDraft.parentId, 'f1')
  store.finishPath(true)
  assert.equal(store.state.pathDraft, null)
  assert.equal(store.state.tool, 'select')
  const path = findById(store.state.doc.nodes, store.state.selection[0])
  assert.ok(path)
  assert.equal(path.type, 'path')
  assert.equal(path.parentId, undefined)
  assert.equal(path.w, 100)
  assert.equal(path.h, 50)
  assert.equal(path.closed, true)
  assert.deepEqual(path.points.map((point) => [point.x, point.y]), [[0, 0], [1, 0], [0.8, 1]])
  assert.ok(store.state.doc.nodes[0].children.some((node) => node.id === path.id))
})

test('pen drag stores curve handles and a short polygon draft is cancelled', () => {
  const store = makeStore()
  const handlers = {}
  const previousWindow = globalThis.window
  globalThis.window = {
    ...previousWindow,
    addEventListener: (type, handler) => { handlers[type] = handler },
    removeEventListener: (type) => { delete handlers[type] },
  }
  try {
    store.setTool('pen')
    store.beginPathPoint({ clientX: 10, clientY: 20 }, 'pen', { x: 20, y: 20 })
    store.handlePointerMove({ clientX: 50, clientY: 50 })
    store.handlePointerUp()
    store.addPathPoint('pen', { x: 120, y: 90 })
    store.finishPath(false)
    const path = findById(store.state.doc.nodes, store.state.selection[0])
    assert.equal(path.type, 'path')
    assert.equal(path.closed, false)
    assert.equal(path.fill, 'transparent')
    assert.equal(path.stroke, '#1f2328')
    assert.equal(path.w, 140)
    assert.equal(path.h, 100)
    assert.ok(Math.abs(path.points[0].outX - 40 / 140) < 1e-9)
    assert.ok(Math.abs(path.points[0].outY - 30 / 100) < 1e-9)
    assert.equal(path.points[0].inX, -path.points[0].outX)
  } finally {
    globalThis.window = previousWindow
  }
  store.patch({ tool: 'polygon' })
  store.addPathPoint('polygon', { x: 10, y: 10 })
  store.addPathPoint('polygon', { x: 50, y: 10 })
  const before = store.state.doc.nodes[0].children.length
  store.finishPath(true)
  assert.equal(store.state.pathDraft, null)
  assert.equal(store.state.doc.nodes[0].children.length, before)
})

test('loading a document from a newer plugin enters the update-required state', async () => {
  const previousFetch = globalThis.fetch
  globalThis.fetch = async () => ({
    ok: false,
    status: 400,
    text: async () => JSON.stringify({
      ok: false,
      code: 'update-required',
      message: 'this design file needs a newer Syskuku Designer for DSH',
    }),
  })
  try {
    const store = new EditorStore('s1')
    await store.load()
    assert.equal(store.state.status, 'error')
    assert.equal(store.state.updateRequired, true)
    assert.match(store.state.error, /newer/i)
  } finally {
    globalThis.fetch = previousFetch
  }
})

test('panel buttons toggle the same panel closed and switch between panels', () => {
  const store = makeStore()
  assert.equal(store.state.panelOpen, false)
  store.togglePanel('layers')
  assert.equal(store.state.panelOpen, true)
  assert.equal(store.state.panelTab, 'layers')
  store.togglePanel('layers')
  assert.equal(store.state.panelOpen, false)
  store.togglePanel('layers')
  store.togglePanel('properties')
  assert.equal(store.state.panelOpen, true)
  assert.equal(store.state.panelTab, 'properties')
  store.togglePanel('properties')
  assert.equal(store.state.panelOpen, false)
  assert.doesNotMatch(source, /onClick:\s*\(\)\s*=>\s*store\.openPanel\(/)
  assert.match(source, /isFullscreen:\s*\(\)\s*=>\s*ctx\.sidebarRight\.isFullscreen\(\)/)
  assert.match(source, /if \(ctx\.sidebarRight\.isFullscreen\(\)\) ctx\.sidebarRight\.exitFullscreen\(\)/)
})

test('accent foreground and select menus follow the dark theme tokens', () => {
  assert.match(source, /--ds-on-accent:\s*var\(--dsw-alias-label-primary-foreground\)/)
  assert.doesNotMatch(source, /background: var\(--ds-accent\); color: #fff/)
  assert.doesNotMatch(source, /\.dsh-ds-root \.dsh-ds-send \{ color: #fff; \}/)
  assert.match(source, /select\.dsh-ds-input option[\s\S]{0,220}background: var\(--ds-panel\);[\s\S]{0,60}color: var\(--ds-text\);/)
})

test('the injected fullscreen action enters and exits on repeated calls', () => {
  let fullscreen = false
  let registered = null
  const openedTabs = []
  const ctx = {
    effect: (callback) => callback(),
    locale: {
      register: () => () => {},
      bind: () => (key) => key,
      getLocale: () => ({ active: 'zh' }),
    },
    sidebarRightTabs: { register: () => () => {} },
    slots: {
      inject: (_name, callback) => { callback(); return () => {} },
      register: (definition) => {
        if (definition.name === 'sidebar.right.pane.tab') registered = definition
        return () => {}
      },
    },
    sidebarRight: {
      isFullscreen: () => fullscreen,
      enterFullscreen: () => { fullscreen = true },
      exitFullscreen: () => { fullscreen = false },
      openTab: (...args) => { openedTabs.push(args) },
      openTabIn: (...args) => { openedTabs.push(args) },
    },
  }
  mod.apply(ctx)
  const props = registered.inject('s1')
  assert.equal(props.isFullscreen(), false)
  props.toggleFullscreen()
  assert.equal(props.isFullscreen(), true)
  props.toggleFullscreen()
  assert.equal(props.isFullscreen(), false)
  assert.equal(props.openPreview('http://127.0.0.1:4321/preview/token/'), true)
  assert.deepEqual(openedTabs, [['browser', { params: { url: 'http://127.0.0.1:4321/preview/token/' } }]])
  delete ctx.sidebarRight.openTab
  assert.equal(props.openPreview('http://127.0.0.1:4321/preview/token/'), true)
  assert.deepEqual(openedTabs[1], ['s1', 'browser', { params: { url: 'http://127.0.0.1:4321/preview/token/' } }])
})

test('live preview starts a local service and publishes document changes', async () => {
  const store = makeStore()
  store.locale = 'zh'
  const previousFetch = globalThis.fetch
  const requests = []
  let opened = null
  globalThis.fetch = async (url, init) => {
    const request = { url, method: init.method, body: JSON.parse(init.body) }
    requests.push(request)
    if (url.endsWith('/preview/start')) {
      return { ok: true, text: async () => JSON.stringify({ ok: true, url: 'http://127.0.0.1:4321/preview/token/' }) }
    }
    return { ok: true, text: async () => '{"ok":true}' }
  }
  store.openPreview = (url) => { opened = url; return true }
  try {
    await store.previewHtml()
    assert.equal(opened, 'http://127.0.0.1:4321/preview/token/')
    const start = requests[0]
    assert.equal(start.url, '/dsh-designer/preview/start')
    assert.equal(start.method, 'POST')
    assert.equal(start.body.sessionId, 's1')
    assert.equal(start.body.snapshot.title, 'T')
    assert.equal(start.body.snapshot.pages.length, 1)
    assert.equal(start.body.snapshot.pages[0].name, 'Page 1')
    assert.equal(start.body.snapshot.pages[0].artboards.length, 1)
    const artboard = start.body.snapshot.pages[0].artboards[0]
    assert.equal(artboard.id, 'f1')
    assert.equal(artboard.name, 'F')
    assert.equal(artboard.w, 390)
    assert.equal(artboard.h, 844)
    assert.match(artboard.html, /<!doctype html|<html/i)

    const nextDoc = JSON.parse(JSON.stringify(store.state.doc))
    nextDoc.nodes[0].name = 'F2'
    nextDoc.nodes[0].w = 500
    store.patch({ doc: nextDoc })
    await store.pushPreview()
    assert.equal(requests.length, 2)
    const publish = requests[1]
    assert.equal(publish.url, '/dsh-designer/preview/publish')
    assert.equal(publish.method, 'POST')
    assert.equal(publish.body.sessionId, 's1')
    assert.equal(publish.body.snapshot.pages[0].artboards[0].name, 'F2')
    assert.equal(publish.body.snapshot.pages[0].artboards[0].w, 500)
    await store.pushPreview()
    assert.equal(requests.length, 2)
  } finally {
    store.dispose()
    globalThis.fetch = previousFetch
  }
})

test('dynamic mode is opt-in and playFrame runs its HTML as a standalone live browser view', async () => {
  const store = makeStore()
  store.locale = 'zh'
  const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
  const previousFetch = globalThis.fetch
  const requests = []
  let opened = null
  try {
    assert.equal(store.state.screenMode, 'general')
    store.addFrame('mobile')
    await pause(35)
    const plain = store.state.doc.nodes.at(-1)
    assert.equal(plain.type, 'frame')
    assert.equal('mode' in plain, false)
    assert.equal('html' in plain, false)
    assert.equal(plain.autoHeight, true)
    assert.equal(plain.minHeight, 844)

    store.patch({ screenMode: 'html' })
    store.addFrame('tablet')
    await pause(35)
    const frame = store.state.doc.nodes.at(-1)
    assert.equal(frame.mode, 'html')
    assert.equal(frame.w, 768)
    assert.equal(frame.h, 1024)
    assert.equal(frame.autoHeight, false)
    assert.equal(frame.minHeight, 0)
    assert.deepEqual(frame.children, [])
    assert.match(frame.html, /^<!doctype html>/)

    const snapshot = store.buildPreviewSnapshot()
    assert.equal(snapshot.pages[0].artboards.at(-1).html, frame.html)

    globalThis.fetch = async (url, init) => {
      const request = { url, method: init.method, body: JSON.parse(init.body) }
      requests.push(request)
      if (url.endsWith('/preview/start')) {
        return { ok: true, text: async () => JSON.stringify({ ok: true, url: 'http://127.0.0.1:4321/preview/token/' }) }
      }
      return { ok: true, text: async () => '{"ok":true}' }
    }
    store.openPreview = (value) => { opened = value; return true }

    await store.playFrame(frame.id)
    assert.equal(opened, 'http://127.0.0.1:4321/preview/token/board/' + encodeURIComponent(frame.id))
    assert.equal(requests[0].url, '/dsh-designer/preview/start')
    assert.equal(requests[0].body.snapshot.pages.length, 1)
    assert.equal(requests[0].body.snapshot.pages[0].artboards.length, 1)
    assert.equal(requests[0].body.snapshot.pages[0].artboards[0].html, frame.html)

    const next = JSON.parse(JSON.stringify(store.state.doc))
    const target = next.nodes.find((node) => node.id === frame.id)
    const updatedHtml = '<!doctype html><html><body><button onclick="this.textContent=\'已点击\'">点我</button></body></html>'
    target.html = updatedHtml
    store.patch({ doc: next })
    await store.pushPreview()
    assert.equal(requests.length, 2)
    assert.equal(requests[1].url, '/dsh-designer/preview/publish')
    assert.equal(requests[1].body.snapshot.pages[0].artboards.length, 1)
    assert.equal(requests[1].body.snapshot.pages[0].artboards[0].id, frame.id)
    assert.equal(requests[1].body.snapshot.pages[0].artboards[0].html, updatedHtml)
  } finally {
    store.dispose()
    globalThis.fetch = previousFetch
  }
})

test('exportHtml downloads the original interactive HTML for a single dynamic frame', async () => {
  const base = makeDoc()
  const html = '<!doctype html><html><body><button id="go">点我</button><script>document.getElementById("go").onclick=()=>document.title="done"</script></body></html>'
  const dynamic = {
    ...base.nodes[0], id: 'dynamic-frame', name: '动态页', mode: 'html', html,
    children: [], autoHeight: false, minHeight: 0,
  }
  const doc = { ...base, nodes: [dynamic], pages: [{ ...base.pages[0], nodes: [dynamic] }] }
  const store = makeStore(doc)
  const oldDocument = globalThis.document
  const oldCreate = globalThis.URL.createObjectURL
  const oldRevoke = globalThis.URL.revokeObjectURL
  let blob = null
  let anchor = null
  globalThis.document = {
    createElement() {
      anchor = { href: '', download: '', style: {}, click() {}, remove() {} }
      return anchor
    },
    body: { appendChild() {} },
  }
  globalThis.URL.createObjectURL = (value) => { blob = value; return 'blob:dynamic-test' }
  globalThis.URL.revokeObjectURL = () => {}
  try {
    store.exportHtml()
    assert.ok(blob instanceof Blob)
    assert.match(anchor.download, /\.html$/)
    assert.equal(await blob.text(), html)
  } finally {
    store.dispose()
    globalThis.document = oldDocument
    globalThis.URL.createObjectURL = oldCreate
    globalThis.URL.revokeObjectURL = oldRevoke
  }
})

test('dynamic mode renders a static HTML iframe, a play button and a create-mode switch', () => {
  const fakeReact = {
    createElement(type, props, ...children) {
      return {
        type,
        props: { ...(props || {}), children: children.flat(Infinity).filter((item) => item !== null && item !== undefined && item !== false) },
      }
    },
  }
  const ui = captured.factory((name) => (name === 'react' ? fakeReact : {})).__test
  const html = '<!doctype html><html><body><button id="go">点我</button><script>document.title="live"</script></body></html>'
  const frame = {
    id: 'dynamic-1', type: 'frame', name: '动态页', x: 0, y: 0, w: 390, h: 844,
    visible: true, locked: false, opacity: 1, rotation: 0, children: [], mode: 'html', html,
  }
  const nodes = []
  const collect = (node) => {
    if (!node || typeof node !== 'object') return
    nodes.push(node)
    if (Array.isArray(node.props && node.props.children)) node.props.children.forEach(collect)
  }

  const tree = ui.NodeView({
    store: { beginNodeDrag() {}, startTextEdit() {} },
    state: { zoom: 1, tool: 'select' },
    node: frame,
    absMap: { [frame.id]: { x: 0, y: 0, w: 390, h: 844 } },
  })
  collect(tree)
  const iframe = nodes.find((node) => node.type === 'iframe')
  assert.ok(iframe, 'dynamic frame renders an iframe')
  assert.ok(iframe.props.srcDoc.endsWith(html))
  assert.match(iframe.props.srcDoc, /Content-Security-Policy/)
  assert.equal(iframe.props.sandbox, 'allow-same-origin')
  assert.equal(iframe.props.style.pointerEvents, 'auto', 'HTML hit-testing needs pointer events inside the iframe')
  assert.ok(nodes.some((node) => node.props?.style?.zIndex === 1 && typeof node.props.onPointerDown === 'function'), 'the editor overlay intercepts clicks above the iframe')
  assert.equal(nodes.some((node) => node.props && node.props.style && node.props.style.position === 'absolute' && node.props.style.left === undefined), true)
  assert.match(JSON.stringify(tree), /动态页 · HTML/)

  const patches = []
  const store = {
    addFrame() {},
    patch(value) { patches.push(value) },
    playFrame(id) { this.played = id },
  }
  const emptyTree = ui.EmptyState({ store, state: { screenMode: 'general' }, t: (key) => key })
  const emptyCard = emptyTree.props.children[0]
  const sequence = emptyCard.props.children
  const presetsAt = sequence.findIndex((node) => node && node.props && node.props.className === 'dsh-ds-presets')
  const switchAt = sequence.findIndex((node) => node && node.type === ui.ScreenModeSwitch)
  assert.ok(presetsAt >= 0)
  assert.equal(switchAt, presetsAt + 1, 'mode switch sits below the artboard size choices')
  assert.ok((source.match(/h\(ScreenModeSwitch, \{ store, state: state, t \}\)/g) || []).length + (source.match(/h\(ScreenModeSwitch, \{ store, state, t \}\)/g) || []).length >= 2)

  nodes.length = 0
  const menu = ui.FrameExportMenu({
    store, state: { zoom: 1, frameExportId: null }, frame, abs: { x: 0, y: 0, w: 390, h: 844 }, t: (key) => key,
  })
  collect(menu)
  const actions = nodes.find((node) => node.props && node.props.className === 'dsh-ds-frame-actions')
  assert.ok(actions)
  const buttons = actions.props.children.filter((node) => node.type === 'button')
  assert.deepEqual(buttons.map((node) => node.props.className), ['dsh-ds-frame-play-btn', 'dsh-ds-frame-export-btn'])
  let stopped = 0
  buttons[0].props.onClick({ stopPropagation() { stopped += 1 } })
  assert.equal(stopped, 1)
  assert.equal(store.played, frame.id)
  assert.deepEqual(patches, [{ frameExportId: null }])
})

test('an HTML element selection becomes a real comment with its selector and is sent to the AI', async () => {
  const base = makeDoc()
  const frame = {
    ...base.nodes[0], id: 'f1', name: '动态页', mode: 'html', html: '<!doctype html><main><button>点我</button></main>',
    children: [], autoHeight: false, minHeight: 0,
  }
  const doc = { ...base, nodes: [frame], pages: [{ ...base.pages[0], nodes: [frame] }], comments: [] }
  const store = makeStore(doc)
  const selector = 'main:nth-child(1) > button:nth-child(1)'
  store.setSelection(['f1'])
  store.patch({
    screenMode: 'html',
    htmlTarget: { frameId: 'f1', selector, box: { left: 10, top: 20, width: 100, height: 40 } },
  })
  store.toggleCommentPick()
  assert.equal(store.state.commentDraft.htmlSelector, selector)
  assert.equal(store.state.commentDraft.nodeId, 'f1')
  assert.equal(store.state.commentDraft.x, 60)
  assert.equal(store.state.commentDraft.y, 40)
  assert.equal(store.state.commentPick, false)
  assert.equal(store.state.tool, 'select')

  store.patch({ commentText: '让按钮更明显' })
  store.saveComment()
  const saved = store.state.doc.comments.at(-1)
  assert.equal(saved.htmlSelector, selector)
  assert.equal(saved.nodeId, 'f1')

  const previousFetch = globalThis.fetch
  let called = null
  globalThis.fetch = async (url, init) => {
    called = { url, method: init.method, body: JSON.parse(init.body) }
    if (String(url).endsWith('/doc')) {
      return { ok: true, text: async () => JSON.stringify({ ok: true, doc: store.state.doc, version: store.state.version, baseVersion: store.state.version }) }
    }
    return { ok: true, text: async () => '{"ok":true}' }
  }
  try {
    await store.sendComments()
    assert.equal(called.url, '/dsh-designer/ask')
    assert.equal(called.body.comments[0].htmlSelector, selector)
    called = null
    store.patch({ askDraft: '把按钮改成主色' })
    await store.ask()
    assert.equal(called.url, '/dsh-designer/ask')
    assert.match(called.body.prompt, /HTML 元素定位：main:nth-child\(1\) > button:nth-child\(1\)/)
    assert.equal(called.body.comments[0].htmlSelector, selector, 'the Ask AI input must also send the queued element comment selector')
  } finally {
    globalThis.fetch = previousFetch
    store.dispose()
  }
})

test('HTML element selection moves the border and floating bar to the element and exposes only AI actions', () => {
  const base = makeDoc()
  const frame = {
    ...base.nodes[0], id: 'f1', name: '动态页', mode: 'html', x: 40, y: 30,
    html: '<!doctype html><html><body><main><button>点我</button></main></body></html>',
    children: [], autoHeight: false, minHeight: 0,
  }
  const doc = { ...base, nodes: [frame], pages: [{ ...base.pages[0], nodes: [frame] }], comments: [] }
  const fakeReact = {
    createElement(type, props, ...children) {
      return {
        type,
        props: { ...(props || {}), children: children.flat(Infinity).filter((item) => item !== null && item !== undefined && item !== false) },
      }
    },
  }
  const ui = captured.factory((name) => (name === 'react' ? fakeReact : {})).__test
  const calls = []
  const store = {
    patch(value) { calls.push(['patch', value]) },
    toggleCommentPick() { calls.push(['comment']) },
  }
  const selector = 'body:nth-child(1) > main:nth-child(1) > button:nth-child(2)'
  const target = { frameId: 'f1', selector, box: { left: 105, top: 140, width: 180, height: 48 } }
  const state = { zoom: 2, selection: ['f1'], doc, htmlTarget: target, tool: 'select' }
  const absMap = { f1: { x: 40, y: 30, w: 390, h: 844 } }
  const nodes = []
  const collect = (node) => {
    if (!node || typeof node !== 'object') return
    nodes.push(node)
    if (Array.isArray(node.props && node.props.children)) node.props.children.forEach(collect)
  }

  let tree = ui.SelectionOverlay({ store, state, absMap, t: (key) => key })
  collect(tree)
  const box = nodes.find((node) => node.props && node.props.className === 'dsh-ds-sel')
  assert.equal(box.props.style.left, 145, 'border follows the element inside the artboard, not the artboard edge')
  assert.equal(box.props.style.top, 170)
  assert.equal(box.props.style.width, 180)
  assert.equal(box.props.style.height, 48)
  assert.equal(nodes.filter((node) => String(node.props && node.props.className || '').startsWith('dsh-ds-handle ')).length, 0, 'inner HTML elements do not expose artboard resize handles')

  const bar = nodes.find((node) => String(node.props && node.props.className || '').startsWith('dsh-ds-selection-bar '))
  assert.ok(bar, 'a floating bar is drawn for the selected HTML element')
  assert.match(bar.props.className, /html-element/)
  assert.equal(bar.props.style.left, 145)
  assert.equal(bar.props.style.top, 165)
  const buttons = bar.props.children.filter((node) => node.type === 'button')
  assert.deepEqual(buttons.map((node) => node.props.title), ['askHtmlElement', 'comment', 'selectWholeArtboard'])
  const ask = buttons.find((node) => node.props.title === 'askHtmlElement')
  const comment = buttons.find((node) => node.props.title === 'comment')
  const whole = buttons.find((node) => node.props.title === 'selectWholeArtboard')
  ask.props.onClick()
  assert.deepEqual(calls.at(-1), ['patch', { askOpen: true }])
  comment.props.onClick()
  assert.deepEqual(calls.at(-1), ['comment'])
  whole.props.onClick()
  assert.deepEqual(calls.at(-1), ['patch', { htmlTarget: null }])
  const name = nodes.find((node) => node.props && node.props.className === 'dsh-ds-selection-bar-name')
  assert.match(JSON.stringify(name), /htmlElement/)
  assert.match(JSON.stringify(name), /<button>/)

  nodes.length = 0
  tree = ui.SelectionOverlay({ store, state: { ...state, htmlTarget: null }, absMap, t: (key) => key })
  collect(tree)
  const wholeBox = nodes.find((node) => node.props && node.props.className === 'dsh-ds-sel')
  assert.equal(wholeBox.props.style.left, 40)
  assert.equal(wholeBox.props.style.top, 30)
  assert.equal(wholeBox.props.style.width, 390)
  assert.equal(nodes.filter((node) => String(node.props && node.props.className || '').startsWith('dsh-ds-handle ')).length, 8)
})

test('Esc backs out of an HTML element to its artboard and ordinary selection clears a stale HTML target', () => {
  const base = makeDoc()
  const frame = {
    ...base.nodes[0], id: 'f1', name: '动态页', mode: 'html',
    html: '<!doctype html><main><button>点我</button></main>', children: [], autoHeight: false, minHeight: 0,
  }
  const doc = { ...base, nodes: [frame], pages: [{ ...base.pages[0], nodes: [frame] }], comments: [] }
  const store = makeStore(doc)
  const target = { frameId: 'f1', selector: 'main:nth-child(1) > button:nth-child(1)', box: { left: 10, top: 20, width: 80, height: 32 } }
  store.setSelection(['f1'])
  store.patch({ htmlTarget: target })
  store.escapeSelection()
  assert.equal(store.state.htmlTarget, null)
  assert.deepEqual(store.state.selection, ['f1'])
  store.escapeSelection()
  assert.deepEqual(store.state.selection, [])
  store.setSelection(['f1'])
  store.patch({ htmlTarget: target })
  store.setSelection(['f1'])
  assert.equal(store.state.htmlTarget, null, 'picking a layer again starts from the layer, not an old DOM element')
  store.dispose()
})

test('Ask AI shows the selected HTML element context before sending', () => {
  const base = makeDoc()
  const frame = {
    ...base.nodes[0], id: 'f1', name: '动态页', mode: 'html',
    html: '<!doctype html><main><button>点我</button></main>', children: [], autoHeight: false, minHeight: 0,
  }
  const doc = { ...base, nodes: [frame], pages: [{ ...base.pages[0], nodes: [frame] }], comments: [] }
  const fakeReact = {
    createElement(type, props, ...children) {
      return {
        type,
        props: { ...(props || {}), children: children.flat(Infinity).filter((item) => item !== null && item !== undefined && item !== false) },
      }
    },
    useRef: () => ({ current: null }),
    useEffect() {},
  }
  const ui = captured.factory((name) => (name === 'react' ? fakeReact : {})).__test
  const selector = 'main:nth-child(1) > button:nth-child(1)'
  const state = {
    zoom: 2, selection: ['f1'], doc, askOpen: true, askDraft: '', askSending: false, commentPick: false,
    htmlTarget: { frameId: 'f1', selector, box: { left: 10, top: 20, width: 80, height: 32 } },
  }
  const store = { pageComments: () => [], patch() {}, toggleCommentPick() {}, queueRequest() {}, ask() {} }
  const nodes = []
  const collect = (node) => {
    if (!node || typeof node !== 'object') return
    nodes.push(node)
    if (Array.isArray(node.props && node.props.children)) node.props.children.forEach(collect)
  }
  collect(ui.AskBar({ store, state, t: (key) => key }))
  const context = nodes.find((node) => node.props && node.props.className === 'dsh-ds-ask-htmlcontext')
  assert.ok(context, 'the open Ask AI box shows which HTML element the prompt applies to')
  assert.match(JSON.stringify(context), /<button>/)
  assert.ok(JSON.stringify(context).includes(selector))
  const input = nodes.find((node) => node.props && node.props.className === 'dsh-ds-ask-input')
  assert.equal(input.props.title, 'askHtmlContext')
})

test('workbench and frame player keep independent preview sessions', async () => {
  const base = makeDoc()
  const dynamic = {
    ...base.nodes[0], id: 'dyn-a', name: '动态 A', mode: 'html', html: '<!doctype html><h1>A</h1>',
    children: [], autoHeight: false, minHeight: 0,
  }
  const other = {
    ...dynamic, id: 'dyn-b', name: '动态 B', w: 320, h: 480, html: '<!doctype html><h1>B</h1>',
  }
  const doc = { ...base, nodes: [dynamic, other], pages: [{ ...base.pages[0], nodes: [dynamic, other] }] }
  const store = makeStore(doc)
  store.locale = 'zh'
  const previousFetch = globalThis.fetch
  const requests = []
  const opened = []
  globalThis.fetch = async (url, init) => {
    const body = JSON.parse(init.body)
    requests.push({ url, body })
    if (url.endsWith('/preview/start')) {
      const token = body.previewId === 'workbench' ? 'workbench-token' : 'play-token'
      return { ok: true, text: async () => JSON.stringify({ ok: true, url: `http://127.0.0.1:4321/preview/${token}/` }) }
    }
    return { ok: true, text: async () => '{"ok":true}' }
  }
  store.openPreview = (url) => { opened.push(url); return true }
  try {
    await store.previewHtml()
    await store.playFrame(dynamic.id)
    assert.equal(opened[0], 'http://127.0.0.1:4321/preview/workbench-token/')
    assert.equal(opened[1], 'http://127.0.0.1:4321/preview/play-token/board/' + encodeURIComponent(dynamic.id))
    assert.equal(requests[0].body.previewId, 'workbench')
    assert.equal(requests[0].body.snapshot.pages[0].artboards.length, 2)
    assert.equal(requests[1].body.previewId, 'play:' + dynamic.id)
    assert.equal(requests[1].body.snapshot.pages[0].artboards.length, 1)
    assert.equal(requests[1].body.snapshot.pages[0].artboards[0].id, dynamic.id)

    const next = JSON.parse(JSON.stringify(store.state.doc))
    next.nodes[0].html = '<!doctype html><h1>A2</h1>'
    store.patch({ doc: next })
    await store.pushPreview()
    assert.equal(requests.length, 4)
    const published = requests.slice(2)
    assert.ok(published.every((request) => request.url === '/dsh-designer/preview/publish'))
    assert.equal(published[0].body.previewId, 'workbench')
    assert.equal(published[0].body.snapshot.pages[0].artboards.length, 2)
    assert.equal(published[1].body.previewId, 'play:' + dynamic.id)
    assert.equal(published[1].body.snapshot.pages[0].artboards.length, 1)
    assert.equal(published[1].body.snapshot.pages[0].artboards[0].html, '<!doctype html><h1>A2</h1>')
    await store.pushPreview()
    assert.equal(requests.length, 4)
  } finally {
    store.dispose()
    globalThis.fetch = previousFetch
  }
})
