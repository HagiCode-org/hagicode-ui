// The tool and skill views of a turn: images, the group line, the list, skill cards and kit notices.
import { click, fire, h, mount, settle } from './dom.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DynamicKitNotice } from '../dist/conversation/dynamic-kit-notice.js'
import { InvokedSkillCard, SkillContentPanel, SkillLoadCard } from '../dist/conversation/skill-load-card.js'
import { ToolCallGroupLine, ToolCallOverflowNote } from '../dist/conversation/tool-call-group-line.js'
import { ToolCallImageRow } from '../dist/conversation/tool-call-image-row.js'
import { ToolCallImageThumbnail } from '../dist/conversation/tool-call-image-thumbnail.js'
import { ToolCallListDialog } from '../dist/conversation/tool-call-list-dialog.js'

const $ = (testId) => document.querySelector(`[data-testid="${testId}"]`)
const label = (name) => document.querySelector(`[aria-label="${name}"]`)

test('a thumbnail that cannot be decoded disappears', async () => {
  const view = await mount(h(ToolCallImageThumbnail, { image: { src: 'data:image/png;base64,AA' }, alt: 'shot', compact: true }))
  assert.match(view.container.firstChild.className, /h-24/)
  await fire(view.container.querySelector('img'), new window.Event('error'))
  assert.equal(view.container.innerHTML, '')
  await view.unmount()
})

test('the image row shows four thumbnails and counts the rest', async () => {
  const calls = []
  const view = await mount(
    h(ToolCallImageRow, {
      icon: 'R',
      iconColor: 'red',
      title: 'Read',
      fileName: 'a.png',
      meta: ['10:00', '2 × 2'],
      openDetailsLabel: 'Open details for Read',
      images: ['1', '2', '3', '4', '5', '6'].map((src) => ({ src })),
      onOpenDetails: () => calls.push('details'),
      onOpenImage: (index) => calls.push(index),
    }),
  )
  assert.equal(document.querySelectorAll('[aria-label="Open image a.png"]').length, 4)
  await click(label('Open details for Read'))
  await click(label('View 2 more images'))
  await fire(view.container.querySelector('img'), new window.Event('error'))
  assert.ok(label('Image could not be displayed'))
  assert.deepEqual(calls, ['details', 4])
  await view.unmount()
})

test('the group line counts, marks trouble and names the current call until it opens', async () => {
  const calls = []
  const props = { count: 3, failedCount: 1, runningCount: 1, onToggle: () => calls.push('toggle'), current: { glyph: null, name: 'Bash', target: 'ls' }, 'data-tour': 'tool-ledger-group' }
  const view = await mount(h(ToolCallGroupLine, { ...props, expanded: false }))
  const button = view.container.querySelector('button')
  assert.equal(button.dataset.tour, 'tool-ledger-group')
  assert.equal(button.getAttribute('aria-label'), 'Used tools, 3 calls')
  assert.match(button.textContent, /3 calls.*Failed 1.*Running.*Bash.*ls/)
  await click(button)
  await view.rerender(h(ToolCallGroupLine, { ...props, expanded: true }))
  assert.doesNotMatch(view.container.textContent, /Bash/)
  await view.rerender(h(ToolCallOverflowNote, { count: 9, visibleCount: 5, onViewAll: () => calls.push('all') }))
  await click(label('View all 9 tool calls'))
  assert.deepEqual(calls, ['toggle', 'all'])
  await view.unmount()
})

test('the list dialog names each card', async () => {
  const view = await mount(h(ToolCallListDialog, { isOpen: true, onClose: () => undefined, items: [{ id: 'a', label: 'Bash ls', card: h('button', null, 'ls') }] }))
  await settle()
  assert.match(document.body.textContent, /Tool Calls \(1\)/)
  assert.equal(document.querySelector('[role="listitem"]').getAttribute('aria-label'), 'Bash ls')
  await view.unmount()
})

test('a skill card words its load by source and status', async () => {
  const calls = []
  const view = await mount(h(SkillLoadCard, { name: 'probe', source: 'file', status: 'running', index: 9, onClick: () => calls.push('open') }))
  const card = $('skill-load')
  assert.match(card.textContent, /probeReading skill file/)
  assert.equal(card.style.getPropertyValue('--skill-delay'), '270ms')
  assert.equal(card.getAttribute('aria-expanded'), null)
  await click(card)
  await view.rerender(h(SkillLoadCard, { name: 'probe', source: 'file', status: 'completed', fresh: true, expanded: true, panelId: 'p', onClick: () => undefined }))
  assert.equal($('skill-load').dataset.settled, 'true')
  assert.equal($('skill-load').getAttribute('aria-controls'), 'p')
  await view.rerender(h(SkillLoadCard, { name: 'probe', source: 'native', status: 'failed', errorLine: 'nope', onClick: () => undefined }))
  assert.match($('skill-load').textContent, /Skill failed to loadnope/)
  assert.deepEqual(calls, ['open'])
  await view.unmount()
})

test('an invoked skill and a skill text', async () => {
  const calls = []
  const view = await mount(h('div', null, h(InvokedSkillCard, { name: 'ponytail' }), h(SkillContentPanel, { id: 'p', onOpenCall: () => calls.push('call') }, 'text')))
  assert.match($('invoked-skill').textContent, /Skill invoked/)
  await click($('skill-content').querySelector('button'))
  assert.deepEqual(calls, ['call'])
  await view.unmount()
})

test('a kit notice lists its kits, or shows the plain text', async () => {
  const view = await mount(h(DynamicKitNotice, { kits: null, text: 'Kits: frontend' }))
  assert.equal($('dynamic-kit-selection-notice').textContent, 'Kits: frontend')
  await view.rerender(h(DynamicKitNotice, { kits: [{ id: 'f', displayName: 'Frontend', reason: 'both', members: [{ id: 'a', name: 'css' }] }] }))
  const notice = $('dynamic-kit-selection-notice')
  assert.match(notice.textContent, /Frontend1 skillMatches repository languages and your prompt/)
  assert.ok(notice.querySelector('details'))
  assert.ok(notice.querySelector('[data-slot="letter-avatar"], [data-slot="skill-kit-icon"]'))
  await view.unmount()
})
