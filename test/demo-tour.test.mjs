// The web demos' guided tours: what can be said without a browser. Running one needs a page to work.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createDemoTours, demoTourHref, DemoTourList } from '../dist/demo-tour.js'

const labels = () => ({ heading: 'Tours', next: 'Next', done: 'Done', close: 'Close', stepCount: '{{total}} steps' })

/** A window with an address, which is all `createDemoTours` touches before a tour runs. */
function visit(href) {
  const window = { location: { href }, history: { state: null, replaceState: (_, __, url) => (window.location.href = String(url)) } }
  globalThis.window = window
  return window
}

test('a tour is listed as a link that starts it from a fresh load', () => {
  assert.equal(demoTourHref('send message'), '/?tour=send+message')
  const tours = [{ id: 'send-message', title: 'Send', summary: 'A message', steps: [{}, {}] }]
  const html = renderToStaticMarkup(h(DemoTourList, { tours, stepCount: '{{total}} steps' }))
  assert.match(html, /<a [^>]*href="\/\?tour=send-message"/)
  assert.match(html, />Send<\/span><span[^>]*>A message<\/span><span[^>]*>2 steps</)
})

test('only the tour the address names is prepared, before the app loads', () => {
  visit('https://demo.example/?tour=b')
  const prepared = []
  const tour = (id) => ({ id, title: id, summary: id, steps: [], prepare: () => prepared.push(id) })
  createDemoTours({ tours: () => [tour('a'), tour('b')], labels })
  assert.deepEqual(prepared, ['b'])
})

test('a name no tour has is taken out of the address, and the rest of it stays', () => {
  const window = visit('https://demo.example/?tour=gone&lang=zh#top')
  createDemoTours({ tours: () => [], labels }).start()
  assert.equal(window.location.href, 'https://demo.example/?lang=zh#top')
})

/** A page whose boot screen is still up, with a hand on the observer and the timeout the tours set. */
function booting() {
  const page = { booted: false, seen: null, timeout: null, watching: false }
  globalThis.document = { querySelector: () => (page.booted ? {} : null), documentElement: {} }
  globalThis.MutationObserver = class {
    constructor(callback) {
      page.seen = callback
    }
    observe() {
      page.watching = true
    }
    disconnect() {
      page.watching = false
    }
  }
  return page
}

test('a tour waits for the page to be ready, and gives up when it never is', (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] })
  const window = visit('https://demo.example/?tour=a')
  const page = booting()
  const failed = []
  const steps = [{ target: 'first' }]
  createDemoTours({ tours: () => [{ id: 'a', title: 'a', summary: 'a', steps }], labels, readySelector: '.booted', onFail: (tour, step) => failed.push([tour.id, step]) }).start()

  // Nothing matches yet, whatever else changes on the page.
  page.seen()
  assert.equal(page.watching, true)
  assert.deepEqual(failed, [])
  assert.equal(window.location.href, 'https://demo.example/?tour=a')

  context.mock.timers.tick(30_000)
  assert.equal(page.watching, false)
  assert.deepEqual(failed, [['a', steps[0]]])
  assert.equal(window.location.href, 'https://demo.example/')
})
