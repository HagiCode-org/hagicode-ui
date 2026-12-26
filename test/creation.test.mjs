// Batch thirteen from the web app: the parts the submit and creation drawers share.
import { click, h, mount } from './dom.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { Bot } from 'lucide-react'
import { CREATION_BADGE_CLASS_NAME, CreationDrawerBadge } from '../dist/creation-drawer-badge.js'
import { CreationChecklistPanel, countDoneChecklistItems } from '../dist/creation-checklist-panel.js'
import { CreationMoreOptions } from '../dist/creation-more-options.js'
import { DISPATCH_NOTCH_COUNT, buildDispatchPhases, formatDispatchElapsed, resolveChargedNotches, resolvePatienceLevel } from '../dist/dispatch-stage-model.js'
import { ImagePreviewList } from '../dist/image-preview-list.js'
import { ImageUploadButton } from '../dist/image-upload-button.js'
import { RECENT_SETUP_VISIBLE_COUNT, RecentSetupsStrip } from '../dist/recent-setups-strip.js'
import { SubmitDispatchStage } from '../dist/submit-dispatch-stage.js'
import { TooltipProvider } from '../dist/tooltip.js'

const render = (element) => {
  const root = document.createElement('div')
  root.innerHTML = renderToStaticMarkup(element)
  return root
}
const one = (root, testId) => root.querySelector(`[data-testid="${testId}"]`)

test('the dispatch model slows toward its last notch and words a long wait', () => {
  assert.equal(resolveChargedNotches(0), 0)
  assert.equal(resolveChargedNotches(1e9), DISPATCH_NOTCH_COUNT - 1)
  assert.deepEqual([7999, 8000, 20000, 45000].map(resolvePatienceLevel), [0, 1, 2, 3])
  assert.equal(formatDispatchElapsed(65_400), '1:05')
  assert.deepEqual(
    buildDispatchPhases({ checked: { key: 'c', label: 'C' }, working: { key: 'w', label: 'W' } }).map((phase) => phase.state),
    ['done', 'active'],
  )
})

test('the stage names the work and holds nothing focusable', () => {
  const root = render(h(SubmitDispatchStage, { title: 'Sending', subject: ' Fix ', destination: 'repo', emblem: 'E', phases: buildDispatchPhases({ working: { key: 'w', label: 'W' } }) }))
  const stage = one(root, 'submit-dispatch-stage')
  assert.equal(stage.querySelector('.dispatch-stage__subject').textContent, 'Fix · repo')
  assert.equal(one(root, 'submit-dispatch-stage-phase-w').dataset.state, 'active')
  assert.equal(stage.querySelector('button, a, input, [tabindex]'), null)
})

test('the badge, the checklist and the disclosure', async () => {
  const badge = render(h(CreationDrawerBadge, { icon: Bot }, 'Proposal')).firstElementChild
  for (const name of CREATION_BADGE_CLASS_NAME.split(' ')) assert.ok(badge.classList.contains(name), name)

  const items = [{ id: 'a', label: 'Project', done: true }, { id: 'b', label: 'Text', done: false }]
  assert.equal(countDoneChecklistItems(items), 1)
  const panel = (list) => h(TooltipProvider, null, h(CreationChecklistPanel, { items: list, progressLabel: (done, total) => `${done}/${total}`, allCompleteLabel: 'Ready' }))
  const view = await mount(panel(items))
  assert.equal(one(view.container, 'creation-checklist-progress').textContent, '1/2')
  assert.equal(one(view.container, 'creation-checklist-seal'), null)
  await view.rerender(panel(items.map((item) => ({ ...item, done: true }))))
  assert.equal(one(view.container, 'creation-checklist-progress').textContent, 'Ready')
  assert.ok(one(view.container, 'creation-checklist-seal'))
  await view.unmount()

  const changes = []
  const more = await mount(h(CreationMoreOptions, { open: false, onOpenChange: (open) => changes.push(open), label: 'More' }, h('i', { 'data-testid': 'body' })))
  assert.equal(one(more.container, 'body'), null)
  await click(more.container.querySelector('button'))
  assert.deepEqual(changes, [true])
  await more.unmount()
})

test('images are picked, listed with their size and removed by id', async () => {
  const button = render(h(ImageUploadButton, { onSelectFiles: () => undefined, isUploading: true, uploadingLabel: 'Sending' }))
  assert.equal(button.querySelector('button').disabled, true)
  assert.equal(button.querySelector('button').textContent, 'Sending')

  assert.equal(renderToStaticMarkup(h(ImagePreviewList, { images: [], onRemove: () => undefined })), '')
  const removed = []
  const view = await mount(h(ImagePreviewList, { images: [{ id: 'x', src: 's', fileName: 'a.png', fileSize: 2048 }], onRemove: (id) => removed.push(id), removeLabel: 'Drop' }))
  assert.match(view.container.textContent, /2\.0 KB/)
  await click(view.container.querySelector('button[title="Drop"]'))
  assert.deepEqual(removed, ['x'])
  await view.unmount()
})

test('the setup strip scrolls past four, marks the active chip and applies by id', async () => {
  const chip = (id) => ({ id, label: '', hiddenNameCount: 2, projectName: 'P', description: 'd', writeCount: 1, readCount: 0, referenceCount: 0 })
  const setups = Array.from({ length: RECENT_SETUP_VISIBLE_COUNT + 1 }, (_, index) => chip(`s${index}`))
  const applied = []
  const view = await mount(h(RecentSetupsStrip, { setups, activeSetupId: 's0', showProjectName: false, restoredText: 'Restored', testIdPrefix: 'proposal', onApply: (id) => applied.push(id) }))
  assert.equal(one(view.container, 'proposal-setup-list').dataset.scrollable, 'true')
  assert.equal(one(view.container, 'proposal-setup-restored').textContent, 'Restored')
  const chips = view.container.querySelectorAll('[data-testid="proposal-setup-chip"]')
  assert.equal(chips[0].getAttribute('aria-pressed'), 'true')
  assert.match(chips[0].textContent, /^P\+2/)
  await click(chips[1])
  assert.deepEqual(applied, ['s1'])
  await view.unmount()
  assert.equal(renderToStaticMarkup(h(RecentSetupsStrip, { setups: [], activeSetupId: null, showProjectName: false, onApply: () => undefined })), '')
})

test('the stylesheets keep their reduced-motion rules', () => {
  for (const file of ['submit-dispatch-stage.css', 'creation-checklist-panel.css']) {
    assert.ok(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8').includes('prefers-reduced-motion: reduce'), file)
  }
})

test('tokens the app may leave undefined fall back to the theme', () => {
  assert.match(CREATION_BADGE_CLASS_NAME, /border-\[color:var\(--creation-badge-border,color-mix\(in_oklab,var\(--primary\)_80%,transparent\)\)\]/)
  const panel = render(h(TooltipProvider, null, h(CreationChecklistPanel, { items: [{ id: 'a', label: 'A', done: true }] })))
  assert.match(panel.querySelector('[data-icon="check"]').className, /bg-\[var\(--status-success-dark,var\(--status-success\)\)\]/)
  const ring = readFileSync(new URL('../progress-ring.css', import.meta.url), 'utf8')
  assert.match(ring, /scale\(var\(--ring-reach, 1\.75\)\)/)
  assert.doesNotMatch(ring, /saga/)
})
