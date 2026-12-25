// The web demos' guided tours: what can be said without a browser. Running one needs a page to work.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createDemoTours, demoTourHref, DemoTourBrowser, DemoTourList, filterDemoTours } from '../dist/demo-tour.js'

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
  assert.match(html, />Send<\/span><span[^>]*>A message<\/span><span[^>]*><span[^>]*>2 steps</)
  // Nothing registered an icon, so no column is kept for one.
  assert.doesNotMatch(html, /demo-tour-icon/)
  const unfiled = renderToStaticMarkup(h(DemoTourList, { tours, catalogs: [{ id: 'x', title: 'X', icon: () => null }], stepCount: '{{total}} steps' }))
  assert.doesNotMatch(unfiled, /demo-tour-icon/)
})

const Icon = () => h('i', { 'data-icon': 'chat' })
const catalogs = [
  { id: 'sessions', title: '会话', icon: Icon },
  { id: 'git', title: 'Git' },
  { id: 'unused', title: 'Unused' },
]
const rich = [
  { id: 'send', title: 'Send a message', summary: 'Ask for a change', catalog: 'sessions', level: 'beginner', tags: ['chat'], steps: [] },
  { id: 'review', title: 'Review changes', summary: 'Read the diff', catalog: 'git', level: 'basic', tags: ['diff', 'chat'], keywords: '代码审查', steps: [] },
  { id: 'rebase', title: 'Rebase', summary: 'Rewrite history', catalog: 'git', level: 'advanced', steps: [] },
]
const ids = (query) => filterDemoTours(rich, catalogs, query).map((tour) => tour.id)

test('the search takes every word, from the texts, the tags, the catalog and the keywords', () => {
  assert.deepEqual(ids({}), ['send', 'review', 'rebase'])
  assert.deepEqual(ids({ query: '  SEND message ' }), ['send'])
  assert.deepEqual(ids({ query: 'chat' }), ['send', 'review'])
  assert.deepEqual(ids({ query: '会话' }), ['send'])
  assert.deepEqual(ids({ query: '代码审查' }), ['review'])
  assert.deepEqual(ids({ query: 'send diff' }), [])
})

test('the filters narrow each other, and any one of the chosen tags is enough', () => {
  assert.deepEqual(ids({ catalog: 'git' }), ['review', 'rebase'])
  assert.deepEqual(ids({ catalog: 'git', level: 'advanced' }), ['rebase'])
  assert.deepEqual(ids({ tags: ['diff'] }), ['review'])
  assert.deepEqual(ids({ tags: ['diff', 'chat'] }), ['send', 'review'])
  assert.deepEqual(ids({ catalog: 'sessions', level: 'basic' }), [])
})

test('the browser offers the filters the tours carry, and shows their icons and levels', () => {
  const html = renderToStaticMarkup(h(DemoTourBrowser, { tours: rich, catalogs, labels: { stepCount: '{{total}} steps', basic: '基础' } }))
  assert.match(html, /aria-label="Search tours"/)
  assert.match(html, /<nav aria-label="Catalogs"/)
  assert.doesNotMatch(html, /Unused/)
  for (const name of ['Beginner', '基础', 'Advanced', '#chat', '#diff']) assert.match(html, new RegExp(`>(<!-- -->)?${name.replace('#', '#(<!-- -->)?')}<`))
  assert.match(html, /data-icon="chat"/)

  const plain = renderToStaticMarkup(h(DemoTourBrowser, { tours: [{ id: 'a', title: 'A', summary: 'a', steps: [] }], labels: { stepCount: '{{total}} steps' } }))
  assert.doesNotMatch(plain, /<nav|aria-label="Level"|aria-label="Tags"/)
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
