// The demo gallery: every example is catalogued, and search finds components by either language.
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { test } from 'node:test'
import { bestMatch, CATEGORIES, ENTRIES, searchEntries } from '../demo/catalog.ts'

const ids = (query) => searchEntries(query).map((entry) => entry.id)

test('every example has one catalog entry with both languages, and no entry lacks its file', () => {
  const files = readdirSync(new URL('../demo/examples/', import.meta.url)).map((file) => file.replace(/\.tsx$/, ''))
  assert.deepEqual(ENTRIES.map((entry) => entry.id).sort(), files.sort())
  for (const entry of ENTRIES) {
    assert.ok(entry.name.en && entry.name.zh && entry.summary.en && entry.summary.zh, entry.id)
    assert.ok(CATEGORIES.some((category) => category.id === entry.category), entry.id)
  }
})

test('search matches Chinese and English aliases, names and categories', () => {
  for (const id of ['dialog', 'alert-dialog', 'sheet']) assert.ok(ids('弹窗').includes(id), id)
  assert.ok(ids('modal').includes('dialog'))
  assert.ok(ids('dropdownmenu').includes('dropdown-menu'))
  assert.ok(ids('表单').includes('checkbox'))
  assert.deepEqual(ids('no-such-thing'), [])
  assert.equal(ids('').length, ENTRIES.length)
})

test('every word of a query must match, and Enter opens the closest name', () => {
  assert.deepEqual(ids('alert dialog')[0], 'alert-dialog')
  for (const query of ['dialog', 'Dialog', '对话框']) assert.equal(bestMatch(query, searchEntries(query)).id, 'dialog', query)
  assert.equal(bestMatch('button', searchEntries('button')).id, 'button')
})
