// Batch six from the web app: theme glyphs, the swatch miniature, the summary strip and the two theme cards.
import { click, h, keyDown, mount } from './dom.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { Leaf } from 'lucide-react'
import { ThemeFamilyCard } from '../dist/theme-family-card.js'
import { ThemeIcon } from '../dist/theme-icon.js'
import { ThemePreviewCard } from '../dist/theme-preview-card.js'
import { ThemeSummaryStrip } from '../dist/theme-summary-strip.js'
import { ThemeSwatchPreview } from '../dist/theme-swatch-preview.js'

const render = (element) => {
  const root = document.createElement('div')
  root.innerHTML = renderToStaticMarkup(element)
  return root
}
const TOKENS = ['sun', 'moon', 'sprout', 'spring-night', 'summer-sun', 'summer-night', 'vacation-icecream', 'vacation-firefly', 'autumn-leaf', 'snowflake', 'lantern', 'soccer-ball', 'cyber-chip', 'graduation-cap', 'space-rocket', 'eye-shield']
const swatches = { background: '#fff', card: '#eee', primary: '#090', foreground: '#111' }

test('every token has its own glyph at the asked size, and an unknown one draws nothing', () => {
  const drawings = new Set()
  for (const token of TOKENS) {
    const svg = render(h(ThemeIcon, { token, size: 16, tint: 'red' })).querySelector('svg')
    assert.equal(svg.dataset.themeIconToken, token)
    assert.equal(svg.getAttribute('width'), '16')
    assert.equal(svg.getAttribute('aria-hidden'), 'true')
    assert.equal(svg.getAttribute('style'), null, 'a token glyph takes the text colour')
    drawings.add(svg.innerHTML)
  }
  assert.equal(drawings.size, TOKENS.length)
  assert.equal(renderToStaticMarkup(h(ThemeIcon, {})), '')
  assert.equal(renderToStaticMarkup(h(ThemeIcon, { token: 'nope' })), '')
})

test('without a token the passed glyph is drawn in the tint, and a named glyph is not hidden', () => {
  const svg = render(h(ThemeIcon, { glyph: Leaf, tint: 'rgb(1, 2, 3)', decorative: false, title: 'Seasons', 'data-kind': 'category' })).querySelector('svg')
  assert.match(svg.getAttribute('style'), /color:\s*rgb\(1, 2, 3\)/)
  assert.equal(svg.getAttribute('aria-label'), 'Seasons')
  assert.equal(svg.getAttribute('aria-hidden'), null)
  assert.equal(svg.getAttribute('stroke-width'), '1.9')
  assert.equal(svg.dataset.kind, 'category')
})

test('the swatch preview is hidden, textless and coloured inline', () => {
  const frame = render(h(ThemeSwatchPreview, { swatches })).firstElementChild
  assert.equal(frame.getAttribute('aria-hidden'), 'true')
  assert.equal(frame.textContent, '')
  assert.match(frame.getAttribute('style'), /background:\s*#fff/)
  assert.equal(frame.querySelectorAll('[class]').length, 0)
})

test('the summary strip names the theme and shows the badge only while previewing', () => {
  const props = { swatches, themeName: 'Spring Light', familyName: 'Spring', modeLabel: 'Light' }
  const strip = render(h(ThemeSummaryStrip, { ...props, showPreviewingBadge: true })).firstElementChild
  assert.equal(strip.dataset.testid, 'theme-summary-strip')
  assert.match(strip.textContent, /Spring LightSpring · LightPreviewing/)
  assert.equal(render(h(ThemeSummaryStrip, { ...props, showPreviewingBadge: false })).querySelector('[data-testid="theme-summary-previewing"]'), null)
})

test('a family card chooses a variant, moves between halves and keeps one tab stop', async () => {
  const calls = []
  const view = await mount(
    h(ThemeFamilyCard, {
      familyId: 'spring',
      displayName: 'Spring',
      variants: { light: { id: 'spring-light', swatches }, dark: { id: 'spring-dark', swatches } },
      appliedThemeId: 'spring-light',
      selectedThemeId: 'spring-dark',
      isActive: true,
      isFavorite: false,
      renderIcon: (tint) => h('i', { 'data-tint': tint }),
      onChoose: (id) => calls.push(['choose', id]),
      onToggleFavorite: (id) => calls.push(['favorite', id]),
      onActivate: () => {},
    }),
  )
  const [light, dark] = view.container.querySelectorAll('[data-testid="theme-family-choose"]')
  assert.equal(light.getAttribute('aria-label'), 'Spring, Light, Current')
  assert.equal(dark.getAttribute('aria-label'), 'Spring, Dark, Previewing')
  assert.equal(light.tabIndex, 0)
  assert.equal(dark.tabIndex, -1)
  assert.equal(view.container.querySelector('i').dataset.tint, '#090')
  light.focus()
  await keyDown(light, 'ArrowRight')
  assert.equal(document.activeElement, dark)
  await click(dark)
  await click(view.container.querySelector('[data-testid="theme-family-favorite"]'))
  assert.deepEqual(calls, [['choose', 'spring-dark'], ['favorite', 'spring']])
  await view.unmount()
})

test('a missing variant is disabled, and a family without variants draws nothing', () => {
  const card = (variants) => h(ThemeFamilyCard, { familyId: 'f', displayName: 'F', variants, appliedThemeId: 'other', isActive: false, isFavorite: false, onChoose: () => {}, onToggleFavorite: () => {}, onActivate: () => {} })
  const [, dark] = render(card({ light: { id: 'a', swatches } })).querySelectorAll('[data-testid="theme-family-choose"]')
  assert.equal(dark.disabled, true)
  assert.equal(dark.getAttribute('aria-label'), 'F, Dark, This variant is not available')
  assert.equal(renderToStaticMarkup(card({})), '')
})

test('a preview card is a pressed button with its theme rules hook, or a plain box', async () => {
  const props = { themeId: 'spring-light', previewTheme: 'spring', name: 'Spring', groupLabel: 'Seasons', modeLabel: 'Light', backgroundImage: '/a.avif' }
  let picks = 0
  const view = await mount(h(ThemePreviewCard, { ...props, isActive: true, onSelect: () => picks++ }))
  const card = view.container.firstElementChild
  assert.equal(card.tagName, 'BUTTON')
  assert.equal(card.getAttribute('aria-pressed'), 'true')
  assert.equal(card.getAttribute('aria-label'), 'Switch to Spring, Seasons theme, Light mode')
  assert.equal(card.dataset.testid, 'theme-preview-card-spring-light')
  assert.equal(card.querySelector('.theme-preview-area').dataset.themePreview, 'spring')
  assert.ok(card.querySelector('[data-testid="theme-preview-background-image-spring-light"]'))
  assert.match(card.textContent, /Button.*Seasons · Light.*Selected/)
  await click(card)
  assert.equal((await keyDown(card, 'Enter')).defaultPrevented, true)
  assert.equal(picks, 2)
  await view.unmount()

  const still = render(h(ThemePreviewCard, { ...props, isActive: false, interactive: false, backgroundImage: null })).firstElementChild
  assert.equal(still.tagName, 'DIV')
  assert.equal(still.querySelector('[data-testid^="theme-preview-background"]'), null)
  assert.doesNotMatch(still.textContent, /Selected/)
})
