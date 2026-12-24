// Local-path, image footnote, visualizer and proposal-image modules moved from the web app: parsing, footnote numbering,
// and the markup a caller relies on. Browser behaviour (clicks, selections, IntersectionObserver) is not covered here.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { LocalPathLink, LocalPathProvider } from '../dist/conversation/local-path-link.js'
import { getPathOpenModeLabelKey, PathOpenModeMenu } from '../dist/conversation/path-open-mode-menu.js'
import { inferLocalPathKind, isWindowsDrivePath, parseConversationLocalPathText, parseLocalPathLinkTarget, parseWholeLocalPathText } from '../dist/conversation/local-path-parser.js'
import { collectLocalImageOccurrences, collectVisibleLocalImageEntries, localImageFootnoteTargetId, numberLocalImageReferences, resolveLocalImageFootnote } from '../dist/conversation/message-image-references.js'
import { LocalImageFootnoteMarker, MessageImageThumbnails } from '../dist/conversation/message-image-thumbnails.js'
import { scanVisualizerFences } from '../dist/conversation/visualizer-fence.js'
import { VisualizerWidget } from '../dist/conversation/visualizer-widget.js'
import { ImageLink, ImageLinkProvider } from '../dist/markdown/image-link.js'
import { UiTextProvider } from '../dist/ui-text.js'

// The app's translator stands in for UiTextProvider: a key with its values, so assertions name the keys.
const t = (key, values) => (values ? `${key}(${Object.values(values).join(',')})` : key)
const withText = (element) => h(UiTextProvider, { t }, element)

const pathOf = (segments) => segments.map((segment) => (segment.type === 'text' ? ['text', segment.value] : ['path', segment.rawPath, segment.displayText, segment.pathKind]))

const keysOf = (markdown, options) => collectLocalImageOccurrences(markdown, options).map((occurrence) => occurrence.rawPath)

const availableModes = {
  explorer: { available: true, reason: null },
  vscode: { available: true, reason: null },
  zed: { available: true, reason: null },
  none: { available: true, reason: null },
}

const adapter = (effectiveMode = 'explorer') => ({
  usePathOpenMode: () => ({ storedMode: effectiveMode, effectiveMode, availability: availableModes, platform: 'linux', setMode: async () => {} }),
  openPathOnHost: () => {},
  // Never settles: server rendering starts no request, so the image stays in its loading state.
  requestSessionLocalImage: () => Object.assign(new Promise(() => {}), { cancel() {} }),
})

test('a path in prose is split out with its sentence punctuation left as text', () => {
  const segments = parseConversationLocalPathText('See /workspace/shot.png.', { platform: 'linux' })

  assert.deepEqual(pathOf(segments), [
    ['text', 'See '],
    ['path', '/workspace/shot.png', '/workspace/shot.png', 'file'],
    ['text', '.'],
  ])
})

test('a path glued to a word is not a path', () => {
  assert.deepEqual(pathOf(parseConversationLocalPathText('abc/workspace/x.png', { platform: 'linux' })), [['text', 'abc/workspace/x.png']])
})

test('a file URL is decoded and loses its scheme, and a drive file URL keeps its drive', () => {
  assert.equal(parseWholeLocalPathText('file:///workspace/my%20images/capture.png', { platform: 'linux' })?.rawPath, '/workspace/my images/capture.png')
  assert.equal(parseWholeLocalPathText('file:///C:/shots/a.png', { platform: 'windows' })?.rawPath, 'C:/shots/a.png')
})

test('a line suffix is stripped from the path but kept in the display text', () => {
  const match = parseWholeLocalPathText('/workspace/a.ts:12', { platform: 'linux' })

  assert.equal(match?.rawPath, '/workspace/a.ts')
  assert.equal(match?.displayText, '/workspace/a.ts:12')
  assert.equal(parseWholeLocalPathText('/workspace/b.ts#L4-L8', { platform: 'linux' })?.rawPath, '/workspace/b.ts')
})

test('the server platform decides which absolute-path family is recognized', () => {
  assert.equal(parseWholeLocalPathText('C:\\work\\a.txt', { platform: 'linux' }), null)
  assert.equal(parseWholeLocalPathText('C:\\work\\a.txt', { platform: 'windows' })?.rawPath, 'C:\\work\\a.txt')
  assert.equal(parseWholeLocalPathText('/srv/a.txt', { platform: 'windows' }), null)
  assert.equal(parseWholeLocalPathText('/srv/a.txt', { platform: 'unknown' })?.rawPath, '/srv/a.txt')
  assert.equal(isWindowsDrivePath('D:/x'), true)
  assert.equal(isWindowsDrivePath('/x'), false)
})

test('a relative path is recognized only under a known root or as a known file name', () => {
  assert.equal(parseWholeLocalPathText('docs/guide.md', { platform: 'linux' })?.rawPath, 'docs/guide.md')
  assert.equal(parseWholeLocalPathText('proposal.md', { platform: 'linux' })?.rawPath, 'proposal.md')
  assert.equal(parseWholeLocalPathText('notes/guide.md', { platform: 'linux' }), null)
})

test('the path kind follows a trailing separator, a known file name or a dot in the basename', () => {
  assert.equal(inferLocalPathKind('/workspace/src/'), 'folder')
  assert.equal(inferLocalPathKind('/workspace/src'), 'folder')
  assert.equal(inferLocalPathKind('/workspace/Dockerfile'), 'file')
  assert.equal(inferLocalPathKind('/workspace/a.png'), 'file')
  assert.equal(inferLocalPathKind('file:///workspace/a.png'), 'file')
})

test('a Markdown link target is a local path only when it is not a web URL or an anchor', () => {
  assert.equal(parseLocalPathLinkTarget('https://example.com/a.png', { platform: 'linux' }), null)
  assert.equal(parseLocalPathLinkTarget('#top', { platform: 'linux' }), null)
  assert.equal(parseLocalPathLinkTarget(undefined, { platform: 'linux' }), null)
  assert.equal(parseLocalPathLinkTarget('/workspace/a.png', { platform: 'linux' })?.rawPath, '/workspace/a.png')
})

test('image references keep raster images and leave other paths out', () => {
  assert.deepEqual(keysOf('Compare /workspace/output/screen.PNG, repos/web/public/layout.webp and /workspace/src/App.tsx.', { platform: 'linux' }), [
    '/workspace/output/screen.PNG',
    'repos/web/public/layout.webp',
  ])
})

test('every raster extension counts regardless of case, and SVG and other formats do not', () => {
  const text = ['/a/one.png /a/two.JPG /a/three.jpeg /a/four.Gif /a/five.webp /a/six.AVIF /a/seven.bmp', '/a/icon.svg /a/notes.pdf /a/archive.tar.gz'].join('\n')

  assert.deepEqual(keysOf(text, { platform: 'linux' }), ['/a/one.png', '/a/two.JPG', '/a/three.jpeg', '/a/four.Gif', '/a/five.webp', '/a/six.AVIF', '/a/seven.bmp'])
})

test('the platform gate applies to image references as it does to paths', () => {
  const text = 'Open /srv/shot.png and C:\\work\\shot.png'

  assert.deepEqual(keysOf(text, { platform: 'windows' }), ['C:\\work\\shot.png'])
  assert.deepEqual(keysOf(text, { platform: 'linux' }), ['/srv/shot.png'])
  assert.deepEqual(keysOf(text, { platform: 'unknown' }), ['/srv/shot.png', 'C:\\work\\shot.png'])
})

test('file URLs in Markdown links normalize to the path the parser sends', () => {
  const text = 'See [the capture](file:///workspace/my%20images/capture.png) and file:///C:/shots/a.png'

  assert.deepEqual(keysOf(text, { platform: 'linux' }), ['/workspace/my images/capture.png'])
  assert.deepEqual(keysOf(text, { platform: 'windows' }), ['C:/shots/a.png'])
})

test('a local Markdown link counts by its target, and its label is never scanned', () => {
  assert.deepEqual(keysOf('Read [screen.png](/workspace/screen.png) and [/workspace/hidden.png](https://example.com/x)', { platform: 'linux' }), ['/workspace/screen.png'])
})

test('a line suffix is stripped from image references, and arbitrary filename characters are not', () => {
  const occurrences = collectLocalImageOccurrences('`/workspace/a.png:12`, /workspace/b.png#L4-L8 and /workspace/c.png:3:4', { platform: 'linux' })

  assert.deepEqual(
    occurrences.map((occurrence) => occurrence.rawPath),
    ['/workspace/a.png', '/workspace/b.png', '/workspace/c.png'],
  )
  assert.deepEqual(
    occurrences.map((occurrence) => occurrence.fileName),
    ['a.png', 'b.png', 'c.png'],
  )
  assert.deepEqual(keysOf('/workspace/report-v2 (final).png', { platform: 'linux' }), [])
  assert.deepEqual(keysOf('/workspace/report_v2.final.png', { platform: 'linux' }), ['/workspace/report_v2.final.png'])
})

test('an inline-code span counts only when it is the whole image path', () => {
  assert.deepEqual(keysOf('Use `/workspace/shot.png` but not `open /workspace/shot.png now` or `src/App.tsx`.', { platform: 'linux' }), ['/workspace/shot.png'])
})

test('fenced code, indented code, visualizer and Mermaid fences never become references', () => {
  const text = [
    'Before /workspace/real.png',
    '',
    '```',
    '/workspace/fenced.png',
    '```',
    '',
    '~~~text',
    '/workspace/tilde.png',
    '~~~',
    '',
    '```visualizer',
    '<svg><image href="/workspace/visual.png" /></svg>',
    '```',
    '',
    '```mermaid',
    'flowchart TD; A["/workspace/mermaid.png"]',
    '```',
    '',
    '    /workspace/indented.png',
  ].join('\n')

  assert.deepEqual(keysOf(text, { platform: 'linux' }), ['/workspace/real.png'])
})

test('external links, Markdown image syntax and raw HTML images are not references', () => {
  const text = [
    '![alt](/workspace/markdown-image.png)',
    '![remote](https://example.com/a.png)',
    '[remote link](https://example.com/workspace/b.png)',
    '<img src="/workspace/html.png">',
    'Plain /workspace/kept.png',
  ].join('\n\n')

  assert.deepEqual(keysOf(text, { platform: 'linux' }), ['/workspace/kept.png'])
})

test('repeated occurrences come back in source order for the caller to merge', () => {
  assert.deepEqual(keysOf('/workspace/a.png then `/workspace/a.png` and [again](/workspace/a.png)', { platform: 'linux' }), [
    '/workspace/a.png',
    '/workspace/a.png',
    '/workspace/a.png',
  ])
})

test('identities are case-sensitive and unify only Windows separators', () => {
  const keys = collectLocalImageOccurrences('/workspace/Shot.png /workspace/shot.png C:\\work\\a.png C:/work/a.png', { platform: 'unknown' }).map((occurrence) => occurrence.key)

  assert.notEqual(keys[0], keys[1])
  assert.equal(keys[2], keys[3])
})

test('a trailing streaming path waits for a delimiter or the end of the message', () => {
  const streaming = { platform: 'linux', streaming: true }

  assert.deepEqual(keysOf('Writing /workspace/shot.pn', streaming), [])
  assert.deepEqual(keysOf('Writing /workspace/shot.png', streaming), [])
  assert.deepEqual(keysOf('Writing /workspace/shot.png\n', streaming), ['/workspace/shot.png'])
  assert.deepEqual(keysOf('Writing /workspace/shot.png next', streaming), ['/workspace/shot.png'])
  assert.deepEqual(keysOf('Writing /workspace/shot.png', { platform: 'linux' }), ['/workspace/shot.png'])
  // A message that ends in a code fence has no streaming tail, so the earlier path counts.
  assert.deepEqual(keysOf('Done /workspace/shot.png\n\n```\nlet x = 1\n```', { platform: 'linux', streaming: true }), ['/workspace/shot.png'])
})

test('identities are numbered in first-occurrence order across blocks, and repeats share a number', () => {
  const ordinals = numberLocalImageReferences(['First /workspace/one.png', 'Second /workspace/two.png and again /workspace/one.png'], { platform: 'linux' })

  assert.deepEqual([...ordinals.entries()], [
    ['/workspace/one.png', 1],
    ['/workspace/two.png', 2],
  ])
})

test('a collapsed occurrence keeps its number but is not listed, and a new reference never renumbers', () => {
  const ordinals = numberLocalImageReferences(['Hidden /workspace/hidden.png', 'Visible /workspace/visible.png'], { platform: 'linux' })
  const hidden = collectVisibleLocalImageEntries([{ text: 'Visible /workspace/visible.png' }], ordinals, { platform: 'linux' })
  assert.deepEqual(
    hidden.map((entry) => [entry.rawPath, entry.ordinal]),
    [['/workspace/visible.png', 2]],
  )

  const before = ['/workspace/a.png and /workspace/b.png']
  const after = [...before, 'New /workspace/c.png']
  const grown = collectVisibleLocalImageEntries(
    after.map((text) => ({ text })),
    numberLocalImageReferences(after, { platform: 'linux' }),
    { platform: 'linux' },
  )
  assert.deepEqual(
    grown.map((entry) => [entry.fileName, entry.ordinal]),
    [
      ['a.png', 1],
      ['b.png', 2],
      ['c.png', 3],
    ],
  )
})

test('an unfinished streaming tail is not listed even when it is the only occurrence', () => {
  const ordinals = numberLocalImageReferences(['Writing /workspace/shot.png'], { platform: 'linux' })

  assert.deepEqual(collectVisibleLocalImageEntries([{ text: 'Writing /workspace/shot.png', streaming: true }], ordinals, { platform: 'linux' }), [])
})

test('a footnote resolves only for a visible image, to a target scoped to its message', () => {
  const footnoteContext = {
    idPrefix: ':r1:',
    ordinals: new Map([
      ['/workspace/a.png', 1],
      ['/workspace/b.png', 2],
    ]),
    visibleKeys: new Set(['/workspace/b.png']),
  }

  assert.deepEqual(resolveLocalImageFootnote(footnoteContext, '/workspace/b.png'), { ordinal: 2, targetId: localImageFootnoteTargetId(':r1:', 2) })
  assert.equal(resolveLocalImageFootnote(footnoteContext, '/workspace/a.png'), null)
  assert.equal(resolveLocalImageFootnote(footnoteContext, '/workspace/missing.png'), null)
})

test('the visualizer scanner reports whether each visualizer fence is closed, by its opening offset', () => {
  const text = '```visualizer\n<svg/>\n```\n\n```visualizer\n<svg/>'
  const closed = scanVisualizerFences(text)

  assert.equal(closed.get(0), true)
  assert.equal(closed.get(text.indexOf('```visualizer', 1)), false)
})

test('a longer outer fence holds a shorter inner one, and other fences are ignored', () => {
  assert.equal(scanVisualizerFences('````visualizer\n```\nx\n```\n````').get(0), true)
  assert.equal(scanVisualizerFences('```ts\nconst a = 1\n```').size, 0)
})

test('a local path without a provider is plain text, with no link, icon or dropdown', () => {
  const html = renderToStaticMarkup(withText(h(LocalPathLink, { rawPath: 'src/App.tsx', displayText: 'src/App.tsx', pathKind: 'file', sessionId: 's1', sessionTitle: 'Session' })))

  assert.equal(html, 'src/App.tsx')
})

test('a local path in a link mode renders a keyboard-reachable link with its open-mode dropdown', () => {
  const html = renderToStaticMarkup(
    withText(h(LocalPathProvider, { adapter: adapter('explorer') }, h(LocalPathLink, { rawPath: 'src/App.tsx', displayText: 'src/App.tsx', pathKind: 'file', sessionId: 's1', sessionTitle: 'Session' }))),
  )

  assert.match(html, /<span role="link" tabindex="0" title="chat\.localPaths\.openFileWithMode\(chat\.pathOpenMode\.modes\.fileManager\)" class="[^"]*" data-testid="chat-local-path-link-file">/)
  assert.match(html, /data-testid="chat-path-open-mode-trigger"/)
  assert.match(html, />src\/App\.tsx<\/span>/)
})

test('a folder path names the folder in its title and test id', () => {
  const html = renderToStaticMarkup(
    withText(h(LocalPathProvider, { adapter: adapter('explorer') }, h(LocalPathLink, { rawPath: '/workspace/src/', displayText: '/workspace/src/', pathKind: 'folder', sessionId: 's1', sessionTitle: 'Session' }))),
  )

  assert.match(html, /title="chat\.localPaths\.openFolderWithMode\(/)
  assert.match(html, /data-testid="chat-local-path-link-folder"/)
})

test('No link mode and a missing session both render plain text', () => {
  const noLink = renderToStaticMarkup(
    withText(h(LocalPathProvider, { adapter: adapter('none') }, h(LocalPathLink, { rawPath: 'src/App.tsx', displayText: 'src/App.tsx', pathKind: 'file', sessionId: 's1', sessionTitle: 'Session' }))),
  )
  const noSession = renderToStaticMarkup(withText(h(LocalPathProvider, { adapter: adapter('explorer') }, h(LocalPathLink, { rawPath: 'src/App.tsx', displayText: 'src/App.tsx', pathKind: 'file' }))))

  assert.equal(noLink, 'src/App.tsx')
  assert.equal(noSession, 'src/App.tsx')
})

test('the open-mode label follows the server platform for Explorer, and is fixed for the other modes', () => {
  assert.equal(getPathOpenModeLabelKey('explorer', 'windows'), 'chat.pathOpenMode.modes.explorer')
  assert.equal(getPathOpenModeLabelKey('explorer', 'macos'), 'chat.pathOpenMode.modes.finder')
  assert.equal(getPathOpenModeLabelKey('explorer', 'linux'), 'chat.pathOpenMode.modes.fileManager')
  assert.equal(getPathOpenModeLabelKey('explorer', 'unknown'), 'chat.pathOpenMode.modes.fileManager')
  assert.equal(getPathOpenModeLabelKey('vscode', 'windows'), 'chat.pathOpenMode.modes.vscode')
  assert.equal(getPathOpenModeLabelKey('zed', 'macos'), 'chat.pathOpenMode.modes.zed')
  assert.equal(getPathOpenModeLabelKey('none', 'linux'), 'chat.pathOpenMode.modes.none')
})

test('the open-mode trigger is a named button, and the menu stays closed until it is opened', () => {
  const availability = {
    explorer: { available: true, reason: null },
    vscode: { available: false, reason: 'host-launch-unavailable' },
    zed: { available: false, reason: 'host-launch-unavailable' },
    none: { available: true, reason: null },
  }
  const html = renderToStaticMarkup(withText(h(PathOpenModeMenu, { storedMode: 'explorer', availability, platform: 'linux', onSelectMode: () => {} })))

  assert.match(html, /<button[^>]*aria-label="chat\.pathOpenMode\.triggerLabel\(chat\.pathOpenMode\.modes\.fileManager\)"/)
  assert.match(html, /data-testid="chat-path-open-mode-trigger"/)
  assert.doesNotMatch(html, /menuitemradio/)
})

test('a message image footer renders nothing without entries', () => {
  assert.equal(renderToStaticMarkup(withText(h(MessageImageThumbnails, { entries: [], idPrefix: ':test:', sessionId: 's1', sessionTitle: 'Session' }))), '')
})

test('a message image footer lists each entry with its ordinal and file name, and loads nothing before the viewport', () => {
  const html = renderToStaticMarkup(
    withText(
      h(LocalPathProvider, { adapter: adapter('explorer') }, h(MessageImageThumbnails, { entries: [{ key: '/workspace/one.png', rawPath: '/workspace/one.png', fileName: 'one.png', ordinal: 1 }], idPrefix: ':test:', sessionId: 's1', sessionTitle: 'Session' })),
    ),
  )

  assert.match(html, /<section aria-label="chat\.localImage\.sectionLabel"[^>]*data-testid="message-image-footer"/)
  assert.match(html, /<li[^>]*id=":test:-image-1"[^>]*data-testid="chat-local-image-entry"/)
  assert.match(html, /role="status"[^>]*>.*chat\.localImage\.loading/)
  assert.match(html, /<span class="tabular-nums">\[1\]<\/span> one\.png/)
})

test('a message image footer still renders without an image adapter, and the path entries show as loading', () => {
  const html = renderToStaticMarkup(withText(h(MessageImageThumbnails, { entries: [{ key: '/workspace/one.png', rawPath: '/workspace/one.png', fileName: 'one.png', ordinal: 1 }], idPrefix: ':test:', sessionId: 's1' })))

  assert.match(html, /chat\.localImage\.loading/)
})

test('a footnote marker links to its footer entry and names the image', () => {
  const html = renderToStaticMarkup(withText(h(LocalImageFootnoteMarker, { ordinal: 2, fileName: 'two.png', targetId: ':test:-image-2' })))

  assert.match(html, /^<sup class="ml-0\.5 align-super"><a href="#:test:-image-2" aria-label="chat\.localImage\.footnoteAriaLabel\(2,two\.png\)" data-testid="chat-local-image-footnote"/)
  assert.match(html, />\[2\]<\/a><\/sup>$/)
})

test('a visualizer with empty content shows the error state, and a pending one shows the placeholder', () => {
  const empty = renderToStaticMarkup(withText(h(VisualizerWidget, { content: '   ', pending: false })))
  const pending = renderToStaticMarkup(withText(h(VisualizerWidget, { content: 'flowchart', pending: true })))

  assert.match(empty, /data-state="error"/)
  assert.match(empty, /role="alert"[^>]*>.*chat\.visualizer\.unableToRender/)
  assert.match(pending, /data-state="pending"/)
  assert.match(pending, /chat\.visualizer\.loading/)
})

test('a visualizer with a frame builder waits for the host colours, so no frame is in the first render', () => {
  const html = renderToStaticMarkup(
    withText(h(VisualizerWidget, { content: 'flowchart', pending: false, themeMode: 'dark', themeName: 'default', buildSrcdoc: () => '<p>x</p>', buildThemeMessage: () => ({}), parseFrameMessage: () => null })),
  )

  assert.match(html, /data-state="pending"/)
  assert.doesNotMatch(html, /<iframe/)
})

test('a visualizer without a frame builder shows its source as plain content', () => {
  const html = renderToStaticMarkup(withText(h(VisualizerWidget, { content: 'a < b', pending: false })))

  assert.match(html, /data-state="plain"/)
  assert.match(html, /<pre[^>]*data-testid="visualizer-source"[^>]*>a &lt; b<\/pre>/)
})

test('a non-hagi image link renders as an external link', () => {
  const html = renderToStaticMarkup(withText(h(ImageLink, { href: 'https://example.com/docs' }, 'Docs')))

  assert.equal(html, '<a href="https://example.com/docs" target="_blank" rel="noopener noreferrer" class="text-primary-text hover:underline">Docs</a>')
})

test('a hagiimag link without an adapter is an external link to the raw URL', () => {
  const html = renderToStaticMarkup(withText(h(ImageLink, { href: 'hagiimag://s1/img1' })))

  assert.match(html, /^<a href="hagiimag:\/\/s1\/img1"/)
})

test('a hagiimag link with an adapter shows a spinner and the image from the app path, named by its id', () => {
  const html = renderToStaticMarkup(
    withText(
      h(
        ImageLinkProvider,
        {
          adapter: {
            parseHagiImageUrl: (href) => (href.startsWith('hagiimag://') ? { sessionId: 's1', imageId: 'img1' } : null),
            getLocalImagePath: (sessionId, imageId) => `/api/sessions/${sessionId}/images/${imageId}`,
          },
        },
        h(ImageLink, { href: 'hagiimag://s1/img1' }),
      ),
    ),
  )

  assert.match(html, /<img src="\/api\/sessions\/s1\/images\/img1" alt="img1" class="max-w-xs max-h-48 rounded-lg shadow-sm hidden"/)
  assert.match(html, /animate-spin/)
  assert.doesNotMatch(html, /<a /)
})
