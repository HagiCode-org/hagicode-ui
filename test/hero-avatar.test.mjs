// Batch three from the web app: the hero avatar frame, its sprite cell, lazy mounting, the tile and the series card.
import { act, click, fire, h, mount } from './dom.mjs'
import assert from 'node:assert/strict'
import { mock, test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { AvatarPreviewGrid, AvatarSeriesCard } from '../dist/avatar-series-card.js'
import { HERO_AVATAR_PREVIEW_OPEN_DELAY_MS, HeroAvatarThumbnailTile } from '../dist/hero-avatar-thumbnail-tile.js'
import { HeroAvatar, HERO_AVATAR_LEGACY_ICONS, heroAvatarSizeMap } from '../dist/hero-avatar.js'
import { HeroAvatarSpriteImage } from '../dist/hero-avatar-sprite-image.js'
import { ViewportLazyHeroAvatar } from '../dist/viewport-lazy-hero-avatar.js'

const sprite = { sheetPath: '/sheet.avif', cell: { column: 2, row: 1 }, geometry: { cellSize: 64, stride: 66, sheetWidth: 262, sheetHeight: 130 } }
const art = { alt: 'Harbor', seriesName: 'Seasons', assetPath: '/sheet.avif', sprite }
const mouse = (target, type) => fire(target, new window.MouseEvent(type, { bubbles: true, relatedTarget: document.body }))

test('a sprite cell scales the sheet to its box and moves it by the cell', () => {
  const html = renderToStaticMarkup(h(HeroAvatarSpriteImage, { sprite, alt: 'Harbor' }))
  assert.match(html, /role="img" aria-label="Harbor"/)
  assert.match(html, /width:409\.375%;height:203\.125%/)
  assert.match(html, /transform:translate\(-50\.38\d+%, -50\.76\d+%\)/)
})

test('art is drawn from its sprite, and its series stands in when the sheet fails', async () => {
  const view = await mount(h(HeroAvatar, { art, size: 'lg' }))
  const frame = view.container.querySelector('[data-slot="avatar"]')
  assert.equal(frame.getAttribute('aria-label'), 'Harbor')
  assert.equal(frame.getAttribute('title'), 'Harbor')
  for (const name of heroAvatarSizeMap.lg.avatar.split(' ')) assert.ok(frame.classList.contains(name), name)
  const image = view.container.querySelector('img')
  assert.equal(image.getAttribute('src'), '/sheet.avif')
  assert.equal(view.container.querySelector('[data-slot="avatar-fallback"]'), null)

  await fire(image, new window.Event('error'))
  assert.equal(view.container.querySelector('img'), null)
  assert.equal(view.container.querySelector('[data-slot="avatar-fallback"]').textContent, 'Se')
  await view.unmount()
})

test('a custom picture, a glyph and the app’s fallback take turns', () => {
  const custom = renderToStaticMarkup(h(HeroAvatar, { previewSrc: '  /me.png ' }))
  assert.match(custom, /aria-label="Custom hero avatar" title="Custom hero avatar"/)
  assert.match(renderToStaticMarkup(h(HeroAvatar, { previewSrc: '/me.png', customLabel: '自定义头像' })), /aria-label="自定义头像"/)

  const glyph = renderToStaticMarkup(h(HeroAvatar, { legacyIcon: ' shield ' }))
  assert.match(glyph, /aria-label="Shield hero icon"/)
  assert.match(glyph, /bg-slate-900\/90/)
  assert.match(renderToStaticMarkup(h(HeroAvatar, { legacyIcon: 'bot', legacyIconLabels: { bot: '机器人' } })), /aria-label="机器人"/)
  assert.equal(HERO_AVATAR_LEGACY_ICONS.length, 9)

  for (const legacyIcon of [undefined, 'toString', 'unknown']) assert.equal(renderToStaticMarkup(h(HeroAvatar, { legacyIcon, fallback: h('b', null, 'agent') })), '<b>agent</b>')
  assert.equal(renderToStaticMarkup(h(HeroAvatar, {})), '')
})

test('a lazy avatar holds its frame until it is in view, and stays mounted the next time', async () => {
  const observers = []
  globalThis.IntersectionObserver = class {
    constructor(callback, options) {
      observers.push({ callback, options })
    }
    observe() {}
    disconnect() {}
  }
  const frames = []
  const element = () => h(ViewportLazyHeroAvatar, { size: 'sm', activationSessionKey: 'gallery', activationCacheKey: 'one', children: (frame) => (frames.push(frame), h('b', null, 'avatar')) })
  const view = await mount(element())
  const box = view.container.firstElementChild
  assert.equal(box.dataset.avatarState, 'placeholder')
  assert.ok(box.classList.contains('h-8'))
  assert.equal(frames.length, 0)
  assert.equal(observers[0].options.rootMargin, '40px 0px')

  await act(async () => observers[0].callback([{ isIntersecting: false, intersectionRatio: 0 }, { isIntersecting: true }]))
  assert.equal(box.dataset.avatarState, 'active')
  assert.deepEqual(frames.at(-1), { size: 'sm', fitContainer: true, className: 'h-full w-full rounded-[inherit]' })
  await view.unmount()

  const again = await mount(element())
  assert.equal(again.container.firstElementChild.dataset.avatarState, 'active')
  await again.unmount()
  delete globalThis.IntersectionObserver
})

test('a tile swaps to the detail picture only after a resting hover', async () => {
  mock.timers.enable({ apis: ['setTimeout'] })
  window.setTimeout = setTimeout
  window.clearTimeout = clearTimeout
  let clicks = 0
  const slots = []
  const view = await mount(h(HeroAvatarThumbnailTile, { title: 'Harbor', selected: true, preview: { subtitle: 'Seasons' }, onClick: () => clicks++, renderAvatar: (media) => (slots.push(media.slot), h('i', { className: media.className })) }))
  const tile = view.container.querySelector('button')
  assert.equal(tile.getAttribute('aria-label'), 'Harbor')
  assert.equal(tile.getAttribute('title'), 'Harbor')
  assert.equal(tile.getAttribute('aria-pressed'), 'true')
  assert.equal(tile.dataset.selected, 'true')
  assert.ok(tile.hasAttribute('data-hero-avatar-thumbnail-tile'))
  const media = () => view.container.querySelector('[data-hero-avatar-thumbnail-media]').dataset.heroAvatarThumbnailMedia
  assert.equal(media(), 'thumbnail')

  await click(tile)
  assert.equal(clicks, 1)
  await mouse(tile, 'mouseover')
  await act(async () => mock.timers.tick(HERO_AVATAR_PREVIEW_OPEN_DELAY_MS - 1))
  await mouse(tile, 'mouseout')
  await act(async () => mock.timers.tick(5000))
  assert.equal(media(), 'thumbnail')

  await mouse(tile, 'mouseover')
  await act(async () => mock.timers.tick(HERO_AVATAR_PREVIEW_OPEN_DELAY_MS))
  assert.equal(media(), 'detail')
  assert.ok(slots.includes('detail'))

  // The preview card opens on the same delay, from Radix's pointer events.
  await fire(tile, new window.PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse', relatedTarget: document.body }))
  await act(async () => mock.timers.tick(HERO_AVATAR_PREVIEW_OPEN_DELAY_MS))
  const card = document.querySelector('[data-slot="hover-card-content"]')
  assert.match(card.textContent, /HarborSeasons/)
  assert.ok(card.querySelector('i.rounded-\\[1rem\\]'), 'the card draws its own picture')
  await view.unmount()
  mock.timers.reset()
})

test('a tile without a preview, or one that cannot be chosen, opens nothing', () => {
  const plain = renderToStaticMarkup(h(HeroAvatarThumbnailTile, { title: 'Moss', interactive: false, renderAvatar: () => 'm' }))
  assert.match(plain, /^<div data-hero-avatar-thumbnail-tile=""/)
  assert.doesNotMatch(plain, /data-slot="hover-card-trigger"|aria-pressed/)
  const disabled = renderToStaticMarkup(h(HeroAvatarThumbnailTile, { title: 'Moss', disabled: true, preview: {}, renderAvatar: () => 'm' }))
  assert.match(disabled, /<button type="button" disabled=""/)
  assert.doesNotMatch(disabled, /data-slot="hover-card-trigger"/)
})

test('a series card covers itself with four avatars and reports being chosen', async () => {
  const items = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id, title: id }))
  let measured
  let chosen = 0
  const view = await mount(h(AvatarSeriesCard, { label: 'Seasons', items, selected: false, measureRef: (node) => (measured = node), renderAvatar: (item) => h('i', null, item.id), footer: h('b', null, '4 avatars'), onSelect: () => chosen++ }))
  const card = view.container.querySelector('button')
  assert.equal(measured, card)
  assert.equal(card.getAttribute('aria-label'), 'Seasons')
  assert.equal(view.container.querySelectorAll('[data-hero-avatar-thumbnail-tile]').length, 4)
  assert.match(card.textContent, /abcd4 avatars/)
  await click(card)
  assert.equal(chosen, 1)

  await view.rerender(h(AvatarSeriesCard, { label: 'Seasons', items, selected: true, unavailableReason: 'Locked', renderAvatar: () => null, onSelect: () => chosen++ }))
  assert.equal(card.disabled, true)
  assert.equal(card.getAttribute('aria-disabled'), 'true')
  assert.equal(card.getAttribute('aria-pressed'), 'true')
  assert.match(card.textContent, /Locked/)
  await view.unmount()
  assert.equal(renderToStaticMarkup(h(AvatarPreviewGrid, { items: [], renderAvatar: () => null })), '')
})
