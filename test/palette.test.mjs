// The command palette's matching, grouping and recent entries, and the keycaps of a shortcut.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { filterPaletteEntries, groupsInOrder, RECENT_PALETTE_GROUP } from '../dist/palette/filter.js'
import { PALETTE_MATCH_SCORES, scorePaletteMatch } from '../dist/palette/match.js'
import { readRecentPaletteIds, recordRecentPaletteId } from '../dist/palette/recent.js'
import { getPaletteSources, registerPaletteSource } from '../dist/palette/sources.js'
import { ShortcutKeys } from '../dist/shortcut-keys.js'

const groups = [
  { id: 'commands', scope: 'commands' },
  { id: 'settings', scope: 'settings', showWhenEmpty: false, maxResults: 1 },
]
const entry = (id, group, label) => ({ id, group, label, search: label })
const entries = [entry('a', 'commands', 'Open board'), entry('b', 'commands', 'Open vault'), entry('c', 'settings', 'Theme'), entry('d', 'settings', 'Theme colours')]
const ids = (query, options) => filterPaletteEntries(entries, query, groups, options).map((item) => item.id)

test('an empty query lists recent entries first and leaves out a group that waits for typing', () => {
  const list = filterPaletteEntries(entries, '', groups, { recentIds: ['b'] })
  assert.deepEqual(list.map((item) => item.id), ['b', 'a'])
  assert.deepEqual(groupsInOrder(list), [RECENT_PALETTE_GROUP, 'commands'])
})

test('a prefix narrows to its scope, and a group is cut at its limit', () => {
  assert.deepEqual(ids('#'), ['c'])
  assert.deepEqual(ids('#theme'), ['c'])
  assert.deepEqual(ids('>vault'), ['b'])
  assert.deepEqual(ids('!vault', { prefixes: { '!': 'commands' } }), ['b'])
})

test('matching ranks an exact label over a prefix over letters in order', () => {
  assert.equal(scorePaletteMatch('theme', 'theme', ''), PALETTE_MATCH_SCORES.exact)
  assert.equal(scorePaletteMatch('the', 'theme', ''), PALETTE_MATCH_SCORES.prefix)
  assert.ok(scorePaletteMatch('gst', 'general settings', '') >= PALETTE_MATCH_SCORES.subsequence)
  assert.equal(scorePaletteMatch('zz', 'theme', ''), null)
})

test('recent ids are kept under the key the app names', () => {
  const stored = new Map()
  globalThis.window = { localStorage: { getItem: (key) => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) } }
  try {
    recordRecentPaletteId('one', 'app-recent')
    recordRecentPaletteId('two', 'app-recent')
    assert.deepEqual(readRecentPaletteIds('app-recent'), ['two', 'one'])
    assert.deepEqual(readRecentPaletteIds(), [])
  } finally {
    delete globalThis.window
  }
})

test('a registered source leaves when its removal runs', () => {
  const remove = registerPaletteSource({ id: 's', groupLabelKey: 's', scope: 'settings', showWhenEmpty: true, maxResults: 3, getEntries: () => [] })
  assert.equal(getPaletteSources().length, 1)
  remove()
  assert.equal(getPaletteSources().length, 0)
})

test('keycaps read the modifier names the app gives', () => {
  const tokens = [{ kind: 'modifier', name: 'ctrl' }, { kind: 'key', value: 'K' }]
  assert.match(renderToStaticMarkup(h(ShortcutKeys, { tokens })), />Ctrl<\/kbd> <kbd[^>]*>K</)
  assert.match(renderToStaticMarkup(h(ShortcutKeys, { tokens, modifierLabels: { ctrl: 'Strg' } })), />Strg</)
})
