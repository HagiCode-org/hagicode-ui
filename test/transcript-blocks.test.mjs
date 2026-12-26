// The small blocks of a transcript: documents, orphan results, debug metadata, waiting, quota, code runs and results.
import { click, h, mount, settle } from './dom.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CodeExecutionBlockRenderer, toFencedCode } from '../dist/conversation/code-execution-block-renderer.js'
import { ConversationAwaitingReply, formatAwaitingElapsed } from '../dist/conversation/conversation-awaiting-reply.js'
import { ConversationSkeleton } from '../dist/conversation/conversation-skeleton.js'
import { DocumentBlockRenderer } from '../dist/conversation/document-block-renderer.js'
import { MessageDebugMetadataPanel, normalizeDebugMetadata } from '../dist/conversation/message-debug-metadata-panel.js'
import { OrphanToolResultBlock } from '../dist/conversation/orphan-tool-result-block.js'
import { QuotaNotificationCard } from '../dist/conversation/quota-notification-card.js'
import { ResultBlockRenderer } from '../dist/conversation/result-block-renderer.js'

const $ = (testId) => document.querySelector(`[data-testid="${testId}"]`)

test('a document opens to its full text', async () => {
  const view = await mount(h(DocumentBlockRenderer, { content: { mediaType: 'text/plain', size: 2048, extractedText: 'one\ntwo\nthree\nfour', citations: [{}] } }))
  assert.match($('document-block').textContent, /Document.*Untitled document.*text\/plain 2/)
  assert.equal($('document-citations').textContent, 'Citations 1')
  assert.ok($('document-preview'))
  await click($('document-block').querySelector('button'))
  assert.equal($('document-preview'), null)
  assert.equal($('document-full-text').textContent, 'one\ntwo\nthree\nfour')
  await view.unmount()
})

test('an orphan result folds its text and says when it failed', async () => {
  const view = await mount(h(OrphanToolResultBlock, { content: { toolId: 'toolu_1', resultText: 'a\nb', errorMessage: 'boom' } }))
  assert.match($('orphan-tool-result').textContent, /toolu_1.*Error.*a\.\.\..*2 lines/)
  await click($('orphan-tool-result').querySelector('button'))
  assert.equal($('orphan-tool-result-body').textContent, 'a\nb')
  assert.equal($('orphan-tool-result-error-message').textContent, 'boom')
  await view.unmount()
})

test('debug metadata takes the first alias of each field and hides when it has none', async () => {
  assert.deepEqual(normalizeDebugMetadata({ session_id: ' s ', resumeMode: true, other: 'x', bindingKey: '  ' }), [
    { key: 'sessionId', value: 's' },
    { key: 'resumeMode', value: 'true' },
  ])
  const view = await mount(h(MessageDebugMetadataPanel, { metadata: { other: 'x' } }))
  assert.equal(view.container.innerHTML, '')
  await view.rerender(h(MessageDebugMetadataPanel, { metadata: { sessionId: 's' }, compact: true }))
  await click($('message-debug-metadata-trigger'))
  assert.equal(document.querySelector('dd').textContent, 's')
  await view.unmount()
})

test('the waiting row counts from the start of the run', async () => {
  assert.equal(formatAwaitingElapsed(65_000), '01:05')
  assert.equal(formatAwaitingElapsed(3_600_000), '01:00:00')
  assert.equal(formatAwaitingElapsed(-5), '00:00')
  const view = await mount(h(ConversationAwaitingReply, { startedAt: new Date(Date.now() - 30_000).toISOString(), animate: true }))
  assert.equal($('conversation-awaiting-reply').dataset.motion, 'enter')
  assert.equal($('conversation-awaiting-reply-elapsed').textContent, '00:30')
  await view.rerender(h(ConversationAwaitingReply, { leaving: true }))
  assert.equal($('conversation-awaiting-reply').dataset.motion, 'leave')
  await view.unmount()
})

test('the quota notice offers the other profiles and reports the picking', async () => {
  const calls = []
  const view = await mount(
    h(QuotaNotificationCard, {
      quotaState: { state: 'Suspended', profileId: 'standard' },
      profiles: [{ id: 'standard', name: 'Standard' }, { id: 'priority', name: 'Priority' }],
      getProfileName: (profile) => `${profile.name}!`,
      onPickingProfileChange: (picking) => calls.push(`picking ${picking}`),
      onSwitchProfile: (id) => calls.push(`switch ${id}`),
      onContinueThisWindow: () => calls.push('continue'),
    }),
  )
  assert.match($('quota-notification-card').textContent, /Quota notice - Suspended.*System/)
  await click($('quota-override-continue'))
  await click($('quota-override-switch'))
  assert.equal($('quota-switch-option-standard'), null)
  assert.equal($('quota-switch-option-priority').textContent, 'Priority!')
  await click($('quota-switch-option-priority'))
  assert.deepEqual(calls, ['continue', 'picking true', 'picking false', 'switch priority'])
  await view.rerender(h(QuotaNotificationCard, { quotaState: { state: 'Active' } }))
  assert.equal(view.container.innerHTML, '')
  await view.rerender(h(QuotaNotificationCard, { quotaState: { state: 'NotInEffect' } }))
  assert.equal($('quota-override-continue'), null)
  await view.unmount()
})

test('a code run fences its code past any backticks and marks a failure', async () => {
  assert.equal(toFencedCode('a ``` b\n', 'sh script'), '````\na ``` b\n````')
  const view = await mount(h(CodeExecutionBlockRenderer, { content: { code: 'ls', language: 'bash', errorOutput: 'no', exitCode: 2, executionTimeMs: 1500 }, renderCode: (fenced) => h('pre', { 'data-testid': 'code' }, fenced) }))
  assert.equal($('code').textContent, '```bash\nls\n```')
  assert.equal($('code-execution-meta').textContent, 'Exit code 2 · 1.5s')
  assert.match($('code-execution-meta').className, /text-destructive/)
  assert.equal($('code-execution-error-output').textContent, 'no')
  await view.unmount()
})

test('a result shows a short answer until opened, then its usage', async () => {
  const rendered = []
  const result = Array.from({ length: 9 }, (_, index) => `line ${index}`).join('\n')
  const view = await mount(
    h(ResultBlockRenderer, {
      content: { result, usage: '{"inputTokens":5}', numTurns: 1, durationMs: 1200, totalCostUsd: 0.5 },
      renderMarkdown: (markdown) => {
        rendered.push(markdown)
        return h('p', null, markdown)
      },
    }),
  )
  assert.match(view.container.textContent, /Session Complete.*1 turn.*1\.2s.*\$0\.5000/)
  assert.ok($('result-preview'))
  assert.equal(rendered.length, 0)
  await click(view.container.querySelector('button'))
  await settle()
  assert.equal(rendered.at(-1), result)
  assert.match(view.container.textContent, /input Tokens: 5/)
  await view.unmount()
})

test('the history skeleton has no words', async () => {
  const view = await mount(h(ConversationSkeleton))
  assert.equal(view.container.textContent, '')
  await view.unmount()
})
