// The assembled Markdown renderers moved from the web app: the conversation message and the document, with their
// app pieces passed in. Static rendering only; clicks and selections are covered by the browser.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ConversationMarkdown } from '../dist/conversation/conversation-markdown.js'
import { LocalPathProvider } from '../dist/conversation/local-path-link.js'
import { DescriptionMarkdown } from '../dist/markdown/description-markdown.js'
import { DocumentMarkdown } from '../dist/markdown/document-markdown.js'
import { ImageLinkProvider } from '../dist/markdown/image-link.js'

const conversation = (props) => renderToStaticMarkup(h(ConversationMarkdown, { platform: 'linux', ...props }))
const document = (props) => renderToStaticMarkup(h(DocumentMarkdown, props))

const modes = {
  explorer: { available: true, reason: null },
  vscode: { available: true, reason: null },
  zed: { available: true, reason: null },
  none: { available: true, reason: null },
}

// A host that can open paths in Explorer, so a local path becomes a link.
const explorerPaths = {
  usePathOpenMode: () => ({ storedMode: 'explorer', effectiveMode: 'explorer', availability: modes, platform: 'linux', setMode: async () => {} }),
  openPathOnHost: () => {},
  requestSessionLocalImage: () => Object.assign(new Promise(() => {}), { cancel: () => {} }),
}

// Maps `hagiimag://<session>/<image>` to a local URL, the way the app's adapter does.
const imageAdapter = {
  parseHagiImageUrl: (href) => {
    const match = /^hagiimag:\/\/([^/]+)\/(.+)$/.exec(href)
    return match ? { sessionId: match[1], imageId: match[2] } : null
  },
  getLocalImagePath: (sessionId, imageId) => `/local/${sessionId}/${imageId}`,
}

test('a chat message renders its Markdown inside the controls frame, with a copy button', () => {
  const html = conversation({ content: 'Hello **world**' })
  assert.match(html, /^<div class="group relative "><div class="relative overflow-hidden"><div class="markdown-content prose prose-sm dark:prose-invert max-w-none overflow-hidden">/)
  assert.match(html, /<p class="my-2 whitespace-pre-wrap break-words">Hello <strong>world<\/strong><\/p>/)
  assert.match(html, /data-testid="markdown-inline-controls"/)
  assert.match(html, /title="Copy text"/)
  assert.doesNotMatch(html, /title="2026/)
})

test('a timestamp shows only when the app supplies a formatter, and a null result shows nothing', () => {
  const stamped = conversation({ content: 'x', timestamp: '2026-01-01T00:00:00Z', formatTimestamp: () => ({ display: '1m ago', full: 'Jan 1, 00:00' }) })
  assert.match(stamped, /<span class="cursor-help text-\[0\.6875rem\] text-muted-foreground" title="Jan 1, 00:00">1m ago<\/span>/)
  assert.doesNotMatch(conversation({ content: 'x', timestamp: '2026-01-01T00:00:00Z' }), /cursor-help/)
  assert.doesNotMatch(conversation({ content: 'x', timestamp: 'bad', formatTimestamp: () => null }), /cursor-help/)
})

test('a final response shows its Conclusion and Next step sections, and its steps are numbered', () => {
  const html = conversation({ content: '## Conclusion\n\nAll good.\n\n## Next step\n\n1. **Run the tests**: now.\n2. **Ship it**: go.\n' })
  assert.match(html, /<section data-final-section="conclusion"/)
  assert.match(html, /<section data-final-section="next-step"/)
  assert.match(html, /data-step-index="1"/)
  assert.match(html, /data-step-primary="true"/)
  assert.doesNotMatch(html, /data-step-text=/)
})

test('a stage result shows its tone label, its progress and its facts', () => {
  const html = conversation({ content: '## Implementation Complete\n\n**Progress:** 3/4\n**Status:** done\n' })
  assert.match(html, /<section data-stage-result="implementation-complete" data-stage-tone="success"/)
  assert.match(html, /data-testid="stage-result-tone-label">Complete<\/span>/)
  assert.match(html, /<dl[ >]/)
  assert.match(html, /data-fact-progress="75"/)
})

test('prompt sections are grouped only for user text, with the summary of the output format', () => {
  const prompt = '## Run mode\n\nRead only.\n\n## Output format\n\nUse `## Conclusion`.\n\n## User input\n\nFix it.\n'
  const html = conversation({ content: prompt, promptSections: true })
  assert.match(html, /<section data-prompt-section="run-mode"/)
  assert.match(html, /<section data-prompt-section="output-format"/)
  assert.match(html, /<span data-testid="prompt-section-summary" title="Conclusion"/)
  assert.match(html, /<section data-prompt-section="user-input"[\s\S]*<details open="">/)
  assert.doesNotMatch(conversation({ content: prompt }), /data-prompt-section/)
})

test('a mermaid fence is drawn by the app renderer, and stays a code block without one', () => {
  const diagram = '```mermaid\ngraph TD\n```'
  const drawn = conversation({ content: diagram, renderMermaid: (chart) => h('b', { 'data-diagram': 'yes' }, chart.trim()) })
  assert.match(drawn, /<div class="my-2"><b data-diagram="yes">graph TD<\/b><\/div>/)

  const plain = conversation({ content: diagram })
  assert.doesNotMatch(plain, /data-diagram/)
  assert.match(plain, /<span[^>]*>mermaid<\/span>/)
})

test('a visualizer fence is drawn when closed or while streaming, and falls back to its source otherwise', () => {
  const renderVisualizer = ({ code, pending, sessionId }) => h('i', { 'data-pending': String(pending), 'data-session': sessionId ?? '' }, code.trim())
  const closed = conversation({ content: '```visualizer\n{"a":1}\n```', renderVisualizer, sessionId: 's1', sessionTitle: 'T' })
  assert.match(closed, /<div class="my-2"><i data-pending="false" data-session="s1">\{&quot;a&quot;:1\}<\/i><\/div>/)

  const open = '```visualizer\n{"a":1}'
  assert.doesNotMatch(conversation({ content: open, renderVisualizer }), /data-pending/)
  assert.match(conversation({ content: open, renderVisualizer, isStreaming: true }), /data-pending="true"/)
  assert.doesNotMatch(conversation({ content: '```visualizer\n{}\n```' }), /data-pending/)
})

test('a chart fence is drawn when closed or while streaming, and falls back to its source otherwise', () => {
  const renderChart = ({ code, pending }) => h('i', { 'data-chart': String(pending) }, code.trim())
  assert.match(conversation({ content: '```chart\n{"a":1}\n```', renderChart }), /<div class="my-2"><i data-chart="false">\{&quot;a&quot;:1\}<\/i><\/div>/)
  assert.match(conversation({ content: '```chart\r\n{}\r\n```\r\n', renderChart }), /data-chart="false"/)

  const open = '```chart\n{"a":1}'
  assert.doesNotMatch(conversation({ content: open, renderChart }), /data-chart/)
  assert.match(conversation({ content: open, renderChart }), />chart<\/span>/)
  assert.match(conversation({ content: open, renderChart, isStreaming: true }), /data-chart="true"/)
  // A chart fence inside a longer fence is text of that fence.
  assert.doesNotMatch(conversation({ content: '````md\n```chart\n{}\n```\n````', renderChart, isStreaming: true }), /data-chart/)
  assert.match(conversation({ content: '```chart\n{}\n```' }), />chart<\/span>/)
})

test('a document draws a closed chart as one diagram block, and keeps the source otherwise', () => {
  const renderChart = ({ code, pending }) => h('i', { 'data-chart': String(pending) }, code.trim())
  const blocks = []
  const wrapBlock = ({ blockType, wrapped }) => (blocks.push(blockType), wrapped)
  const noteBlock = ({ blockType }) => blocks.push(`note:${blockType}`)
  assert.match(document({ content: '```chart\n{}\n```\n', renderChart, wrapBlock, noteBlock }), /<div class="my-2"><i data-chart="false">\{\}<\/i><\/div>/)
  assert.deepEqual(blocks, ['text', 'diagram'])
  assert.doesNotMatch(document({ content: '```chart\n{}', renderChart }), /data-chart/)
  assert.match(document({ content: '```chart\n{}\n```\n' }), /language-chart/)
})

test('a local path is plain text without a host adapter, and a link with one', () => {
  const content = 'Open /repos/app/src/index.ts now.'
  const bare = conversation({ content, sessionId: 's1', sessionTitle: 'Title' })
  assert.doesNotMatch(bare, /role="link"/)
  assert.match(bare, /Open \/repos\/app\/src\/index\.ts now\./)

  const linked = renderToStaticMarkup(
    h(LocalPathProvider, { adapter: explorerPaths }, h(ConversationMarkdown, { platform: 'linux', content, sessionId: 's1', sessionTitle: 'Title' })),
  )
  assert.match(linked, /<span role="link" tabindex="0"[^>]*data-testid="chat-local-path-link-file"/)
})

test('a link keeps the app link class, a file link without a host keeps its text, and a script link is not a link', () => {
  const html = conversation({ content: '[docs](https://example.com) [file](file:///etc/x) [bad](javascript:alert(1))' })
  assert.match(html, /<a href="https:\/\/example\.com" class="[^"]*text-primary-text[^"]*" target="_blank" rel="noopener noreferrer">docs<\/a>/)
  assert.doesNotMatch(html, /href="file:/)
  assert.doesNotMatch(html, /javascript:/)
})

test('a GitHub alert is drawn as an alert in a conversation message', () => {
  assert.match(conversation({ content: '> [!NOTE]\n> Keep it.\n' }), /class="markdown-alert markdown-alert-note"/)
})

test('a document renders its headings and lists in the document style, without the conversation controls', () => {
  const html = document({ content: '# Title\n\n- one\n- two\n\nSee [a](https://x.example).\n' })
  assert.match(html, /^<div class="markdown-content prose prose-sm dark:prose-invert max-w-none ">/)
  assert.match(html, /<h1 class="text-2xl font-semibold mt-6 mb-3">Title<\/h1>/)
  assert.match(html, /<ul class="md-list md-list-ul my-2 space-y-1">\n<li class="my-1">one<\/li>/)
  assert.match(html, /<p class="my-2 inline">See <a href="https:\/\/x\.example"/)
  assert.doesNotMatch(html, /whitespace-pre-wrap/)
  assert.doesNotMatch(html, /markdown-inline-controls|group relative/)
})

test('an OpenSpec proposal renders with its section structure, and a generic document does not', () => {
  const markdown = '# Proposal\n\n## Why\n\nIt helps.\n'
  const proposal = document({ content: markdown, documentKind: 'proposal' })
  assert.notEqual(proposal, document({ content: markdown }))
  assert.match(proposal, /data-kind="/)
  assert.doesNotMatch(document({ content: markdown }), /data-kind="/)
})

test('a GitHub alert in a document keeps its title class, and only its body paragraph is registered', () => {
  const log = []
  const html = document({
    content: '> [!WARNING]\n> Careful.\n',
    wrapBlock: ({ blockType, wrapped }) => {
      log.push(blockType)
      return wrapped
    },
  })
  assert.match(html, /class="markdown-alert markdown-alert-warning"/)
  assert.match(html, /<p class="markdown-alert-title"/)
  assert.doesNotMatch(html, /<p class="markdown-alert-title[^"]*my-2/)
  assert.deepEqual(log, ['text'])
})

test('a document reports every block to the app in render order, with the blocks it annotates and the ones it only registers', () => {
  const log = []
  const content = [
    '# Title',
    '',
    'Para one.',
    '',
    '- item one',
    '  - nested',
    '',
    '> quote',
    '',
    '```js',
    'a',
    'b',
    '```',
    '',
    '```mermaid',
    'graph TD',
    '```',
    '',
    'Inline `x` here.',
    '',
    '```visualizer',
    'v',
    '```',
    '',
    '```visualizer',
    'open',
    'more',
  ].join('\n')
  document({
    content,
    renderMermaid: () => h('b', null, 'diagram'),
    renderVisualizer: () => h('i', null, 'visual'),
    wrapBlock: ({ blockType, wrapped }) => {
      log.push(`wrap:${blockType}`)
      return wrapped
    },
    noteBlock: ({ blockType }) => {
      log.push(`note:${blockType}`)
    },
  })
  assert.deepEqual(log, [
    'wrap:text', // # Title
    'wrap:text', // Para one.
    'wrap:text', // - item one (a list item with a nested list is still wrapped: the nested-list check never matches)
    'wrap:text', // - nested
    'wrap:text', // > quote
    'wrap:text', // quote paragraph
    'wrap:text', // pre of the js fence
    'note:code', // code element of the js fence
    'wrap:code', // second registration of a multi-line code block, annotating the spacer
    'wrap:text', // pre of the mermaid fence
    'wrap:diagram', // the mermaid diagram itself
    'wrap:text', // Inline `x` paragraph
    'note:code', // inline code
    'wrap:text', // pre of the closed visualizer
    'note:code', // closed visualizer: registered, not annotated
    'wrap:text', // pre of the open visualizer
    'note:code', // open fence: falls through to its source
    'wrap:code', // second registration for the open fence's multi-line source
  ])
})

test('a document draws its mermaid and visualizer through the app, and draws code blocks without them', () => {
  const content = '```mermaid\ngraph TD\n```\n\n```visualizer\n{}\n```\n'
  const drawn = document({ content, renderMermaid: (chart) => h('b', { 'data-diagram': 'yes' }, chart.trim()), renderVisualizer: (code) => h('i', { 'data-visual': 'yes' }, code.trim()) })
  assert.match(drawn, /<b data-diagram="yes">graph TD<\/b>/)
  assert.match(drawn, /<div class="my-2"><i data-visual="yes">\{\}<\/i><\/div>/)

  const plain = document({ content })
  assert.doesNotMatch(plain, /data-diagram|data-visual/)
  assert.match(plain, /<code class="language-mermaid /)
  assert.match(document({ content: '```js\na\nb\n```\n' }), /class="code-block-wrapper"/)
})

test('a hagiimag image and link use the image adapter, in both the document and the description', () => {
  const wrapped = (element) => renderToStaticMarkup(h(ImageLinkProvider, { adapter: imageAdapter }, element))
  const doc = wrapped(h(DocumentMarkdown, { content: '![shot](hagiimag://s1/i1)\n\n[pic](hagiimag://s1/i2)' }))
  assert.match(doc, /<img src="\/local\/s1\/i1" alt="shot"/)
  assert.match(doc, /<img src="\/local\/s1\/i2" alt="pic"/)

  const description = wrapped(h(DescriptionMarkdown, { content: '## Notes\n\n- a\n\n![x](hagiimag://s1/i3)' }))
  assert.match(description, /<div class="description-markdown prose prose-sm dark:prose-invert max-w-none ">/)
  assert.match(description, /<h2 class="text-lg font-semibold mt-3 mb-2">Notes<\/h2>/)
  assert.match(description, /<img src="\/local\/s1\/i3" alt="x"/)
})

test('a description renders its links and tables with the description classes', () => {
  const html = renderToStaticMarkup(h(DescriptionMarkdown, { content: 'See [site](https://x.example).\n\n| a | b |\n| - | - |\n| 1 | 2 |\n' }))
  assert.match(html, /<a href="https:\/\/x\.example" class="text-primary-text hover:underline" target="_blank" rel="noopener noreferrer">site<\/a>/)
  assert.match(html, /<th class="border border-border px-3 py-1 text-left font-semibold bg-muted">a<\/th>/)
})

test('a `collapsed` fence starts folded, and other fences stay open', () => {
  const folded = conversation({ content: '```json collapsed\n{"secretKey": 1}\n```' })
  assert.match(folded, /aria-expanded="false"/)
  assert.doesNotMatch(folded, /secretKey/)
  const plain = conversation({ content: '```json\n{"secretKey": 1}\n```' })
  assert.doesNotMatch(plain, /aria-expanded="/)
  assert.match(plain, /secretKey/)
})
