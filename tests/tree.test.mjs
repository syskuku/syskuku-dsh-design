import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const source = await readFile(path.join(here, '..', 'client.js'), 'utf8')
const start = source.indexOf('    function findNode(nodes, id, parent = null) {')
const end = source.indexOf('    function docBBox(doc) {')
assert.ok(start > 0 && end > start, 'tree helpers are present in client.js')
const slice = source.slice(start, end)
const factory = new Function(`${slice}\nreturn { findNode, absoluteOf, removeNodesByIds, pruneEmptyGroups, collectIds, fitGroupsBottomUp, reparentNode, dropLayerNode, isContainer, nodeAtPoint, componentTargetAt, scopedTargetOf, scopedTargetAtPoint, topLevelAncestorOf }`)
const { findNode, absoluteOf, removeNodesByIds, pruneEmptyGroups, collectIds, fitGroupsBottomUp, reparentNode, dropLayerNode, isContainer, nodeAtPoint, componentTargetAt, scopedTargetOf, scopedTargetAtPoint, topLevelAncestorOf } = factory()

function makeDoc() {
  const rect = (id, x, y, w = 100, h = 40) => ({ id, type: 'rect', name: id, x, y, w, h })
  const text = (id, x, y) => ({ id, type: 'text', name: id, x, y, w: 80, h: 20, text: id })
  const inner = {
    id: 'g2', type: 'group', name: '内层', x: 0, y: 10, w: 120, h: 60,
    children: [rect('a', 0, 0), text('b', 10, 30), rect('c', 20, 40)],
  }
  const outer = {
    id: 'g1', type: 'group', name: '外层', x: 24, y: 100, w: 200, h: 100,
    children: [inner, rect('d', 130, 10)],
  }
  return {
    nodes: [
      { id: 'f1', type: 'frame', name: '画板', x: 0, y: 0, w: 390, h: 844, children: [rect('bg', 0, 0, 390, 844), outer, rect('e', 30, 300)] },
      rect('root', 500, 0),
    ],
  }
}

test('deleting a layer nested inside groups actually removes it', () => {
  const doc = makeDoc()
  assert.equal(findNode(doc.nodes, 'a').node.type, 'rect')
  const changed = removeNodesByIds(doc.nodes, new Set(['a']))
  assert.equal(changed, true)
  assert.equal(findNode(doc.nodes, 'a'), undefined)
  assert.ok(findNode(doc.nodes, 'b'))
  // sibling layers at every level still exist
  assert.ok(findNode(doc.nodes, 'g1'))
  assert.ok(findNode(doc.nodes, 'g2'))
  assert.ok(findNode(doc.nodes, 'e'))
  assert.ok(findNode(doc.nodes, 'root'))
})

test('deleting the last child of a group prunes the now-empty group chain', () => {
  const doc = makeDoc()
  removeNodesByIds(doc.nodes, new Set(['a', 'b', 'c', 'd']))
  pruneEmptyGroups(doc.nodes)
  assert.equal(findNode(doc.nodes, 'g2'), undefined)
  assert.equal(findNode(doc.nodes, 'g1'), undefined)
  assert.ok(findNode(doc.nodes, 'f1'))
})

test('deleting a group removes the whole subtree', () => {
  const doc = makeDoc()
  removeNodesByIds(doc.nodes, new Set(['g2']))
  pruneEmptyGroups(doc.nodes)
  assert.equal(findNode(doc.nodes, 'a'), undefined)
  assert.equal(findNode(doc.nodes, 'b'), undefined)
  assert.equal(findNode(doc.nodes, 'c'), undefined)
  assert.ok(findNode(doc.nodes, 'd'))
})

test('reparent keeps the absolute position and updates groups', () => {
  const doc = makeDoc()
  const before = absoluteOf(doc.nodes, 'e')
  assert.equal(reparentNode(doc.nodes, 'e', 'g2'), true)
  assert.equal(findNode(doc.nodes, 'g2').node.children.includes(findNode(doc.nodes, 'e').node), true)
  const after = absoluteOf(doc.nodes, 'e')
  assert.deepEqual({ x: after.x, y: after.y }, { x: before.x, y: before.y })
  // frame child (30,300) inside g2 whose absolute origin is (24,110)
  assert.equal(findNode(doc.nodes, 'e').node.x, 6)
  assert.equal(findNode(doc.nodes, 'e').node.y, 190)
  fitGroupsBottomUp(doc.nodes)
  // e now reaches y=230 inside g2, so the group grows downwards to hold it
  assert.equal(findNode(doc.nodes, 'g2').node.w, 120)
  assert.equal(findNode(doc.nodes, 'g2').node.h, 230)
})

test('moving a layer out of a group restores canvas-level coordinates', () => {
  const doc = makeDoc()
  const before = absoluteOf(doc.nodes, 'b')
  assert.equal(reparentNode(doc.nodes, 'b', 'f1'), true)
  const after = absoluteOf(doc.nodes, 'b')
  assert.deepEqual({ x: after.x, y: after.y }, { x: before.x, y: before.y })
  assert.equal(findNode(doc.nodes, 'b').parent.id, 'f1')
  assert.equal(findNode(doc.nodes, 'g2').node.children.some((n) => n.id === 'b'), false)
})

test('a layer cannot be moved into itself or one of its descendants', () => {
  const doc = makeDoc()
  assert.equal(reparentNode(doc.nodes, 'g1', 'g1'), false)
  assert.equal(reparentNode(doc.nodes, 'g1', 'g2'), false)
  assert.equal(reparentNode(doc.nodes, 'a', 'c'), false)
  assert.equal(findNode(doc.nodes, 'g1').parent.id, 'f1')
})

test('moving to the same parent keeps the tree intact', () => {
  const doc = makeDoc()
  assert.equal(reparentNode(doc.nodes, 'a', 'g2'), false)
  assert.equal(findNode(doc.nodes, 'g2').node.children.length, 3)
})

test('drop before/after reorders siblings; drop inside moves into a container', () => {
  const doc = makeDoc()
  // frame children: bg, g1, e (top of stack is last). Move e just above bg.
  assert.equal(dropLayerNode(doc.nodes, 'e', 'bg', 'after'), true)
  assert.deepEqual(findNode(doc.nodes, 'f1').node.children.map((n) => n.id), ['e', 'bg', 'g1'])
  // drop e just below g1 (i.e. after g1 in the layer list) → back to the top
  assert.equal(dropLayerNode(doc.nodes, 'e', 'g1', 'before'), true)
  assert.deepEqual(findNode(doc.nodes, 'f1').node.children.map((n) => n.id), ['bg', 'g1', 'e'])
  // drop e onto a group row → appended as its child and stays put on screen
  const before = absoluteOf(doc.nodes, 'e')
  assert.equal(dropLayerNode(doc.nodes, 'e', 'g1', 'inside'), true)
  const after = absoluteOf(doc.nodes, 'e')
  assert.deepEqual({ x: after.x, y: after.y }, { x: before.x, y: before.y })
  assert.equal(findNode(doc.nodes, 'e').parent.id, 'g1')
  // dropping a group inside its own child is refused
  assert.equal(dropLayerNode(doc.nodes, 'g1', 'g2', 'inside'), false)
})

test('dropping onto a non-container with inside is rejected', () => {
  const doc = makeDoc()
  assert.equal(dropLayerNode(doc.nodes, 'e', 'bg', 'inside'), false)
  assert.ok(findNode(doc.nodes, 'e').parent.id === 'f1')
})

test('a container is a frame or a group only', () => {
  assert.equal(isContainer({ type: 'frame' }), true)
  assert.equal(isContainer({ type: 'group' }), true)
  assert.equal(isContainer({ type: 'rect' }), false)
  assert.equal(isContainer(null), false)
})

test('comments hit the deepest visible component and report its parent', () => {
  const doc = makeDoc()
  // (30, 120) is inside the frame, the outer group, the inner group and nested rect 'a'
  const hit = nodeAtPoint(doc.nodes, { x: 30, y: 120 })
  assert.equal(hit.id, 'a')
  const target = componentTargetAt(doc.nodes, { x: 30, y: 120 })
  assert.equal(target.nodeId, 'a')
  assert.equal(target.nodeName, 'a')
  assert.equal(target.parentId, 'g2')
  assert.equal(target.parentName, '内层')
})

test('comments fall back to the enclosing frame and blank canvas has no target', () => {
  const doc = makeDoc()
  // hide the full-bleed background so the frame itself is the top-most thing at (5, 5)
  findNode(doc.nodes, 'bg').node.visible = false
  const frameOnly = componentTargetAt(doc.nodes, { x: 5, y: 5 })
  assert.equal(frameOnly.nodeId, 'f1')
  assert.equal(frameOnly.parentId, '')
  const blank = componentTargetAt(doc.nodes, { x: 5000, y: 5000 })
  assert.equal(blank.nodeId, '')
  assert.equal(blank.parentName, '')
})

test('hidden components are skipped when picking a comment target', () => {
  const doc = makeDoc()
  findNode(doc.nodes, 'a').node.visible = false
  const hit = nodeAtPoint(doc.nodes, { x: 30, y: 120 })
  assert.equal(hit.id, 'g2')
})

test('Figma-like drill-down resolves targets one level at a time', () => {
  const doc = makeDoc()
  // at the canvas root, the top-level frame is the target
  assert.equal(scopedTargetOf(doc.nodes, 'a', null).id, 'f1')
  assert.equal(scopedTargetAtPoint(doc.nodes, { x: 30, y: 120 }, null).id, 'f1')
  // once the frame is in scope, the next target is its direct child group
  assert.equal(scopedTargetOf(doc.nodes, 'a', 'f1').id, 'g1')
  assert.equal(scopedTargetAtPoint(doc.nodes, { x: 30, y: 120 }, 'f1').id, 'g1')
  // inside g1 the direct child is g2
  assert.equal(scopedTargetOf(doc.nodes, 'a', 'g1').id, 'g2')
  // inside g2 the leaf is picked
  assert.equal(scopedTargetOf(doc.nodes, 'a', 'g2').id, 'a')
  // clicking background of the container returns the container itself
  assert.equal(scopedTargetOf(doc.nodes, 'f1', 'f1').id, 'f1')
  // a point outside the current scope falls back to its top-level ancestor
  assert.equal(scopedTargetOf(doc.nodes, 'root', 'g2').id, 'root')
  assert.equal(topLevelAncestorOf(doc.nodes, 'e').id, 'f1')
})
