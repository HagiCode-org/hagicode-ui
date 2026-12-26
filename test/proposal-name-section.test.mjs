// The proposal name section and its correction button: what each mode shows and which callback each button runs.
import { click, h, mount } from './dom.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { CorrectionButton } from '../dist/correction-button.js'
import { ProposalNameSection } from '../dist/proposal-name-section.js'

const calls = []
const callbacks = { onCopy: () => calls.push('copy'), onCorrect: () => calls.push('correct'), onAIRepair: () => calls.push('repair') }
const section = (props) => h(ProposalNameSection, { name: 'add-login', folderPath: '/p/openspec/changes/add-login', ...callbacks, ...props })
const byName = (container, name) => [...container.querySelectorAll('button')].filter((button) => (button.getAttribute('aria-label') ?? button.title) === name)

async function clicked(element) {
  calls.length = 0
  await click(element)
  return calls.join()
}

test('complete files show the name, its folder, the status and a quiet correct button', async () => {
  const view = await mount(section())
  assert.equal(view.container.firstElementChild.dataset.mode, 'complete')
  assert.match(view.container.textContent, /Idea name:add-login\/p\/openspec\/changes\/add-loginFiles complete/)
  const [correct] = byName(view.container, 'Correct proposal name')
  assert.match(correct.className, /proposal-correction-trigger--normal/)
  assert.equal(await clicked(correct), 'correct')
  assert.equal(await clicked(byName(view.container, 'Copy idea name')[0]), 'copy')
  assert.equal(view.container.querySelector('.proposal-action-surface--banner'), null)
  await view.unmount()
})

test('missing files warn and offer correction twice', async () => {
  const view = await mount(section({ mode: 'warning', filesMissing: true }))
  assert.match(view.container.textContent, /Files missing/)
  const [corner] = byName(view.container, 'Proposal files missing, click to correct')
  assert.match(corner.className, /proposal-correction-trigger--warning/)
  assert.equal(await clicked(corner), 'correct')
  const banner = view.container.querySelector('.proposal-correction-banner-action--warning')
  assert.equal(await clicked(banner), 'correct')
  await view.unmount()
})

test('a generation failure offers repair on both buttons, and correction only without a repair', async () => {
  const view = await mount(section({ mode: 'generation-failure', filesMissing: true }))
  const [corner] = byName(view.container, 'Click to have AI regenerate the proposal assets')
  assert.equal(await clicked(corner), 'repair')
  assert.equal(await clicked(view.container.querySelector('.proposal-correction-banner-action--repair')), 'repair')
  await view.rerender(section({ mode: 'generation-failure', filesMissing: true, onAIRepair: undefined }))
  assert.equal(await clicked(byName(view.container, 'Proposal files missing, click to correct')[0]), 'correct')
  assert.equal(view.container.querySelector('.proposal-action-surface--banner'), null)
  await view.unmount()
})

test('waiting and detecting show no action banner; detecting shows no status and disables correction', async () => {
  const view = await mount(section({ mode: 'waiting', filesMissing: true }))
  assert.match(view.container.textContent, /Waiting for files/)
  assert.equal(view.container.querySelector('.proposal-action-surface--banner'), null)
  await view.rerender(section({ mode: 'detecting' }))
  assert.equal(view.container.querySelector('.proposal-name-status, .proposal-name-section-divider'), null)
  assert.equal(byName(view.container, 'Correct proposal name')[0].disabled, true)
  await view.unmount()
})

test('the app’s texts replace the English ones, and without onCorrect there is no correction button', async () => {
  const view = await mount(section({ mode: 'warning', onCorrect: undefined, copied: true, labels: { name: '想法名称', copied: '已复制' } }))
  assert.match(view.container.textContent, /想法名称:/)
  assert.equal(view.container.querySelectorAll('button').length, 1)
  assert.equal(view.container.querySelector('button').title, '已复制')
  assert.match(view.container.querySelector('button').className, /bg-green-600/)
  await view.unmount()
})

test('a correction button on its own takes its texts from props', async () => {
  const view = await mount(h(CorrectionButton, { tone: 'repair', label: 'Fix', tooltip: 'Fix it' }))
  const button = view.container.querySelector('button')
  assert.equal(button.getAttribute('aria-label'), 'Fix it')
  assert.equal(button.textContent, 'Fix')
  assert.match(button.className, /proposal-action-surface.*proposal-correction-trigger--repair/)
  await view.unmount()
})

test('the stylesheets keep the hooks, the zero-specificity defaults and reduced motion', () => {
  const css = readFileSync(new URL('../proposal.css', import.meta.url), 'utf8')
  assert.match(css, /:where\(:root\) \{\s*--proposal-name-surface-bg/)
  for (const name of ['name-section-surface', 'action-surface', 'correction-trigger--warning', 'correction-banner-action--repair']) assert.match(css, new RegExp(`\\.proposal-${name}`))
  assert.match(css, /prefers-reduced-motion: reduce/)
  const arrival = readFileSync(new URL('../remote-input-arrival.css', import.meta.url), 'utf8')
  assert.match(arrival, /@property --remote-arrival-angle/)
  assert.match(arrival, /prefers-reduced-motion: reduce/)
})

test('the default wording names no file of an app, and the app’s wording replaces it', async () => {
  for (const mode of ['complete', 'warning']) {
    const view = await mount(section({ mode }))
    assert.doesNotMatch(view.container.textContent, /\.md\b/, mode)
    await view.rerender(section({ mode, labels: { infoMessage: 'see plan.md', warningMessage: 'no plan.md' } }))
    assert.match(view.container.textContent, /plan\.md/, mode)
    await view.unmount()
  }
})
