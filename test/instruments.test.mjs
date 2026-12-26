// The progress ring, meters and figure readout.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { FlipList } from '../dist/flip-list.js'
import { Meter, SegmentedMeter } from '../dist/meter.js'
import { getProgressTier } from '../dist/progress-tier.js'
import { ProgressRing } from '../dist/progress-ring.js'
import { SectionNav } from '../dist/section-nav.js'
import { StatReadout } from '../dist/stat-readout.js'

test('a ratio is barely begun, under way or done', () => {
  assert.equal(getProgressTier({ completed: 1, total: 4 }), 'start')
  assert.equal(getProgressTier({ completed: 2, total: 4 }), 'mid')
  assert.equal(getProgressTier({ completed: 4, total: 4 }), 'done')
  assert.equal(getProgressTier({ completed: 0, total: 0 }), 'start')
})

test('a full ring marks completion and takes the test id of the app', () => {
  const html = renderToStaticMarkup(h(ProgressRing, { done: 2, total: 2, 'data-testid': 'mine' }))
  assert.match(html, /data-testid="mine"/)
  assert.match(html, /data-complete="true"/)
  assert.match(html, /hagi-ring__check/)
})

test('a meter holds its share to the track and draws no empty segment', () => {
  assert.match(renderToStaticMarkup(h(Meter, { share: 3, mark: -1, barClassName: 'x' })), /width:100%.*left:0%/s)
  const html = renderToStaticMarkup(h(SegmentedMeter, { segments: [{ key: 'a', share: 0, barClassName: 'a' }, { key: 'b', share: 0.5, barClassName: 'b' }] }))
  assert.equal(html.match(/hagi-meter__bar--segment/g).length, 1)
})

test('a small readout keeps its label for screen readers and drops the gauge', () => {
  const props = { icon: () => null, label: 'Tokens', figure: '12', gauge: { ratio: 0.5, label: 'share' } }
  assert.match(renderToStaticMarkup(h(StatReadout, { ...props, size: 'S' })), /class="sr-only">Tokens/)
  assert.doesNotMatch(renderToStaticMarkup(h(StatReadout, { ...props, size: 'S' })), /progressbar/)
  assert.equal(renderToStaticMarkup(h(StatReadout, { ...props, size: 'M' })).match(/data-on=""/g).length, 5)
})

test('a section nav marks its first section and a flip list keeps its children', () => {
  const nav = renderToStaticMarkup(h(SectionNav, { items: [{ id: 'a', label: 'A' }], label: 'Sections', scrollRootRef: { current: null }, itemTestId: (item) => `chip-${item.id}` }))
  assert.match(nav, /aria-current="location"[^>]*data-testid="chip-a"/)
  assert.match(renderToStaticMarkup(h(FlipList, { keys: ['a'] }, h('i', { 'data-flip-key': 'a' }))), /data-flip-key="a"/)
})

test('each stylesheet of the instruments is exported and published', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  for (const name of ['meter.css', 'progress-ring.css', 'stat-readout.css']) {
    assert.equal(pkg.exports[`./${name}`], `./${name}`)
    assert.ok(pkg.files.includes(name))
  }
})
