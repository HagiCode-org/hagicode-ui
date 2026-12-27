// The repository summary panel and the diff page parts, moved from the web app.
import { act, h, mount } from './dom.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { FileDiffHeader, FileDiffStateMessage } from '../dist/file-diff-page.js'
import { GitRepositoryBriefPanel } from '../dist/git-repository-brief.js'
import { OptionToggle } from '../dist/option-toggle.js'

const click = (element) => act(async () => element.click())
const byTestId = (root, id) => root.querySelector(`[data-testid="${id}"]`)
const noop = () => {}

const props = { repository: { path: '/a', label: 'a', syncText: 'Synced' }, selectionText: 'Acting on a', onRefresh: noop, onRetry: noop, onPush: noop, onPull: noop, onRebase: noop }

test('without a repository the panel only invites a choice', () => {
  const html = renderToStaticMarkup(h(GitRepositoryBriefPanel, { ...props, repository: null, labels: { emptyDescription: 'Pick one' } }))
  assert.match(html, /Repository summary/)
  assert.match(html, /Pick one/)
  assert.doesNotMatch(html, /<button/)
})

test('every disabled action says why, and the button points at its reason', async () => {
  const view = await mount(
    h(GitRepositoryBriefPanel, {
      ...props,
      aiCompose: { onClick: noop, available: false, needsChanges: true },
      activeRemoteOperation: 'push',
      openRemote: { onClick: noop, enabled: false, disabledReason: 'No remote' },
      multiSelect: true,
      sectionProps: { 'data-tour': 'git-repository-brief' },
      pushProps: { 'data-tour': 'git-push' },
      children: h('p', { id: 'files' }, 'files'),
    }),
  )
  const reasons = [...byTestId(view.container, 'git-action-reasons').children]
  assert.deepEqual(reasons.map((item) => item.textContent), ['A remote operation is running.', 'No remote', 'These actions apply to the repository shown, not to the selection.', 'There are no changes to commit.'])
  const primary = byTestId(view.container, 'git-ai-commit-primary-action')
  assert.ok(primary.disabled)
  assert.equal(primary.getAttribute('aria-describedby'), reasons[3].id)
  const push = view.container.querySelector('[data-tour="git-push"]')
  assert.ok(push.disabled)
  assert.match(push.textContent, /Pushing/)
  assert.ok(view.container.querySelector('[data-tour="git-repository-brief"] #files'))
  await view.unmount()
})

test('the ready cue appears when the action gains changes, and actions report presses', async () => {
  const calls = []
  const compose = (available) => ({ onClick: () => calls.push('compose'), available })
  const view = await mount(h(GitRepositoryBriefPanel, { ...props, aiCompose: compose(false), openDetails: () => calls.push('details') }))
  assert.equal(byTestId(view.container, 'git-ai-commit-ready-cue'), null)
  await view.rerender(h(GitRepositoryBriefPanel, { ...props, aiCompose: compose(true), openDetails: () => calls.push('details') }))
  assert.ok(byTestId(view.container, 'git-ai-commit-ready-cue'))
  await click(byTestId(view.container, 'git-ai-commit-primary-action'))
  await click(byTestId(view.container, 'git-open-repository-drawer-action'))
  assert.deepEqual(calls, ['compose', 'details'])
  await view.unmount()
})

test('an error stands alone until a status has been read, and batch results are listed', () => {
  const alone = renderToStaticMarkup(h(GitRepositoryBriefPanel, { ...props, error: 'Broken' }))
  assert.match(alone, /Broken/)
  assert.match(alone, /Retry/)
  const noted = renderToStaticMarkup(
    h(GitRepositoryBriefPanel, {
      ...props,
      error: 'Broken',
      hasStatus: true,
      stale: true,
      batchSummary: { operation: 'push', operationLabel: 'Push', targetCount: 2, completedCount: 1, successCount: 1, failedCount: 0, skippedCount: 0, inProgress: true, results: [{ repositoryPath: '/a', repositoryLabel: 'a', status: 'skipped' }] },
    }),
  )
  assert.match(noted, /role="alert">Broken/)
  assert.match(noted, /cached Git status/)
  assert.match(noted, /Push results/)
  assert.match(noted, /1 of 2 done/)
  assert.match(noted, /skipped/)
})

test('a diff page words its state, and its toggles keep one option pressed', async () => {
  assert.equal(renderToStaticMarkup(h(FileDiffStateMessage, { message: 'Loading' })), '<p>Loading</p>')
  const header = renderToStaticMarkup(h(FileDiffHeader, { title: 'a.ts', totals: { added: '+1', removed: '-2', note: 'with HEAD' } }))
  assert.match(header, /file-diff-total-added">\+1</)
  assert.doesNotMatch(header, /rounded-md border/)
  const chosen = []
  let retried = 0
  const view = await mount(
    h('div', null, h(OptionToggle, { label: 'View', options: ['unified', 'split'], value: 'unified', optionLabel: (option) => option, onChange: (next) => chosen.push(next) }), h(FileDiffStateMessage, { message: 'Failed', detail: 'why', onRetry: () => retried++ })),
  )
  const buttons = [...view.container.querySelectorAll('button')]
  assert.deepEqual(buttons.slice(0, 2).map((button) => button.getAttribute('aria-pressed')), ['true', 'false'])
  await click(buttons[1])
  await click(buttons[2])
  assert.deepEqual(chosen, ['split'])
  assert.equal(retried, 1)
  await view.unmount()
})
