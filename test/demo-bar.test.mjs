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

test('a message stands in for the notice', () => {
  const html = renderToStaticMarkup(h(DemoBar, { notice: 'A demo', message: 'Not here' }))
  assert.match(html, /<span role="status"[^>]*>Not here<\/span>/)
  assert.doesNotMatch(html, /A demo/)
})

test('it floats above the consent popup by default, and the top row covers nothing', () => {
  const floating = renderToStaticMarkup(h(DemoBar, { notice: 'A demo' }))
  assert.match(floating, /data-placement="floating"/)
  assert.match(floating, /--hagilight-consent-clearance/)
  const top = renderToStaticMarkup(h(DemoBar, { notice: 'A demo', placement: 'top' }))
  assert.doesNotMatch(top, /\bfixed\b/)
})

test('the close button appears only when closing does something, under the name given', () => {
  assert.doesNotMatch(renderToStaticMarkup(h(DemoBar, { notice: 'A demo' })), /<button/)
  assert.match(renderToStaticMarkup(h(DemoBar, { notice: 'A demo', closeLabel: 'Hide', onClose: () => {} })), /aria-label="Hide"/)
})

test('on a narrow page the close button keeps to the corner, never a line of its own', () => {
  const html = renderToStaticMarkup(h(DemoBar, { notice: 'A demo', onClose: () => {} }))
  assert.match(html, /<button [^>]*max-sm:absolute/)
  assert.match(html, /<span role="status" class="[^"]*max-sm:w-full/)
})
