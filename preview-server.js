/**
 * Local, ephemeral browser preview service for Syskuku Designer for DSH.
 *
 * The service only listens on loopback and uses unguessable per-document URLs.
 * Snapshots (already rendered by the sidebar editor) are pushed by the host to
 * connected preview tabs over Server-Sent Events. No design data leaves this
 * machine and nothing is written to disk.
 */
import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'

const PAGE = readFileSync(fileURLToPath(new URL('./preview-page.html', import.meta.url)), 'utf8')
const TOKEN_RE = /^\/preview\/([A-Za-z0-9_-]+)(\/.*)?$/

function findArtboard(snapshot, id) {
  if (!snapshot || !Array.isArray(snapshot.pages)) return null
  for (const page of snapshot.pages) {
    if (!page || !Array.isArray(page.artboards)) continue
    for (const artboard of page.artboards) {
      if (artboard && String(artboard.id) === id && typeof artboard.html === 'string') return artboard
    }
  }
  return null
}

function snapshotSignature(html) {
  // The browser computes the same tiny hash over just this artboard's HTML.
  // Unrelated edits (another board, a decorative change, updatedAt) must not
  // reload a standalone page and discard its in-page interaction state.
  const text = String(html ?? '')
  let hash = 5381
  for (let i = 0; i < text.length; i++) hash = (Math.imul(hash, 33) ^ text.charCodeAt(i)) >>> 0
  return hash.toString(36)
}

/**
 * A standalone artboard is a normal HTML document that reloads itself when the
 * design changes. When opened from the workbench, a discreet back link is
 * added so that the browser tab can return to the board navigator.
 */
function standaloneHtml(artboard, snapshot, withBackLink) {
  const signature = '<span id="__syskukuSignature" hidden data-signature="' + snapshotSignature(artboard.html) + '" data-board-id="' + encodeURIComponent(String(artboard.id)) + '"></span>'
  const live = '<script>(()=>{if(window.__syskukuStandaloneLive)return;window.__syskukuStandaloneLive=true;const marker=document.querySelector("#__syskukuSignature");const own=marker.dataset.signature;const boardId=decodeURIComponent(marker.dataset.boardId);const sign=(value)=>{let h=5381;for(let i=0;i<value.length;i++)h=(Math.imul(h,33)^value.charCodeAt(i))>>>0;return h.toString(36)};const source=new EventSource("../events");source.addEventListener("snapshot",(event)=>{try{const snapshot=JSON.parse(event.data);let html=null;for(const page of snapshot.pages||[]){for(const board of page.artboards||[]){if(String(board.id)===boardId&&typeof board.html==="string")html=board.html;}}if(html!==null&&sign(html)===own)return;}catch{}source.close();location.reload();});})();</'
  const back = withBackLink
    ? '<a href="../" style="position:fixed;left:18px;bottom:18px;z-index:2147483647;display:inline-flex;align-items:center;gap:6px;padding:8px 13px;border-radius:999px;background:rgba(20,26,31,.86);color:#fff;font:600 12px/1.2 ui-sans-serif,system-ui,sans-serif;text-decoration:none;box-shadow:0 6px 22px rgba(0,0,0,.28);backdrop-filter:blur(8px)">← 返回预览工作台</a>'
    : ''
  const markup = back + signature + live + 'script>'
  const index = artboard.html.toLowerCase().lastIndexOf('</body>')
  let html = index < 0 ? artboard.html + markup : artboard.html.slice(0, index) + markup + artboard.html.slice(index)
  const icon = '<link rel="icon" href="data:,">'
  if (/<head[^>]*>/i.test(html)) html = html.replace(/<head[^>]*>/i, (head) => head + icon)
  else if (/<html[^>]*>/i.test(html)) html = html.replace(/<html[^>]*>/i, (root) => root + icon)
  else html = icon + html
  return html
}

function send(res, status, type, body, extra = {}) {
  if (res.writableEnded || res.headersSent) return
  res.writeHead(status, {
    'content-type': type,
    'cache-control': 'no-store, max-age=0',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
    ...extra,
  })
  res.end(body)
}

export function createPreviewHub() {
  /** @type {Map<string, { key: string, token: string, snapshot: unknown, clients: Set<import('node:http').ServerResponse> }>} */
  const channels = new Map()
  const byToken = new Map()
  let server = null
  let port = 0
  let heartbeat = null
  let starting = null

  const broadcast = (channel) => {
    if (!channel.snapshot) return
    const frame = `event: snapshot\ndata: ${JSON.stringify(channel.snapshot)}\n\n`
    for (const client of channel.clients) {
      if (client.writableEnded) {
        channel.clients.delete(client)
        continue
      }
      try { client.write(frame) } catch { channel.clients.delete(client) }
    }
  }

  const onRequest = (req, res) => {
    const url = new URL(req.url || '/', 'http://127.0.0.1')
    const host = String(req.headers.host || '')
    if (host && !/^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?$/.test(host)) {
      send(res, 404, 'text/plain; charset=utf-8', 'Not found')
      return
    }
    const match = TOKEN_RE.exec(url.pathname)
    const channel = match ? byToken.get(match[1]) : undefined
    if (!channel) {
      send(res, 404, 'text/plain; charset=utf-8', 'Not found')
      return
    }
    if (match[2] === undefined || match[2] === '') {
      send(res, 308, 'text/plain; charset=utf-8', '', { location: `/preview/${channel.token}/` })
      return
    }
    if (match[2] === '/' && (req.method === 'GET' || req.method === 'HEAD')) {
      send(res, 200, 'text/html; charset=utf-8', PAGE)
      return
    }
    if (match[2] === '/state' && req.method === 'GET') {
      send(res, 200, 'application/json; charset=utf-8', JSON.stringify({ ok: true, snapshot: channel.snapshot || null }))
      return
    }
    if (match[2] === '/events' && req.method === 'GET') {
      res.writeHead(200, {
        'content-type': 'text/event-stream; charset=utf-8',
        'cache-control': 'no-cache, no-transform',
        connection: 'keep-alive',
        'x-accel-buffering': 'no',
      })
      res.write('retry: 1800\n\n')
      channel.clients.add(res)
      if (channel.snapshot) {
        res.write(`event: snapshot\ndata: ${JSON.stringify(channel.snapshot)}\n\n`)
      }
      const cleanup = () => channel.clients.delete(res)
      req.on('close', cleanup)
      res.on('close', cleanup)
      return
    }
    if (match[2].startsWith('/board/') && (req.method === 'GET' || req.method === 'HEAD')) {
      let id
      try { id = decodeURIComponent(match[2].slice('/board/'.length)) } catch { id = '' }
      const artboard = id ? findArtboard(channel.snapshot, id) : null
      if (!artboard) {
        send(res, 404, 'text/html; charset=utf-8', '<!doctype html><meta charset="utf-8"><title>画板不存在</title><p style="font:16px sans-serif;padding:24px">画板不存在，或已经从设计稿中移除。请回到预览工作台重新选择。</p>')
        return
      }
      const html = standaloneHtml(artboard, channel.snapshot, url.searchParams.get('back') === '1')
      // DSH Web embeds sidebar browser tabs in a sandboxed iframe on the app's
      // own origin. Do not add X-Frame-Options here: unlike the top-level tab,
      // a different loopback port is not the same origin and would be blocked.
      send(res, 200, 'text/html; charset=utf-8', html)
      return
    }
    send(res, 404, 'text/plain; charset=utf-8', 'Not found')
  }

  const listen = async () => {
    if (server) return
    if (starting) return starting
    starting = new Promise((resolve, reject) => {
      const next = createServer(onRequest)
      const fail = (error) => {
        starting = null
        server = null
        reject(error)
      }
      next.once('error', fail)
      next.listen(0, '127.0.0.1', () => {
        next.removeListener('error', fail)
        server = next
        port = server.address().port
        heartbeat = setInterval(() => {
          for (const client of byToken.values()) {
            for (const response of client.clients) {
              if (response.writableEnded) client.clients.delete(response)
              else response.write(': keep-alive\n\n')
            }
          }
        }, 20000)
        heartbeat.unref?.()
        starting = null
        resolve()
      })
    })
    return starting
  }

  const start = async (key, snapshot) => {
    await listen()
    let channel = channels.get(key)
    if (!channel) {
      const token = randomBytes(18).toString('base64url')
      channel = { key, token, snapshot: null, clients: new Set() }
      channels.set(key, channel)
      byToken.set(token, channel)
    }
    if (snapshot !== undefined) {
      channel.snapshot = snapshot
      broadcast(channel)
    }
    return { url: `http://127.0.0.1:${port}/preview/${channel.token}/` }
  }

  const publish = (key, snapshot) => {
    const channel = channels.get(key)
    if (!channel) return false
    channel.snapshot = snapshot
    broadcast(channel)
    return true
  }

  const close = async () => {
    if (heartbeat) {
      clearInterval(heartbeat)
      heartbeat = null
    }
    for (const channel of channels.values()) {
      for (const client of channel.clients) {
        try { client.end() } catch { /* already closed */ }
      }
      channel.clients.clear()
    }
    if (!server) return
    const closing = server
    server = null
    await new Promise((resolve) => {
      closing.close(resolve)
      closing.closeAllConnections?.()
    })
  }

  return { start, publish, close }
}
