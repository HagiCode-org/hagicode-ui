// Class and value hooks added in 0.8.0. Without the new props, the markup is what it was before.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Dialog, DialogOverlay } from '../dist/dialog.js'
import { Progress } from '../dist/progress.js'
import { ScrollArea } from '../dist/scroll-area.js'

// The class attribute of the first tag that carries `data-slot="<slot>"`.
function classOf(html, slot) {
  const tag = html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0]
  assert.ok(tag, `no element with data-slot="${slot}" in the markup`)
  return tag.match(/ class="([^"]*)"/)?.[1] ?? ''
}

const VIEWPORT_CLASS =
  'size-full rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1'

test('progress: value reaches the progressbar as aria-valuenow', () => {
  const tag = renderToStaticMarkup(h(Progress, { value: 40 })).match(/<[^>]*role="progressbar"[^>]*>/)[0]
  assert.match(tag, /\baria-valuenow="40"/)
})

test('progress: without a value there is no aria-valuenow, as before', () => {
  const html = renderToStaticMarkup(h(Progress))
  assert.match(html, /role="progressbar"/)
  assert.doesNotMatch(html, /aria-valuenow/)
})

test('progress: a zero value is reported as zero', () => {
  assert.match(renderToStaticMarkup(h(Progress, { value: 0 })), /aria-valuenow="0"/)
})

test('scroll area: viewportClassName is merged after the viewport classes', () => {
  const html = renderToStaticMarkup(h(ScrollArea, { viewportClassName: 'p-2 bg-red-500' }, 'x'))
  const classes = classOf(html, 'scroll-area-viewport')
  assert.ok(classes.startsWith(VIEWPORT_CLASS), classes)
  assert.ok(classes.endsWith(' p-2 bg-red-500'), classes)
})

test('scroll area: the default viewport classes are unchanged', () => {
  assert.equal(classOf(renderToStaticMarkup(h(ScrollArea, {}, 'x')), 'scroll-area-viewport'), VIEWPORT_CLASS)
})

test('scroll area: scrollBarClassName is merged onto the scrollbar', () => {
  const html = renderToStaticMarkup(h(ScrollArea, { type: 'always', scrollBarClassName: 'bg-red-500' }, 'x'))
  const classes = classOf(html, 'scroll-area-scrollbar')
  assert.match(classes, /touch-none/)
  assert.match(classes, /bg-red-500$/)
})

test('scroll area: the default scrollbar classes are unchanged', () => {
  const plain = classOf(renderToStaticMarkup(h(ScrollArea, { type: 'always' }, 'x')), 'scroll-area-scrollbar')
  const withEmpty = classOf(renderToStaticMarkup(h(ScrollArea, { type: 'always', scrollBarClassName: '' }, 'x')), 'scroll-area-scrollbar')
  assert.equal(withEmpty, plain)
})

test('dialog overlay: className is merged after the overlay classes', () => {
  const html = renderToStaticMarkup(h(Dialog, { open: true }, h(DialogOverlay, { forceMount: true, className: 'bg-red-500' })))
  const classes = classOf(html, 'dialog-overlay')
  assert.match(classes, /^shell-drawer-overlay /)
  assert.match(classes, /bg-red-500$/)
})
