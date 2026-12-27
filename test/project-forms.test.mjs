// Batch thirty from the web app: adding projects in a batch, the project page, its icon and the repository icon picker.
import { click, h, mount, settle } from './dom.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BatchCreateResults } from '../dist/batch-create-results.js'
import { FolderSelector } from '../dist/folder-selector.js'
import { GitRepoList } from '../dist/git-repo-list.js'
import { LucideIconPickerDialog, lucideIconPickerDialogLabels } from '../dist/lucide-icon-picker-dialog.js'
import { DEFAULT_REPOSITORY_ICON_POOL, findLucideRepositoryIcon, LUCIDE_REPOSITORY_ICONS } from '../dist/lucide-repository-icons.js'
import { MetadataEditor } from '../dist/metadata-editor.js'
import { ProjectDetailDescription, ProjectDetailHeader, ProjectDetailLayout } from '../dist/project-detail-layout.js'
import { ProjectIconSettings } from '../dist/project-icon-settings.js'

const button = (root, text) => [...root.querySelectorAll('button')].find((element) => element.textContent.trim() === text)

test('batch results name the successes and failures and offer a retry only after a failure', async () => {
  let retried = 0
  const results = [
    { repoPath: '/a', repoName: 'a', success: true },
    { repoPath: '/b', repoName: 'b', success: false, error: 'taken' },
  ]
  const view = await mount(h(BatchCreateResults, { summary: { succeeded: 1, failed: 1, results }, onRetry: () => retried++, onDismiss: () => {} }))
  assert.match(view.container.textContent, /1 created, 1 failed/)
  assert.match(view.container.textContent, /Failed \(1\).*Error: taken/)
  await click(button(view.container, 'Retry failed'))
  assert.equal(retried, 1)
  await view.rerender(h(BatchCreateResults, { summary: { succeeded: 1, failed: 0, results: results.slice(0, 1) }, onRetry: () => {}, onDismiss: () => {} }))
  assert.equal(button(view.container, 'Retry failed'), undefined)
  assert.ok(button(view.container, 'Done'))
  await view.unmount()
})

test('the folder field counts, hints while empty and shows an error', async () => {
  const view = await mount(h(FolderSelector, { value: '', onChange: () => {}, id: 'folder-path', maxLength: 10 }))
  assert.ok(view.container.querySelector('input#folder-path'))
  assert.match(view.container.textContent, /0\/10/)
  assert.ok(view.container.querySelector('[role="alert"]'))
  await view.rerender(h(FolderSelector, { value: '/a', onChange: () => {}, error: 'nope' }))
  assert.equal(view.container.querySelector('input').getAttribute('aria-invalid'), 'true')
  assert.match(view.container.textContent, /nope2\/1000/)
  await view.unmount()
})

test('the repository list selects all, clears and shows the scanning and empty states', async () => {
  const changes = []
  const repositories = [{ name: 'a', path: '/a', relativePath: 'a' }, { name: 'b', path: '/b', relativePath: 'x/b' }]
  const view = await mount(h(GitRepoList, { repositories, selectedPaths: new Set(['/a']), onSelectionChange: (paths) => changes.push([...paths]) }))
  await click(button(view.container, 'Select all'))
  await click(button(view.container, 'Clear selection'))
  await click(view.container.querySelectorAll('[role="checkbox"]')[1])
  assert.deepEqual(changes, [['/a', '/b'], [], ['/a', '/b']])
  assert.match(view.container.textContent, /Selected 1\/2/)
  await view.rerender(h(GitRepoList, { repositories: [], selectedPaths: new Set(), onSelectionChange: () => {}, isScanning: true }))
  assert.equal(view.container.textContent, 'Scanning…')
  await view.rerender(h(GitRepoList, { repositories: [], selectedPaths: new Set(), onSelectionChange: () => {} }))
  assert.match(view.container.textContent, /No repositories found/)
  await view.unmount()
})

test('the metadata editor offers unused suggestions and reports the fields a change clears', async () => {
  const changes = []
  const suggestions = [{ key: 'github.public', valueKind: 'boolean', value: 'false' }]
  const view = await mount(h(MetadataEditor, { entries: [], errors: { 'metadata[0].key': 'x', name: 'y' }, suggestions, onChange: (entries, cleared) => changes.push([entries, cleared]) }))
  await click(view.container.querySelector('[data-testid="metadata-suggestion-github.public"]'))
  assert.deepEqual(changes[0], [suggestions, ['metadata[0].key']])
  await view.rerender(h(MetadataEditor, { entries: [{ key: 'github.public', valueKind: 'boolean', value: 'true' }, { key: 'n', valueKind: 'raw', value: '[1]' }], errors: {}, suggestions, onChange: (entries) => changes.push(entries) }))
  assert.equal(view.container.querySelector('[data-testid="metadata-suggestion-github.public"]'), null)
  assert.match(view.container.textContent, /Kept as it is/)
  await click(view.container.querySelector('button[aria-label="Remove entry"]'))
  assert.deepEqual(changes[1], [{ key: 'n', valueKind: 'raw', value: '[1]' }])
  await view.unmount()
})

test('the project page reads, then edits, with save held until something changed', async () => {
  const calls = []
  const header = (isEditing, hasChanges) =>
    h(ProjectDetailHeader, { isEditing, name: 'orbit', path: '/w/orbit', onNameChange: () => {}, onPathChange: () => {}, hasChanges, isSaving: false, onEdit: () => calls.push('edit'), onSave: () => calls.push('save'), onDiscard: () => calls.push('discard'), 'data-tour': 'project-detail-identity' })
  const view = await mount(h(ProjectDetailLayout, { header: header(false, false), footer: 'delete' }, h(ProjectDetailDescription, { title: 'Description', isEditing: false, value: '', onChange: () => {}, onEdit: () => calls.push('describe') })))
  assert.ok(view.container.querySelector('[data-testid="project-detail-content"] [data-tour="project-detail-identity"]'))
  assert.equal(view.container.querySelector('h2').textContent, 'orbit')
  assert.equal(view.container.querySelectorAll('header wbr').length, 2)
  await click(button(view.container, 'Edit'))
  await click(button(view.container, 'No description'))
  await view.rerender(h(ProjectDetailLayout, { header: header(true, false) }, null))
  assert.equal(view.container.querySelector('input#project-path').value, '/w/orbit')
  assert.ok(button(view.container, 'Save').disabled)
  await click(button(view.container, 'Discard'))
  assert.deepEqual(calls, ['edit', 'describe', 'discard'])
  await view.unmount()
})

test('the icon settings choose a mode and show its detail', async () => {
  const chosen = []
  const modes = [{ value: 'text', label: 'Text', id: 'text-mode' }, { value: 'image', label: 'Image', id: 'image-mode' }]
  const view = await mount(h(ProjectIconSettings, { modeLabel: 'Mode', modes, mode: 'text', onModeChange: (mode) => chosen.push(mode), previewLabel: 'Icon', preview: 'P', detail: { summary: 'Initials', actions: [{ label: 'Choose', onClick: () => chosen.push('choose') }] }, error: 'failed' }))
  await click(view.container.querySelector('#image-mode'))
  await click(button(view.container, 'Choose'))
  assert.deepEqual(chosen, ['image', 'choose'])
  assert.equal(view.container.querySelector('[role="alert"]').textContent, 'failed')
  await view.unmount()
})

test('the icon catalog keeps its default pool, and the picker confirms a choice', async () => {
  assert.equal(DEFAULT_REPOSITORY_ICON_POOL.length, 48)
  for (const name of DEFAULT_REPOSITORY_ICON_POOL) assert.ok(findLucideRepositoryIcon(name), name)
  assert.ok(LUCIDE_REPOSITORY_ICONS.every((entry) => entry.component))
  const confirmed = []
  const view = await mount(h(LucideIconPickerDialog, { open: true, onOpenChange: () => {}, currentName: 'server', defaultName: 'code', onConfirm: (name) => confirmed.push(name), colorFor: () => 'rgb(1, 2, 3)' }))
  await settle()
  const dialog = document.querySelector('[role="dialog"]')
  assert.match(dialog.textContent, /Choose an icon/)
  assert.equal(dialog.querySelector('button[aria-label="server"]').getAttribute('aria-pressed'), 'true')
  assert.equal(dialog.querySelector('button[aria-label="server"] svg').style.color, 'rgb(1, 2, 3)')
  await click(button(dialog, lucideIconPickerDialogLabels.confirm))
  assert.deepEqual(confirmed, ['server'])
  await view.unmount()
})
