// The Markdown and agent components read English without a provider and take an app's translator with one.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { AgentAvatar } from '../dist/agent-avatar.js'
import { AgentWorkSummaryLine } from '../dist/conversation/agent-work-list.js'
import { ThinkingProcessBlock } from '../dist/conversation/thinking-block.js'
import { UiTextProvider } from '../dist/ui-text.js'

const work = { id: 'a', kind: 'subagent', status: 'running', title: 'Explore', startedAt: '2026-01-01T00:00:00Z', blocksCompletion: false }

test('default text picks the plural and fills the values', () => {
  assert.match(renderToStaticMarkup(h(AgentWorkSummaryLine, { items: [work] })), /Running: 1 subagent</)
  assert.match(renderToStaticMarkup(h(AgentWorkSummaryLine, { items: [work, { ...work, id: 'b' }] })), /Running: 2 subagents</)
})

test('an app translator replaces the default text', () => {
  const html = renderToStaticMarkup(h(UiTextProvider, { t: (key) => `[${key}]` }, h(ThinkingProcessBlock, { content: 'one' })))
  assert.match(html, /\[chat\.messageRenderer\.thinkingProcess\]/)
})

test('an agent without an image shows its letters', () => {
  assert.match(renderToStaticMarkup(h(AgentAvatar, { name: 'Open Code' })), /data-agent-avatar="fallback"[^>]*>OC</)
})

test('a diagram is capped at the width of its viewBox', async () => {
  const { capToNaturalWidth } = await import('../dist/markdown/mermaid-natural-size.js')
  const host = (viewBox) => {
    const svg = { style: {}, getAttribute: () => viewBox }
    return { svg, querySelector: () => svg }
  }

  const drawn = host('-8 -8 412.5 96')
  capToNaturalWidth(drawn)
  assert.equal(drawn.svg.style.maxWidth, '412.5px')

  const unsized = host(null)
  capToNaturalWidth(unsized)
  assert.equal(unsized.svg.style.maxWidth, undefined)

  capToNaturalWidth({ querySelector: () => null })
})
