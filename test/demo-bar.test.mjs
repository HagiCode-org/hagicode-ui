// The web demos' bar: links and buttons from data, no text or product of its own.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { DemoBar } from '../dist/demo-bar.js'

const items = [
  { label: 'Download', href: 'https://example.com/', primary: true, attributes: { 'data-ga-category': 'download' } },
  { label: 'Reset', onClick: () => {} },
]

test('an item with an address is a new-tab link with its attributes, any other one a button', () => {
  const html = renderToStaticMarkup(h(DemoBar, { notice: 'A demo', items }))
  assert.match(html, /<a [^>]*href="https:\/\/example.com\/"[^>]*>Download<\/a>/)
  assert.match(html, /<a [^>]*data-ga-category="download"/)
  assert.match(html, /<a [^>]*target="_blank"/)
  assert.match(html, /<button [^>]*type="button"[^>]*>Reset<\/button>/)
})

test('a message stands in for the notice, on the collapsed bar too', () => {
  for (const collapsed of [false, true]) {
    const html = renderToStaticMarkup(h(DemoBar, { notice: 'A demo', message: 'Not here', collapsed }))
    assert.match(html, /<span role="status"[^>]*>Not here<\/span>/)
    assert.doesNotMatch(html, /A demo/)
  }
})

test('it floats by default, clear of the consent popup, and the top row covers nothing', () => {
  const floating = renderToStaticMarkup(h(DemoBar, { notice: 'A demo' }))
  assert.match(floating, /data-placement="floating"/)
  // Narrow windows lift the bar above the popup; wide ones keep it at the bottom, left of the popup.
  assert.match(floating, /--hagilight-consent-clearance/)
  assert.match(floating, /min-\[75rem\]:in-\[\[data-hagilight-consent-open\]\]:bottom-3/)
  const top = renderToStaticMarkup(h(DemoBar, { notice: 'A demo', placement: 'top' }))
  assert.doesNotMatch(top, /\bfixed\b|consent/)
})

test('it can be collapsed only when something takes the change, under the name given', () => {
  assert.doesNotMatch(renderToStaticMarkup(h(DemoBar, { notice: 'A demo' })), /<button/)
  const html = renderToStaticMarkup(h(DemoBar, { notice: 'A demo', collapseLabel: 'Fold', onCollapsedChange: () => {} }))
  assert.match(html, /<button [^>]*aria-label="Fold"[^>]*aria-expanded="true"/)
})

test('a collapsed bar is one button with the title, which says it expands', () => {
  const html = renderToStaticMarkup(h(DemoBar, { title: 'Demo', notice: 'Made-up data', items, collapsed: true, expandLabel: 'Open', onCollapsedChange: () => {} }))
  assert.equal(html.match(/<button/g).length, 1)
  assert.match(html, /<button [^>]*aria-expanded="false"/)
  assert.match(html, />Demo<\/span><span class="sr-only">Open</)
  assert.doesNotMatch(html, /Made-up data|<a /)
})
