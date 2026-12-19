import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { Readable } from 'node:stream'
import test from 'node:test'
import { apply, compareVersions, GITHUB_REPOSITORY, INSTALL_COMMAND } from '../index.js'
import { DocStore, SCHEMA_VERSION } from '../store.js'

function makeContext(cwd) {
  const captured = { routes: [], tools: [] }
  const cleanups = []
  const followups = []
  const agent = {
    session: { cwd },
    followup(message) { followups.push(message) },
  }
  const ctx = {
    effect(fn) {
      const result = fn()
      if (typeof result === 'function') cleanups.push(result)
      return result
    },
    webServer: {
      register(route) {
        captured.routes.push(route)
        return () => {}
      },
    },
    tools: {
      register(tool) {
        captured.tools.push(tool)
        return () => {}
      },
    },
    agents: { get(id) { return id === 's1' ? agent : undefined } },
    workingDirectory: { get() { return cwd } },
  }
  const dispose = async () => {
    while (cleanups.length) await cleanups.pop()()
  }
  return { ctx, captured, followups, dispose }
}

function request(method, url, body) {
  const req = Readable.from(body === undefined ? [] : [Buffer.from(JSON.stringify(body))])
  req.method = method
  req.url = url
  req.headers = { 'content-type': 'application/json' }
  return req
}

function response() {
  const state = { status: 200, headers: {}, body: undefined }
  const res = {
    get statusCode() { return state.status },
    set statusCode(value) { state.status = value },
    setHeader(name, value) { state.headers[name] = value },
    end(value) {
      state.body = value === undefined ? undefined : JSON.parse(value)
      state.ended = true
    },
  }
  return { res, state }
}

async function call(route, method, url, body) {
  const { res, state } = response()
  await route.handler(request(method, url, body), res)
  return state
}

test('host routes, agent handoff, and designer tool', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'dsh-design-host-'))
  try {
    const cwd = path.join(root, 'workspace')
    const { ctx, captured, followups } = makeContext(cwd)
    apply(ctx, { dataDir: root })
    assert.equal(captured.routes.length, 1)
    assert.equal(captured.tools.length, 1)
    const route = captured.routes[0]
    assert.equal(route.kind, 'prefix')
    assert.equal(route.path, '/dsh-designer')

    let state = await call(route, 'GET', '/dsh-designer/doc?sessionId=s1')
    assert.equal(state.body.ok, true)
    assert.equal(state.body.version, 1)
    assert.equal(state.body.doc.nodes.length, 0)

    const frame = {
      id: 'frame_1', type: 'frame', name: 'Desktop', x: 0, y: 0, w: 800, h: 600,
      fill: '#ffffff', radius: 12, clip: true, children: [],
    }
    state = await call(route, 'PUT', '/dsh-designer/doc', {
      sessionId: 's1', baseVersion: 1, doc: { title: 'T', canvas: { background: '#eef0f3' }, nodes: [frame] },
    })
    assert.equal(state.body.ok, true)
    assert.equal(state.body.version, 2)

    state = await call(route, 'GET', '/dsh-designer/doc?sessionId=s1&since=2')
    assert.equal(state.body.unchanged, true)

    state = await call(route, 'POST', '/dsh-designer/ask', {
      sessionId: 's1', prompt: '把标题改大一点', selectionIds: ['frame_1'],
    })
    assert.equal(state.body.ok, true)
    assert.equal(followups.length, 1)
    assert.equal(followups[0].role, 'user')
    assert.equal(followups[0].source.kind, 'user')
    assert.match(followups[0].content[0].text, /把标题改大一点/)
    assert.match(followups[0].content[0].text, /Desktop/)

    const tool = captured.tools[0]
    assert.equal(tool.parameters.type, 'object')
    assert.deepEqual(tool.parameters.required, ['action'])
    assert.equal(tool.parameters.properties.nodeJson.type, 'string')
    assert.equal(tool.parameters.properties.patchJson.type, 'string')
    assert.equal(tool.parameters.properties.docJson.type, 'string')
    assert.equal(Object.values(tool.parameters.properties).some((parameter) => parameter.type === 'object'), false)
    const exec = { agent: { session: { cwd } } }
    const summary = await tool.execute({ action: 'summary' }, exec)
    assert.equal(summary.version, 2)
    assert.equal(summary.summary.counts.frame, 1)

    const added = await tool.execute({
      action: 'add',
      parentId: 'frame_1',
      nodeJson: JSON.stringify({ type: 'rect', name: 'Card', x: 12, y: 12, w: 100, h: 60, fill: '#ff0000' }),
    }, exec)
    assert.equal(added.version, 3)
    assert.equal(added.node.type, 'rect')

    const second = await tool.execute({ action: 'preset', preset: 'mobile', title: '第二屏' }, exec)
    assert.equal(second.summary.frames.length, 2)
    assert.equal(second.node.name, '第二屏')
    assert.ok(second.node.x > 800)

    const designSystem = await tool.execute({ action: 'designSystem', markdown: '# Design system\n\n## Colors\n' }, exec)
    assert.equal(designSystem.version, second.version + 1)
    const full = await tool.execute({ action: 'get' }, exec)
    assert.match(full.doc.designSystem, /# Design system/)

    followups.length = 0
    state = await call(route, 'POST', '/dsh-designer/ask', {
      sessionId: 's1',
      prompt: '按评论改',
      comments: [
        { nodeId: 'r1', nodeName: '主按钮', parentId: 'frame_1', parentName: 'Desktop', x: 10, y: 20, text: '按钮太暗' },
        { nodeId: '', nodeName: '', x: 30, y: 40, text: '间距太大' },
        { text: '   ' },
      ],
    })
    assert.equal(state.body.ok, true)
    assert.equal(followups.length, 1)
    const sent = followups[0].content[0].text
    assert.match(sent, /设计评论/)
    assert.match(sent, /按钮太暗/)
    assert.match(sent, /组件 主按钮（r1）/)
    assert.match(sent, /父级组件 Desktop（frame_1）/)
    assert.match(sent, /间距太大/)
    assert.doesNotMatch(sent, /^\s*3\./m)
    assert.match(sent, /请遵守 design\.md 的要求/)
    assert.doesNotMatch(sent, /## Colors/)

    followups.length = 0
    state = await call(route, 'POST', '/dsh-designer/ask', {
      sessionId: 's1',
      prompt: '我在设计器里更新了 design.md（设计系统），最新版本见下，请以这版为准。',
      selectionIds: [],
      mode: 'design-system-update',
      designMd: '# 最新设计系统\n\n## Colors\n- primary #ff7429',
    })
    assert.equal(state.body.ok, true)
    assert.equal(followups.length, 1)
    const designSent = followups[0].content[0].text
    assert.match(designSent, /请遵守 design\.md 的要求/)
    assert.doesNotMatch(designSent, /【最新 design\.md】/)
    assert.doesNotMatch(designSent, /primary #ff7429/)

    followups.length = 0
    state = await call(route, 'POST', '/dsh-designer/ask', {
      sessionId: 's1',
      prompt: '请根据我的设计要求和当前画布，生成一份可直接执行的 design.md 设计系统。',
      selectionIds: [],
      mode: 'design-system',
      brief: '- 刚写完还没保存的要求：主色用橙色',
    })
    assert.equal(state.body.ok, true)
    const briefSent = followups[0].content[0].text
    assert.match(briefSent, /刚写完还没保存的要求：主色用橙色/)
    assert.match(briefSent, /请遵守 design\.md 的要求/)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('host exposes Flutter project code through the HTTP route and the designer tool', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'dsh-design-flutter-'))
  try {
    const cwd = path.join(root, 'workspace')
    const { ctx, captured } = makeContext(cwd)
    apply(ctx, { dataDir: root })
    const route = captured.routes[0]
    const tool = captured.tools[0]
    const frame = {
      id: 'screen_1', type: 'frame', name: '首页', x: 0, y: 0, w: 390, h: 844,
      fill: '#ffffff', radius: 16, clip: true, shadow: false, opacity: 1, rotation: 0, visible: true, locked: false,
      children: [
        { id: 'title_1', type: 'text', name: '标题', x: 20, y: 40, w: 350, h: 40, text: '你好 Flutter', fontFamily: '"Noto Sans SC", sans-serif', fontSize: 24, fontWeight: 600, lineHeight: 1.4, color: '#1f2328', align: 'left', valign: 'top', opacity: 1, rotation: 0, visible: true, locked: false },
        { id: 'button_1', type: 'rect', name: '按钮', x: 20, y: 120, w: 200, h: 48, fill: '#ff7429', radius: 12, stroke: '', strokeWidth: 1, shadow: false, opacity: 1, rotation: 0, visible: true, locked: false },
      ],
    }
    let state = await call(route, 'PUT', '/dsh-designer/doc', {
      sessionId: 's1', baseVersion: 1, doc: { title: 'Flutter 示例', canvas: { background: '#eef0f3' }, nodes: [frame] },
    })
    assert.equal(state.body.ok, true)

    state = await call(route, 'POST', '/dsh-designer/flutter', { sessionId: 's1' })
    assert.equal(state.body.ok, true)
    assert.equal(state.body.project.format, 'syskuku-flutter-project')
    assert.equal(state.body.project.artboards[0].className, 'Artboard01')
    const main = state.body.project.files.find((file) => file.path === 'lib/main.dart')
    assert.ok(main && /home: const Artboard01\(\)/.test(main.content))
    const screen = state.body.project.files.find((file) => file.path.endsWith('artboard_01.dart'))
    assert.ok(screen && /fontFamily: 'Noto Sans SC'/.test(screen.content))
    assert.ok(screen && screen.content.includes("'你好 Flutter'"))

    const exec = { agent: { session: { cwd } } }
    const fromTool = await tool.execute({ action: 'flutter', id: 'screen_1' }, exec)
    assert.equal(fromTool.ok, true)
    assert.equal(fromTool.flutter.artboards.length, 1)
    assert.equal(fromTool.version, state.body.version)
    const text = tool.output.render({ action: 'flutter' }, fromTool)[0].text
    assert.match(text, /--- lib\/main\.dart ---/)
    assert.match(text, /class Artboard01 extends StatelessWidget/)
    assert.match(text, /Syskuku Designer for DSH/)

    state = await call(route, 'POST', '/dsh-designer/flutter', { sessionId: 's1', artboardId: 'not-a-frame' })
    assert.equal(state.body.ok, false)
    assert.equal(state.body.code, 'invalid-export')

    // The flutter action is read-only and leaves the document version untouched.
    const unchanged = await tool.execute({ action: 'summary' }, exec)
    assert.equal(unchanged.version, fromTool.version)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('live preview service starts on loopback, publishes snapshots and closes cleanly', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'dsh-design-preview-'))
  let dispose = async () => {}
  try {
    const cwd = path.join(root, 'workspace')
    const context = makeContext(cwd)
    dispose = context.dispose
    const { ctx, captured } = context
    apply(ctx, { dataDir: root })
    const route = captured.routes[0]
    const snapshot = {
      title: 'Live design', version: 1, updatedAt: '2026-12-18T00:00:00.000Z',
      pages: [{
        id: 'page-1', name: '页面', artboards: [{
          id: 'frame-1', name: '首页', w: 390, h: 844, html: '<!doctype html><html><body>ok</body></html>',
        }],
      }],
    }

    let state = await call(route, 'POST', '/dsh-designer/preview/publish', { sessionId: 's1', snapshot })
    assert.equal(state.status, 400)
    assert.equal(state.body.code, 'preview-not-started')

    state = await call(route, 'POST', '/dsh-designer/preview/start', {
      sessionId: 's1', snapshot: { title: 'Bad', pages: 'not-an-array' },
    })
    assert.equal(state.status, 400)
    assert.equal(state.body.code, 'invalid-preview')

    state = await call(route, 'GET', '/dsh-designer/preview/start')
    assert.equal(state.status, 405)
    assert.equal(state.body.code, 'unsupported')

    state = await call(route, 'POST', '/dsh-designer/preview/start', { sessionId: 's1', snapshot })
    assert.equal(state.status, 200)
    assert.equal(state.body.ok, true)
    const previewUrl = state.body.url
    assert.match(previewUrl, /^http:\/\/127\.0\.0\.1:\d+\/preview\/[A-Za-z0-9_-]+\/$/)

    const pageResponse = await fetch(previewUrl)
    assert.equal(pageResponse.status, 200)
    const page = await pageResponse.text()
    assert.match(page, /Syskuku/)
    assert.match(page, /new EventSource/)
    const initial = await (await fetch(previewUrl + 'state')).json()
    assert.equal(initial.ok, true)
    assert.equal(initial.snapshot.title, 'Live design')

    const boardResponse = await fetch(previewUrl + 'board/frame-1')
    assert.equal(boardResponse.status, 200)
    const board = await boardResponse.text()
    assert.match(board, />ok<span[^>]*__syskukuSignature/)
    assert.match(board, /__syskukuStandaloneLive/)
    assert.match(board, /EventSource\("\.\.\/events"\)/)
    assert.doesNotMatch(board, /返回预览工作台/)
    const boardWithBack = await (await fetch(previewUrl + 'board/frame-1?back=1')).text()
    assert.match(boardWithBack, /返回预览工作台/)
    assert.match(boardWithBack, /href="\.\.\/"/)
    assert.equal((await fetch(previewUrl + 'board/not-there')).status, 404)
    const signatureOf = (html) => /data-signature="([^"]+)"/.exec(html)[1]
    const initialSignature = signatureOf(board)
    state = await call(route, 'POST', '/dsh-designer/preview/publish', {
      sessionId: 's1', snapshot: { ...snapshot, title: 'Only metadata changed', updatedAt: 'later' },
    })
    assert.equal(state.body.ok, true)
    const boardAfterMetadata = await (await fetch(previewUrl + 'board/frame-1')).text()
    assert.equal(signatureOf(boardAfterMetadata), initialSignature, 'unrelated snapshot changes must not reload the standalone page')

    const origin = new URL(previewUrl).origin
    const unknown = await fetch(origin + '/preview/not-the-token/')
    assert.equal(unknown.status, 404)
    await unknown.text()

    const updated = {
      ...snapshot,
      title: 'Updated live design',
      pages: [{ ...snapshot.pages[0], artboards: [{ ...snapshot.pages[0].artboards[0], html: '<!doctype html><html><body>updated board</body></html>' }] }],
    }
    state = await call(route, 'POST', '/dsh-designer/preview/publish', { sessionId: 's1', snapshot: updated })
    assert.equal(state.body.ok, true)
    const next = await (await fetch(previewUrl + 'state')).json()
    assert.equal(next.snapshot.title, 'Updated live design')
    assert.match(await (await fetch(previewUrl + 'board/frame-1')).text(), />updated board<span[^>]*__syskukuSignature/)

    // A player tab owns a separate channel and snapshot from the workbench tab.
    state = await call(route, 'POST', '/dsh-designer/preview/start', {
      sessionId: 's1', previewId: 'play:frame-1', snapshot,
    })
    assert.equal(state.status, 200)
    const playerUrl = state.body.url
    assert.notEqual(playerUrl, previewUrl)
    state = await call(route, 'POST', '/dsh-designer/preview/publish', {
      sessionId: 's1', previewId: 'play:frame-1', snapshot: { ...snapshot, title: 'Player design' },
    })
    assert.equal(state.body.ok, true)
    assert.equal((await (await fetch(playerUrl + 'state')).json()).snapshot.title, 'Player design')
    assert.equal((await (await fetch(previewUrl + 'state')).json()).snapshot.title, 'Updated live design')
    state = await call(route, 'POST', '/dsh-designer/preview/start', {
      sessionId: 's1', previewId: 'bad id!', snapshot,
    })
    assert.equal(state.status, 400)
    assert.equal(state.body.code, 'invalid-preview')

    await dispose()
  } finally {
    await dispose()
    await rm(root, { recursive: true, force: true })
  }
})

test('version comparison handles releases and prereleases', () => {
  assert.equal(compareVersions('0.1.5', '0.1.5'), 0)
  assert.equal(compareVersions('v0.1.6', '0.1.5'), 1)
  assert.equal(compareVersions('0.1.5', '0.1.5-rc.1'), 1)
  assert.equal(compareVersions('0.1.5-rc.1', '0.1.5'), -1)
})

test('host surfaces update-required instead of wrapping a newer design as read-failed', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'dsh-design-host-newer-'))
  try {
    const cwd = path.join(root, 'workspace')
    const writer = new DocStore({ root })
    await writer.write(cwd, { schema: SCHEMA_VERSION + 1, version: 4, title: '未来设计', nodes: [] })
    const { ctx, captured } = makeContext(cwd)
    apply(ctx, { dataDir: root })
    const state = await call(captured.routes[0], 'GET', '/dsh-designer/doc?sessionId=s1')
    assert.equal(state.body.ok, false)
    assert.equal(state.body.code, 'update-required')
    assert.match(state.body.message, /newer/i)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('update metadata points at the renamed repository and one install command', async () => {
  assert.equal(GITHUB_REPOSITORY, 'syskuku/syskuku-dsh-design')
  assert.equal(INSTALL_COMMAND, 'pnpm add github:syskuku/syskuku-dsh-design')
  const root = await mkdtemp(path.join(os.tmpdir(), 'dsh-design-host-'))
  const realFetch = globalThis.fetch
  const seen = []
  globalThis.fetch = async (url) => {
    seen.push(String(url))
    return {
      ok: true,
      json: async () => ({ tag_name: 'v99.0.0', html_url: 'https://example.invalid/r', body: 'notes' }),
    }
  }
  try {
    const cwd = path.join(root, 'workspace')
    const { ctx, captured } = makeContext(cwd)
    apply(ctx, { dataDir: root })
    const state = await call(captured.routes[0], 'GET', '/dsh-designer/update')
    assert.equal(seen[0], 'https://api.github.com/repos/syskuku/syskuku-dsh-design/releases/latest')
    assert.equal(state.body.ok, true)
    assert.equal(state.body.hasUpdate, true)
    assert.equal(state.body.installCommand, 'pnpm add github:syskuku/syskuku-dsh-design')
    assert.equal(state.body.restartRequired, true)
  } finally {
    globalThis.fetch = realFetch
    await rm(root, { recursive: true, force: true })
  }
})

test('designer preset can create and update a dynamic HTML frame', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'dsh-design-host-html-'))
  const cwd = path.join(root, 'workspace')
  const context = makeContext(cwd)
  try {
    const { ctx, captured } = context
    apply(ctx, { dataDir: root })
    const tool = captured.tools[0]
    assert.deepEqual(tool.parameters.properties.mode.enum, ['general', 'html'])
    const exec = { agent: { session: { cwd } } }

    const created = await tool.execute({ action: 'preset', preset: 'tablet', title: '动态首页', mode: 'html' }, exec)
    assert.equal(created.node.type, 'frame')
    assert.equal(created.node.mode, 'html')
    assert.equal(created.node.autoHeight, false)
    assert.deepEqual(created.node.children, [])
    assert.match(created.node.html, /^<!doctype html>/)
    assert.equal(created.summary.frames[0].mode, 'html')
    assert.ok(created.summary.frames[0].htmlLength > 0)

    const html = '<!doctype html><html><body><button id="a">Go</button><script>document.title="运行中"</script></body></html>'
    const updated = await tool.execute({
      action: 'update', id: created.node.id, patchJson: JSON.stringify({ html }),
    }, exec)
    assert.equal(updated.node.html, html)
    assert.equal(updated.node.mode, 'html')

    const added = await tool.execute({
      action: 'add',
      nodeJson: JSON.stringify({
        type: 'frame', name: 'HTML exact', x: 100, y: 0, w: 320, h: 480,
        mode: 'html', html: '<main>Hi</main>',
      }),
    }, exec)
    assert.equal(added.node.mode, 'html')
    assert.equal(added.node.html, '<main>Hi</main>')
    assert.equal(added.node.w, 320)
    assert.equal(added.node.h, 480)
    assert.equal(added.summary.frames.filter((frame) => frame.mode === 'html').length, 2)
  } finally {
    await context.dispose()
    await rm(root, { recursive: true, force: true })
  }
})
