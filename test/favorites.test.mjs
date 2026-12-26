// The saved setups of the creation drawers: the list, the overwrite question and the name prompt.
import { click, h, mount, settle } from './dom.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { FavoriteLoadConfirmDialog } from '../dist/favorite-load-confirm-dialog.js'
import { FavoritesListPopover } from '../dist/favorites-list-popover.js'
import { SaveFavoritePrompt } from '../dist/save-favorite-prompt.js'

const $ = (testId) => document.querySelector(`[data-testid="${testId}"]`)

test('a saved row loads, and its delete button does not load it', async () => {
  const calls = []
  const view = await mount(
    h(FavoritesListPopover, {
      favorites: [{ id: 'a', name: 'Weekly', createdAt: '2026-01-02T00:00:00Z' }],
      open: true,
      onOpenChange: () => undefined,
      onLoad: (id) => calls.push(`load ${id}`),
      onDelete: (id) => calls.push(`delete ${id}`),
      triggerLabel: 'Favorites',
      title: 'Saved',
      emptyLabel: 'None',
      formatCreatedAt: () => 'today',
      testIdPrefix: 'preset-task',
    }),
  )
  await settle()
  assert.ok($('preset-task-load-favorite-trigger'))
  assert.match($('preset-task-favorite-item-a').textContent, /Weeklytoday/)
  await click($('preset-task-favorite-delete-a'))
  await click($('preset-task-favorite-item-a'))
  assert.deepEqual(calls, ['delete a', 'load a'])
  await view.unmount()
})

test('the overwrite question confirms or cancels', async () => {
  const calls = []
  const view = await mount(
    h(FavoriteLoadConfirmDialog, { open: true, title: 'T', description: 'Replace Weekly?', cancelLabel: 'No', confirmLabel: 'Yes', onConfirm: () => calls.push('yes'), onCancel: () => calls.push('no') }),
  )
  await settle()
  assert.match($('favorite-load-confirm-dialog').textContent, /Replace Weekly\?/)
  await click($('favorite-load-confirm-confirm'))
  assert.equal(calls[0], 'yes')
  await view.unmount()
})

test('the name prompt saves a trimmed, accepted name only', async () => {
  const saved = []
  const view = await mount(
    h(SaveFavoritePrompt, {
      open: true,
      initialName: '  a..b ',
      title: 'Save',
      description: 'Name it',
      cancelLabel: 'No',
      confirmLabel: 'Yes',
      nameInvalidError: 'Bad',
      isValidName: (name) => name.length > 0 && !name.includes('..'),
      testIdPrefix: 'preset-task',
      onOpenChange: () => undefined,
      onConfirm: (name) => saved.push(name),
    }),
  )
  await settle()
  assert.equal($('preset-task-save-favorite-error').textContent, 'Bad')
  assert.equal($('preset-task-save-favorite-confirm').disabled, true)
  await view.unmount()

  const ok = await mount(h(SaveFavoritePrompt, { open: true, initialName: ' Weekly ', title: 'S', description: 'd', cancelLabel: 'No', confirmLabel: 'Yes', onOpenChange: () => undefined, onConfirm: (name) => saved.push(name) }))
  await settle()
  await click($('saved-save-favorite-confirm'))
  assert.deepEqual(saved, ['Weekly'])
  await ok.unmount()
})
