import assert from 'node:assert/strict'
import test from 'node:test'
import { flutterColor, generateFlutterProject } from '../flutter-export.js'

const pngSrc = 'data:image/png;base64,' + Buffer.from('fake png bytes').toString('base64')
const svgSrc = 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><circle cx="4" cy="4" r="4"/></svg>').toString('base64')

function makeDoc() {
  return {
    schema: 2,
    version: 7,
    title: "My App's $ Design",
    canvas: { background: '#eef0f3' },
    nodes: [
      {
        id: 'f1', type: 'frame', name: 'Home 首页', x: 10, y: 20, w: 390, h: 844,
        fill: '#ffffff', radius: 16, clip: true, shadow: true, opacity: 1, rotation: 0, visible: true, locked: false,
        children: [
          {
            id: 't1', type: 'text', name: 'Title', x: 20, y: 30, w: 330, h: 60,
            text: "Hello 'Flutter' \\ $test\n第二行", fontFamily: '"Noto Sans SC", sans-serif',
            fontSize: 24, fontWeight: 600, lineHeight: 1.4, color: '#1f2328',
            align: 'center', valign: 'middle', opacity: 0.9, rotation: 12, visible: true, locked: false,
          },
          {
            id: 'r1', type: 'rect', name: 'CTA', x: 20, y: 120, w: 350, h: 56,
            fill: 'rgba(255, 116, 41, 0.5)', radius: 12, stroke: '#000000', strokeWidth: 2,
            shadow: true, opacity: 1, rotation: 0, visible: true, locked: false,
          },
          {
            id: 'e1', type: 'ellipse', name: 'Ring', x: 100, y: 200, w: 80, h: 40,
            fill: 'transparent', stroke: '#ffffff', strokeWidth: 2, opacity: 1, rotation: 0, visible: true, locked: false,
          },
          {
            id: 'i1', type: 'image', name: 'Avatar', x: 20, y: 250, w: 56, h: 56,
            src: pngSrc, fit: 'contain', radius: 8, opacity: 1, rotation: 0, visible: true, locked: false,
          },
          {
            id: 'i2', type: 'image', name: 'Logo', x: 90, y: 250, w: 24, h: 24,
            src: svgSrc, fit: 'contain', radius: 0, opacity: 1, rotation: 0, visible: true, locked: false,
          },
          {
            id: 'g1', type: 'group', name: 'Card row', x: 20, y: 320, w: 350, h: 90,
            opacity: 1, rotation: 0, visible: true, locked: false,
            children: [
              {
                id: 'r2', type: 'rect', name: 'Card', x: 0, y: 0, w: 160, h: 90,
                fill: '#FFF0E6', radius: 20, stroke: '', strokeWidth: 1, shadow: false,
                opacity: 1, rotation: 0, visible: true, locked: false,
              },
              {
                id: 't2', type: 'text', name: 'Card label', x: 12, y: 12, w: 120, h: 24,
                text: '卡片文字', fontFamily: '', fontSize: 16, fontWeight: 350, lineHeight: 1.4,
                color: '#604A3C', align: 'left', valign: 'top', opacity: 1, rotation: 0, visible: true, locked: false,
              },
              { id: 'hidden', type: 'rect', name: 'Hidden', x: 0, y: 0, w: 10, h: 10, fill: '#000000', visible: false, locked: false, opacity: 1, rotation: 0 },
            ],
          },
        ],
      },
      {
        id: 'f2', type: 'frame', name: 'Second', x: 480, y: 20, w: 200, h: 300,
        fill: 'transparent', radius: 0, clip: false, shadow: false, opacity: 1, rotation: 0, visible: true, locked: false,
        children: [{ id: 'img2', type: 'image', name: 'Same avatar', x: 0, y: 0, w: 24, h: 24, src: pngSrc, fit: 'cover', radius: 4, opacity: 1, rotation: 0, visible: true, locked: false }],
      },
      { id: 'hiddenFrame', type: 'frame', name: 'Hidden frame', x: 900, y: 0, w: 100, h: 100, fill: '#fff', radius: 0, clip: true, shadow: false, opacity: 1, rotation: 0, visible: false, locked: false, children: [] },
    ],
  }
}

test('flutterColor converts hex/rgb/rgba/transparent to Dart colors', () => {
  assert.equal(flutterColor('#ff7429'), 'Color(0xFFFF7429)')
  assert.equal(flutterColor('#abc'), 'Color(0xFFAABBCC)')
  assert.equal(flutterColor('#ff742980'), 'Color(0x80FF7429)')
  assert.equal(flutterColor('rgba(255, 116, 41, 0.5)'), 'Color(0x80FF7429)')
  assert.equal(flutterColor('transparent'), null)
  assert.equal(flutterColor('none'), null)
  assert.equal(flutterColor('not-a-color', 'fallback'), 'fallback')
})

test('Flutter export builds a multi-file project with one class per artboard', () => {
  const project = generateFlutterProject(makeDoc())
  assert.equal(project.format, 'syskuku-flutter-project')
  const paths = project.files.map((file) => file.path)
  assert.deepEqual(paths, [
    'lib/widgets/design_stage.dart',
    'lib/main.dart',
    'lib/artboards/artboard_01.dart',
    'lib/artboards/artboard_02.dart',
    'test/smoke_test.dart',
    'pubspec.yaml',
    'README.md',
  ])
  assert.deepEqual(project.artboards.map((a) => [a.className, a.id, a.width, a.height]), [
    ['Artboard01', 'f1', 390, 844],
    ['Artboard02', 'f2', 200, 300],
  ])
  const main = project.files.find((f) => f.path === 'lib/main.dart').content
  assert.match(main, /SyskukuDesignerApp/)
  assert.match(main, /home: const Artboard01\(\)/)
  assert.match(main, /import 'artboards\/artboard_01\.dart';/)
  assert.match(main, /title: 'My App\\'s \\\$ Design'/)
  assert.equal(project.usesSvg, true)
  const svgScreen = project.files.find((f) => f.path.endsWith('artboard_01.dart')).content
  assert.match(svgScreen, /import 'package:flutter_svg\/flutter_svg.dart'/)
  assert.match(svgScreen, /SvgPicture\.asset\(/)
  assert.match(svgScreen, /'assets\/images\/image_02\.svg'/)
  assert.match(project.files.find((f) => f.path === 'pubspec.yaml').content, /flutter_svg: \^2\.0\.10/)
  assert.match(project.files.find((f) => f.path === 'pubspec.yaml').content, /assets:\n    - assets\/images\//)
})

test('Flutter export emits positioned widgets, text styles, decorations and assets', () => {
  const project = generateFlutterProject(makeDoc())
  const screen = project.files.find((f) => f.path.endsWith('artboard_01.dart')).content
  assert.match(screen, /class Artboard01 extends StatelessWidget/)
  assert.match(screen, /return Scaffold\(/)
  assert.match(screen, /backgroundColor: Color\(0xFFEEF0F3\)/)
  assert.match(screen, /designWidth: 390,\n\s+designHeight: 844,/)
  assert.match(screen, /Positioned\(\n\s+left: 20,\n\s+top: 30,\n\s+width: 330,\n\s+height: 60,/)
  assert.match(screen, /rotation 0.20944|angle: 0\.20944/) // 12 degrees in radians
  assert.match(screen, /Opacity\(\n\s+opacity: 0\.9,/)
  // Text: escaped quote, backslash, dollar and newline; center + middle alignment
  assert.ok(screen.includes("'Hello \\'Flutter\\' \\\\ \\$test\\n第二行'"))
  assert.match(screen, /textAlign: TextAlign\.center/)
  assert.match(screen, /alignment: Alignment\.center,/)
  assert.match(screen, /fontFamily: 'Noto Sans SC'/)
  assert.match(screen, /fontWeight: FontWeight\.w600/)
  assert.match(screen, /height: 1\.4/)
  // Rounded rectangle with rgba fill, border and shadow
  assert.match(screen, /color: Color\(0x80FF7429\)/)
  assert.match(screen, /borderRadius: BorderRadius\.circular\(12\)/)
  assert.match(screen, /border: Border\.all\(color: Color\(0xFF000000\), width: 2\)/)
  assert.match(screen, /boxShadow: \[BoxShadow\(color: Color\(0x1F0F172A\), offset: Offset\(0, 8\), blurRadius: 22\)\]/)
  // Frame shadow uses its own elevation values.
  assert.match(screen, /offset: Offset\(0, 12\), blurRadius: 30\)/)
  // Ellipse: elliptical radii and stroke; transparent fill omitted
  assert.match(screen, /BorderRadius\.all\(Radius\.elliptical\(40, 20\)\)/)
  assert.match(screen, /border: Border\.all\(color: Color\(0xFFFFFFFF\), width: 2\)/)
  // Images and group children
  assert.match(screen, /Image\.asset\(\n\s+'assets\/images\/image_01\.png'/)
  assert.match(screen, /ClipRRect\(\n\s+borderRadius: BorderRadius\.circular\(8\)/)
  assert.match(screen, /\/\/ Card row/)
  assert.match(screen, /fontWeight: FontWeight\.w400/) // 350 rounds to the nearest Flutter weight
  assert.doesNotMatch(screen, /Hidden/)
  // no raw newline inside a Dart string
  assert.equal(project.assets.length, 2)
  assert.equal(project.assets.filter((a) => a.mime === 'image/png').length, 1)
  assert.equal(project.assets.find((a) => a.mime === 'image/svg+xml').mime, 'image/svg+xml')
  assert.equal(project.usedFonts.includes('Noto Sans SC'), true)
  assert.deepEqual(project.usedFonts, ['Noto Sans SC'])
})

test('Flutter export can target a single artboard and keeps stable class numbering', () => {
  const project = generateFlutterProject(makeDoc(), { artboardId: 'f2' })
  assert.equal(project.artboards.length, 1)
  assert.equal(project.artboards[0].className, 'Artboard02')
  assert.equal(project.artboards[0].file, 'lib/artboards/artboard_02.dart')
  const paths = project.files.map((f) => f.path)
  assert.equal(paths.includes('lib/artboards/artboard_01.dart'), false)
  assert.equal(paths.includes('lib/artboards/artboard_02.dart'), true)
  assert.match(project.files.find((f) => f.path === 'lib/main.dart').content, /home: const Artboard02\(\)/)
  assert.equal(project.usesSvg, false)
  assert.equal(project.files.find((f) => f.path === 'pubspec.yaml').content.includes('flutter_svg'), false)
  assert.throws(() => generateFlutterProject(makeDoc(), { artboardId: 'nope' }), /no artboard/)
})

test('Flutter export handles a page without frames as one canvas artboard', () => {
  const doc = {
    title: 'Canvas only', canvas: { background: '#000000' },
    nodes: [{ id: 'r1', type: 'rect', name: 'Banner', x: 100, y: 50, w: 300, h: 40, fill: '#ff0000', radius: 4, visible: true, opacity: 1, rotation: 0 }],
  }
  const project = generateFlutterProject(doc)
  assert.equal(project.artboards.length, 1)
  assert.equal(project.artboards[0].width, 300)
  assert.equal(project.artboards[0].height, 40)
  const screen = project.files.find((f) => f.path.endsWith('artboard_01.dart')).content
  assert.match(screen, /Positioned\(\n\s+left: 0,\n\s+top: 0,\n\s+width: 300,\n\s+height: 40,/)
  assert.match(project.files.find((f) => f.path === 'README.md').content, /Canvas only/)
})

test('Flutter export refuses an empty page', () => {
  assert.throws(() => generateFlutterProject({ title: 'empty', nodes: [] }), /no visible layers/)
})

test('Flutter export supports dynamic shadows, shape image fills and vector paths', () => {
  const doc = {
    title: 'New features', canvas: { background: '#eef0f3' }, nodes: [{
      id: 'f1', type: 'frame', name: 'Features', x: 0, y: 0, w: 420, h: 700,
      fill: '#ffffff', radius: 18, clip: true, visible: true, opacity: 1, rotation: 0,
      shadow: true, shadowX: 2, shadowY: 10, shadowBlur: 24, shadowSpread: 4,
      shadowColor: '#2563eb', shadowOpacity: 0.25,
      children: [
        {
          id: 'p1', type: 'path', name: 'Diamond', x: 20, y: 30, w: 160, h: 160,
          fill: '#ff8a3d', stroke: '#7c2d12', strokeWidth: 2, closed: true, visible: true,
          opacity: 1, rotation: 0, shadow: true, shadowX: 4, shadowY: 6, shadowBlur: 12,
          shadowSpread: 0, shadowColor: '#000000', shadowOpacity: 0.2,
          points: [
            { x: 0.5, y: 0, radius: 12 }, { x: 1, y: 0.5, radius: 12 },
            { x: 0.5, y: 1, radius: 12 }, { x: 0, y: 0.5, radius: 12 },
          ],
        },
        {
          id: 'p2', type: 'path', name: 'Curve', x: 220, y: 30, w: 150, h: 100,
          fill: 'transparent', stroke: '#111827', strokeWidth: 3, closed: false,
          visible: true, opacity: 1, rotation: 0,
          points: [{ x: 0, y: 1, outX: 0.2, outY: -0.5 }, { x: 1, y: 0, inX: -0.2, inY: 0.5 }],
        },
        {
          id: 'r1', type: 'rect', name: 'Photo frame', x: 20, y: 230, w: 180, h: 100,
          fill: '#f1f5f9', radius: 20, fillImage: { src: pngSrc, fit: 'contain' },
          visible: true, opacity: 1, rotation: 0,
          shadow: true, shadowX: 1, shadowY: 5, shadowBlur: 16, shadowSpread: -2,
          shadowColor: '#000000', shadowOpacity: 0.18,
        },
        {
          id: 'e1', type: 'ellipse', name: 'SVG stamp', x: 220, y: 230, w: 150, h: 100,
          fill: '#fff7ed', fillImage: { src: svgSrc, fit: 'cover' }, shadow: true,
          visible: true, opacity: 1, rotation: 0,
        },
        {
          id: 'p3', type: 'path', name: 'Image path', x: 60, y: 420, w: 240, h: 180,
          fill: '#eeeeee', stroke: 'transparent', strokeWidth: 0, closed: true,
          fillImage: { src: svgSrc, fit: 'fill' }, visible: true, opacity: 1, rotation: 0,
          points: [{ x: 0, y: 0 }, { x: 1, y: 0.15 }, { x: 0.7, y: 1 }, { x: 0, y: 0.8 }],
        },
      ],
    }],
  }
  const project = generateFlutterProject(doc)
  const screen = project.files.find((f) => f.path.endsWith('artboard_01.dart')).content
  assert.equal(project.usesSvg, true)
  assert.equal(project.assets.length, 2)
  // Dynamic shadow values replace the legacy fixed elevation for new documents.
  assert.match(screen, /boxShadow: \[BoxShadow\(color: Color\(0x402563EB\), offset: Offset\(2, 10\), blurRadius: 24, spreadRadius: 4\)\]/)
  assert.match(screen, /BoxShadow\(color: Color\(0x2E000000\), offset: Offset\(1, 5\), blurRadius: 16, spreadRadius: -2\)/)
  // Raster fill images are DecorationImage providers, deduped with the asset list.
  assert.match(screen, /image: DecorationImage\(image: AssetImage\('assets\/images\/image_01\.png'\), fit: BoxFit\.contain, alignment: Alignment\.center\)/)
  // Closed rounded polygon has quadratic corner trimming and a close().
  assert.match(screen, /DesignPath\(/)
  assert.match(screen, /path: Path\(\)\.\.moveTo\(71\.515, 8\.485\)\.\.quadraticBezierTo\(80, 0, 88\.485, 8\.485\)/)
  assert.match(screen, /\.\.close\(\),/)
  assert.match(screen, /fillColor: Color\(0xFFFF8A3D\)/)
  assert.match(screen, /shadow: BoxShadow\(color: Color\(0x33000000\), offset: Offset\(4, 6\), blurRadius: 12\)/)
  // Open path uses an in/out curve handle with cubicTo and no fill/close.
  assert.match(screen, /path: Path\(\)\.\.moveTo\(0, 100\)\.\.cubicTo\(30, 50, 120, 50, 150, 0\),\n\s+strokeColor: Color\(0xFF111827\)/)
  // SVG fills become clipped overlays, including inside DesignPath.
  assert.match(screen, /SvgPicture\.asset\(\n\s+'assets\/images\/image_02\.svg'/)
  assert.match(screen, /svgImage: SvgPicture\.asset/)
  const stage = project.files.find((f) => f.path === 'lib/widgets/design_stage.dart').content
  assert.match(stage, /class DesignPath extends StatelessWidget/)
  assert.match(stage, /class _DesignPathShadowPainter extends CustomPainter/)
})
