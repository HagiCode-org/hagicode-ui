// Batch two from the web app: header actions, row marks, time formats, the trigger colour slot and two hooks.
import { act, h, mount } from './dom.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { mock, test } from 'node:test'
import { createRef, useLayoutEffect } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { HeaderActionButton, HeaderActionGroupDivider } from '../dist/header-action-button.js'
import { ProgressRing } from '../dist/progress-ring.js'
import { RunningBorderHighlight } from '../dist/running-border-highlight.js'
import { buildScheduledMarkerText, ScheduledMessageMarker } from '../dist/scheduled-message-marker.js'
import { formatCompactRecency, formatDateTimeLocalized, formatFullDate, formatRelativeTime, resolveRecencySpan } from '../dist/timestamp.js'
import { distinctSlots, slotsGradient, triggerHueSlot } from '../dist/trigger-hue.js'
import { useDocumentVisibility } from '../dist/use-document-visibility.js'
import { ROOMY_DENSITY_QUERY, useRoomyDensity } from '../dist/use-roomy-density.js'

const NOW = Date.parse('2026-11-12T12:00:00.000Z')
const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const ago = (ms) => new Date(NOW - ms).toISOString()

test('a header action carries its data attributes, takes the app’s and gives its ref at layout time', async () => {
  const ref = createRef()
  let atLayout
  function Header() {
    useLayoutEffect(() => {
      atLayout = ref.current
    }, [])
    return h(HeaderActionButton, { ref, actionId: 'theme-selector', 'data-tour': 'theme-selector', layout: 'icon' }, 'T')
  }
  const view = await mount(h(Header))
  const button = view.container.querySelector('button')
  assert.equal(atLayout, button)
  assert.equal(button.type, 'button')
  assert.equal(button.dataset.headerAction, 'theme-selector')
  assert.equal(button.dataset.headerAccent, 'neutral')
  assert.equal(button.dataset.headerLayout, 'icon')
  assert.equal(button.dataset.size, 'icon')
  assert.equal(button.dataset.tour, 'theme-selector')
  assert.equal(button.hasAttribute('data-monitor-status'), false)
  await view.unmount()
})

test('a header action can be a link, shows a monitor status and keeps its own radius and height', () => {
  const link = renderToStaticMarkup(h(HeaderActionButton, { actionId: 'support', asChild: true }, h('a', { href: '#s' }, 'Support')))
  assert.match(link, /^<a /)
  assert.doesNotMatch(link, /type=/)
  const wizard = renderToStaticMarkup(h(HeaderActionButton, { actionId: 'setup', accent: 'wizard', monitorStatus: 'unhealthy' }))
  assert.match(wizard, /data-monitor-status="unhealthy"/)
  assert.match(wizard, /class="[^"]*\brounded-xl\b/)
  assert.match(wizard, /class="[^"]*\bh-9\b/)
  assert.doesNotMatch(wizard, /class="[^"]*\bh-7\b/)
  assert.match(renderToStaticMarkup(h(HeaderActionGroupDivider)), /aria-hidden="true" data-header-divider=""/)
})

test('a ring with a label is a focusable progressbar; without one it stays decorative', async () => {
  const plain = renderToStaticMarkup(h(ProgressRing, { done: 1, total: 4 }))
  assert.match(plain, /^<span aria-hidden="true" data-testid="progress-ring"/)
  assert.doesNotMatch(plain, /role=|tabindex/)

  const ref = createRef()
  const view = await mount(h(ProgressRing, { ref, done: 5, total: 4, label: '4 of 4', tooltip: '4 of 4', className: 'size-5' }))
  const ring = view.container.querySelector('[role="progressbar"]')
  assert.equal(ref.current, ring)
  assert.equal(ring.tabIndex, 0)
  assert.equal(ring.hasAttribute('aria-hidden'), false)
  for (const [name, value] of [['aria-label', '4 of 4'], ['aria-valuetext', '4 of 4'], ['aria-valuemin', '0'], ['aria-valuemax', '4'], ['aria-valuenow', '4']]) {
    assert.equal(ring.getAttribute(name), value, name)
  }
  assert.match(ring.className, /\bsize-5\b/)
  assert.doesNotMatch(ring.className, /\bsize-6\b/)
  await act(async () => ring.focus())
  assert.match(document.querySelector('[data-slot="tooltip-content"]').textContent, /4 of 4/)
  await view.unmount()
})

test('relative time counts seconds by default and, for `minute`, reads under a minute as now and counts weeks', () => {
  const second = (ms, options) => formatRelativeTime(ago(ms), 'en', { now: NOW, ...options })
  assert.equal(second(45 * SECOND), '45 seconds ago')
  assert.equal(second(59_600), '1 minute ago')
  assert.equal(second(21 * DAY), '21 days ago')
  assert.equal(second(3 * MINUTE, { style: 'narrow' }), '3m ago')
  assert.equal(second(-3 * DAY), 'now')

  const minute = (ms) => formatRelativeTime(ago(ms), 'en', { now: NOW, precision: 'minute' })
  for (const [ms, text] of [
    [30 * SECOND, 'now'],
    [59_600, 'now'],
    [MINUTE, '1 minute ago'],
    [23 * HOUR, '23 hours ago'],
    [DAY, 'yesterday'],
    [6 * DAY, '6 days ago'],
    [7 * DAY, 'last week'],
    [29 * DAY, '4 weeks ago'],
    [30 * DAY, 'last month'],
    [364 * DAY, '12 months ago'],
    [800 * DAY, '2 years ago'],
  ]) {
    assert.equal(minute(ms), text, String(ms))
  }

  assert.equal(formatRelativeTime('nope', 'en'), '')
  assert.equal(formatRelativeTime('', 'en', { invalidValue: 'Unknown time' }), 'Unknown time')
  assert.equal(formatRelativeTime(ago(5 * MINUTE), 'de-DE', { now: NOW }), 'vor 5 Minuten')
  assert.equal(formatRelativeTime(ago(5 * MINUTE), 'not a locale!!', { now: NOW }), '5 minutes ago')
})

test('absolute and compact times follow the locale and say what to show for a bad value', () => {
  assert.equal(formatDateTimeLocalized('2026-11-12T12:34:56.000Z', 'de-DE', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' }), '12. November 2026')
  assert.equal(formatDateTimeLocalized(null, 'en'), 'Unknown time')
  assert.equal(formatDateTimeLocalized('nope', 'en', { invalidValue: '' }), '')
  assert.match(formatFullDate('2026-11-12T12:34:56.000Z', 'en-US'), /Nov 12, 2026/)
  assert.equal(formatFullDate('nope', 'en', '—'), '—')
  assert.deepEqual(resolveRecencySpan(45 * DAY), { unit: 'month', value: 1 })
  assert.equal(formatCompactRecency(ago(5 * HOUR), 'en-US', NOW), '5h')
  assert.equal(formatCompactRecency('nope', 'en-US', NOW), '')
})

const marker = { count: 3, nextAtUtc: '2026-11-20T06:30:00.000Z', now: new Date('2026-11-20T10:00:00.000Z'), timeZone: 'Asia/Shanghai', locale: 'en-GB' }

test('the scheduled marker shows the zone’s time and the count, in English or the app’s words', () => {
  const html = renderToStaticMarkup(h(ScheduledMessageMarker, { ...marker, className: 'mine' }))
  assert.match(html, /role="img" aria-label="3 scheduled messages, next due 20 Nov 2026, 14:30 \(Asia\/Shanghai\)"/)
  assert.match(html, /data-scheduled-message-marker=""/)
  assert.match(html, />Scheduled<.*>14:30<.*>×3</)
  assert.match(html, /grid-cols-\[auto_minmax\(0,1fr\)_auto_auto\] mine/)

  const text = buildScheduledMarkerText({ ...marker, count: 1 }, { label: '定时', ariaLabel: ({ count }) => `${count} 条` })
  assert.equal(text.label, '定时')
  assert.equal(text.ariaLabel, '1 条')
  assert.equal(text.countText, null)
  assert.match(text.tooltip, /^Scheduled message at /)

  for (const nothing of [{ count: 0 }, { nextAtUtc: null }, { nextAtUtc: 'not-a-time' }]) {
    assert.equal(renderToStaticMarkup(h(ScheduledMessageMarker, { ...marker, ...nothing })), '')
  }
})

test('a running row takes the highlight class and an idle row only its own', () => {
  const row = (isActive) => renderToStaticMarkup(h(RunningBorderHighlight, { isActive, className: 'row' }, 'x'))
  assert.equal(row(false), '<div class="row">x</div>')
  assert.equal(row(true), '<div class="hagi-running-highlight row">x</div>')
})

test('a trigger keeps the slot the web app gave it', () => {
  // FNV-1a of `projectId\0triggerId` modulo ten.
  assert.deepEqual([triggerHueSlot('p1', 'nightly'), triggerHueSlot('p2', 'nightly'), triggerHueSlot('project', 'trigger-7'), triggerHueSlot('p', '每晚')], [5, 4, 6, 6])
  assert.equal(slotsGradient([]), undefined)
  assert.equal(slotsGradient([3]), 'var(--trigger-hue-3)')
  assert.equal(slotsGradient([1, 4]), 'conic-gradient(var(--trigger-hue-1) 0.00% 50.00%, var(--trigger-hue-4) 50.00% 100.00%)')
  assert.deepEqual(distinctSlots([2, 5, 2, 1, 5]), [2, 5, 1])
})

test('the density hook follows the 128rem query and the visibility hook follows the page', async () => {
  let matches = false
  const listeners = new Set()
  window.matchMedia = mock.fn((query) => ({
    get matches() {
      return matches
    },
    media: query,
    addEventListener: (_, listener) => listeners.add(listener),
    removeEventListener: (_, listener) => listeners.delete(listener),
  }))
  let hidden = false
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden })

  const Probe = () => h('p', null, `${useRoomyDensity()} ${useDocumentVisibility()}`)
  const view = await mount(h(Probe))
  assert.equal(view.container.textContent, 'false true')
  assert.ok(window.matchMedia.mock.calls.every((call) => call.arguments[0] === ROOMY_DENSITY_QUERY))

  matches = true
  hidden = true
  await act(async () => {
    listeners.forEach((listener) => listener())
    document.dispatchEvent(new window.Event('visibilitychange'))
  })
  assert.equal(view.container.textContent, 'true false')
  await view.unmount()
  assert.equal(listeners.size, 0)
  hidden = false
  assert.equal(renderToStaticMarkup(h(Probe)), '<p>false true</p>')
})

test('each new stylesheet is exported and published, and the new defaults hold no literal colour', () => {
  const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8')
  const pkg = JSON.parse(read('package.json'))
  for (const name of ['header-action-button.css', 'running-border-highlight.css']) {
    assert.equal(pkg.exports[`./${name}`], `./${name}`)
    assert.ok(pkg.files.includes(name))
    assert.doesNotMatch(read(name).replace(/\/\*[\s\S]*?\*\//g, ''), /#[0-9a-f]{3,8}\b|rgb\(|hsl\(|\bwhite [0-9]|\bblack [0-9]/i)
  }
})
