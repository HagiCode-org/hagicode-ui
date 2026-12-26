// Batch four from the web app: sprite icons, the grouped icon library and its dialog, project and repository icons.
import { act, click, fire, h, mount } from './dom.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { IconGroupBrowser } from '../dist/icon-group-browser.js'
import { IconPickerDialog } from '../dist/icon-picker-dialog.js'
import { ProjectAvatar, ProjectAvatarImage, ProjectSelectorIcon } from '../dist/project-avatar.js'
import { RepositoryIcon } from '../dist/repository-icon.js'
import { preloadSpriteSheet, SpriteIcon, spriteCellFillStyle, spriteCellStyle } from '../dist/sprite-icon.js'

const sheet = { url: '/cats.avif', cellSize: 64, gutter: 2, columns: 4, sheetWidth: 262, sheetHeight: 130 }

test('a sprite cell is placed from the sheet geometry, in pixels or in percent', () => {
  assert.deepEqual(spriteCellStyle(sheet, 5, 32), { width: 32, height: 32, backgroundImage: 'url("/cats.avif")', backgroundRepeat: 'no-repeat', backgroundSize: '131px 65px', backgroundPosition: '-33px -33px' })
  assert.equal(spriteCellFillStyle(sheet, 3).backgroundPosition, '100% 0%')
  assert.equal(spriteCellFillStyle(sheet, 4).backgroundPosition, '0% 100%')
  assert.throws(() => spriteCellStyle(sheet, -1, 32), /No sprite cell/)
})

test('a sprite icon is neutral until its sheet has loaded, and asks for the sheet once', async () => {
  const images = []
  globalThis.Image = class {
    constructor() {
      images.push(this)
    }
  }
  preloadSpriteSheet(sheet.url)
  const view = await mount(h('div', null, h(SpriteIcon, { sheet, index: 0, size: 36 }), h(SpriteIcon, { sheet, index: 1, label: 'Cat', 'data-testid': 'filled' })))
  assert.equal(images.length, 1)
  assert.equal(images[0].src, '/cats.avif')
  const [sized, filled] = view.container.firstElementChild.children
  assert.equal(sized.getAttribute('aria-hidden'), 'true')
  assert.ok(sized.classList.contains('bg-muted'))
  assert.equal(sized.style.backgroundImage, 'none')
  assert.equal(filled.getAttribute('role'), 'img')
  assert.equal(filled.getAttribute('aria-label'), 'Cat')
  assert.equal(filled.dataset.testid, 'filled')
  assert.ok(filled.classList.contains('aspect-square'))

  await act(async () => images[0].onload())
  assert.equal(sized.classList.contains('bg-muted'), false)
  assert.match(sized.style.backgroundImage, /cats\.avif/)
  await view.unmount()
  delete globalThis.Image
})

const items = [{ key: 'a', label: 'Happy' }, { key: 'b', label: 'Calm' }]
const browser = (props) => h(IconGroupBrowser, { group: 0, groupCount: 3, onGroupChange: () => {}, items, renderIcon: (key) => h('i', null, key), selected: 'b', onSelect: () => {}, ...props })

test('the group browser wraps around, presses the selected icon and speaks its summary', async () => {
  const groups = []
  const picks = []
  const view = await mount(browser({ onGroupChange: (group) => groups.push(group), onSelect: (key) => picks.push(key), summary: 'Calm picked', groupLabel: (group) => `Style ${group}` }))
  const button = (label) => view.container.querySelector(`button[aria-label="${label}"]`)
  await click(button('Previous group'))
  await click(button('Next group'))
  await click(button('Happy'))
  assert.deepEqual(groups, [2, 1])
  assert.deepEqual(picks, ['a'])
  assert.equal(button('Calm').getAttribute('aria-pressed'), 'true')
  assert.equal(view.container.querySelector('[role="group"]').getAttribute('aria-label'), 'Style 0')
  assert.equal(view.container.querySelectorAll('option').length, 3)
  assert.equal(view.container.querySelector('p[aria-live="polite"]').textContent, 'Calm picked')
  assert.equal(button('Calm').querySelector('svg'), null)

  await view.rerender(browser({ variant: 'drawer', previousLabel: '上一组' }))
  assert.ok(button('上一组'))
  assert.ok(button('Calm').querySelector('svg'), 'a check marks the selection in a drawer')
  assert.equal(view.container.querySelector('p'), null)
  await view.unmount()
})

test('the picker starts from the current icon, moves with random and confirms', async () => {
  const confirmed = []
  const openChanges = []
  let state
  const element = (open) => h(IconPickerDialog, { open, onOpenChange: (next) => openChanges.push(next), initialGroup: 1, initialSelected: null, onConfirm: (key) => confirmed.push(key), onRandom: () => ({ key: 'r', group: 2 }), children: (picker) => ((state = picker), h('b', null, `group ${picker.group}`)) })
  const view = await mount(element(true))
  const button = (text) => [...document.querySelectorAll('[role="dialog"] button')].find((node) => node.textContent === text)
  assert.match(document.querySelector('[role="dialog"]').textContent, /Choose an icon.*group 1/)
  assert.equal(button('Confirm').disabled, true)

  await click(button('Random'))
  assert.equal(state.group, 2)
  assert.equal(state.selected, 'r')
  await act(async () => state.onGroupChange(0))
  assert.equal(state.selected, 'r')
  await click(button('Confirm'))
  assert.deepEqual(confirmed, ['r'])
  assert.deepEqual(openChanges, [false])

  await view.rerender(element(false))
  await view.rerender(element(true))
  assert.equal(state.group, 1)
  assert.equal(state.selected, null)
  await view.unmount()
})

test('a project avatar shows its picture, its image over the initials, or the initials', async () => {
  const base = { name: 'Hagi Code', color: '#10B981', initials: 'HC' }
  const text = renderToStaticMarkup(h(ProjectAvatar, { ...base, size: 21 }))
  assert.match(text, /aria-label="Project Hagi Code: HC"/)
  assert.match(text, /font-size:10\.5px/)
  assert.match(text, /background-color:#10B98124/)
  assert.match(text, /border-color:#10B981/)

  const picture = renderToStaticMarkup(h(ProjectAvatar, { ...base, icon: h('i', null, 'cat') }))
  assert.match(picture, /^<div class="[^"]*border-2[^"]*" style="width:40px;height:40px;border-color:#10B981"><i>cat<\/i><\/div>$/)

  const view = await mount(h(ProjectAvatar, { ...base, image: h(ProjectAvatarImage, { src: '/a.avif' }) }))
  const box = view.container.querySelector('[role="img"]')
  assert.equal(box.getAttribute('aria-label'), 'Project Hagi Code')
  assert.equal(box.querySelector('span[aria-hidden="true"]').textContent, 'HC')
  assert.ok(box.querySelector('img').classList.contains('opacity-0'))
  await fire(box.querySelector('img'), new window.Event('load'))
  assert.ok(box.querySelector('img').classList.contains('opacity-100'))
  await fire(box.querySelector('img'), new window.Event('error'))
  assert.equal(box.querySelector('img'), null)
  await view.unmount()

  assert.match(renderToStaticMarkup(h(ProjectSelectorIcon, null, 'x')), /^<span aria-hidden="true" class="inline-flex shrink-0 \[&amp;_\[data-slot=avatar-fallback\]\]:text-\[0\.6875rem\]">x<\/span>$/)
})

test('a repository shows its text, its image, or its glyph when the image fails', async () => {
  const Glyph = ({ size }) => h('svg', { width: size })
  const emoji = renderToStaticMarkup(h(RepositoryIcon, { label: 'web', text: '🚀', glyph: Glyph }))
  assert.match(emoji, /role="img" aria-label="Repository icon: web"[^>]*font-size:16px[^>]*>🚀</)
  assert.match(renderToStaticMarkup(h(RepositoryIcon, { glyph: Glyph })), /aria-hidden="true" class="inline-flex shrink-0 items-center justify-center" style="width:20px;height:20px"/)

  const view = await mount(h(RepositoryIcon, { label: 'web', imageUrl: '/i.png', imageSize: 28, glyph: Glyph, glyphColor: 'red' }))
  const image = view.container.querySelector('img')
  assert.equal(image.getAttribute('alt'), 'Repository icon: web')
  assert.equal(image.getAttribute('width'), '28')
  await fire(image, new window.Event('error'))
  assert.equal(view.container.querySelector('img'), null)
  assert.equal(view.container.querySelector('svg').getAttribute('width'), '20')
  assert.equal(view.container.firstElementChild.style.color, 'red')

  await view.rerender(h(RepositoryIcon, { label: 'web', imageUrl: '/new.png', glyph: Glyph, formatLabel: (name) => `仓库 ${name}` }))
  assert.equal(view.container.querySelector('img').getAttribute('alt'), '仓库 web')
  await view.unmount()
})
