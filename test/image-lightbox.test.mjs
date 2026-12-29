// The lightbox draws a scene behind a character layer, and shows the character alone when the scene cannot load.
import { fire, h, mount, settle } from './dom.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ImageLightbox } from '../dist/image-lightbox.js'

const sources = () => [...document.querySelectorAll('[role="dialog"] img')].map((img) => img.getAttribute('src'))
const character = () => document.querySelector('[role="dialog"] img[alt="Portrait"]')
const scene = () => document.querySelector('[role="dialog"] img[alt=""]')

test('a scene with a character over it shares one box, the character keeps the name', async () => {
  const view = await mount(h(ImageLightbox, { images: [{ src: 'character.avif', alt: 'Portrait', backgroundSrc: 'scene.avif' }], index: 0, onIndexChange: () => undefined }))
  await settle()
  assert.deepEqual(sources(), ['scene.avif', 'character.avif'])
  assert.equal(scene().parentElement, character().parentElement)
  await view.unmount()
})

test('an image without a scene is drawn alone, as before', async () => {
  const view = await mount(h(ImageLightbox, { images: [{ src: 'plain.avif', alt: 'Plain' }], index: 0, onIndexChange: () => undefined }))
  await settle()
  assert.deepEqual(sources(), ['plain.avif'])
  await view.unmount()
})

test('a scene that cannot be loaded leaves the character to be shown alone', async () => {
  const view = await mount(h(ImageLightbox, { images: [{ src: 'character.avif', alt: 'Portrait', backgroundSrc: 'missing.avif' }], index: 0, onIndexChange: () => undefined }))
  await settle()
  assert.deepEqual(sources(), ['missing.avif', 'character.avif'])
  await fire(scene(), new Event('error'))
  await settle()
  assert.deepEqual(sources(), ['character.avif'])
  await view.unmount()
})
