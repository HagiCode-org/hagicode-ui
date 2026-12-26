// Where the floating remote controls sit: the pure rule, then the measuring hook against a DOM.
import { h, mount } from './dom.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { useRef } from 'react'
import { resolveRemoteControlsLayout, useRemoteControlsLayout } from '../dist/remote-controls-placement.js'

// text-sm field: 20px lines, py-2 (8px), 1px border. Three lines need 20*3 + 16 + 2 = 78px; anything shorter is a compact field.
const base = { lineHeight: 20, paddingBlock: 8, borderBlock: 2, contentDriven: true, boxHeight: 0, textHeight: 20, bottomReserve: 37, resizable: false }
const layout = (metrics) => resolveRemoteControlsLayout({ ...base, ...metrics })

test('a one-line field keeps its controls on the right edge and reserves the width', () => {
  assert.deepEqual(layout({ contentDriven: false, boxHeight: 40, textHeight: 200 }), { placement: 'end', reserve: true, resizable: false, endCentre: null })
  assert.equal(layout({ boxHeight: 48 }).placement, 'end')
  assert.equal(layout({ boxHeight: 48 }).reserve, true)
  assert.equal(layout({ boxHeight: 64 }).placement, 'end')
  assert.equal(layout({ boxHeight: 48, textHeight: 40 }).placement, 'corner')
})

test('the controls stay on the first row of a growing field, whatever one line of text holds', () => {
  assert.equal(layout({ boxHeight: 64 }).endCentre, 32)
  assert.equal(layout({ boxHeight: 0 }).endCentre, 19)
  assert.deepEqual(layout({ boxHeight: 64, textHeight: 20 }), layout({ boxHeight: 64, textHeight: 0 }))
})

test('a tall field floats the controls in its corner and reserves the bottom only when the text reaches them', () => {
  assert.deepEqual(layout({ contentDriven: false, boxHeight: 138, textHeight: 20 }), { placement: 'corner', reserve: false, resizable: false, endCentre: null })
  assert.equal(layout({ contentDriven: false, boxHeight: 138, textHeight: 100 }).reserve, true)
  assert.deepEqual(layout({ boxHeight: 64, textHeight: 40 }), { placement: 'corner', reserve: true, resizable: false, endCentre: null })
  assert.equal(layout({ boxHeight: 60, textHeight: 60, resizable: true }).resizable, true)
})

async function measure({ value, styles = {}, properties = {}, mirrorScrollHeight }) {
  let result
  const originalCreateElement = document.createElement.bind(document)
  const originalComputed = globalThis.getComputedStyle
  function Probe({ text }) {
    const ref = useRef(null)
    result = useRemoteControlsLayout(ref, true, text)
    return h('div', { ref }, h('textarea', { rows: 6, value: text, readOnly: true, 'data-reserve-bottom': 'true' }))
  }
  const view = await mount(h(Probe, { text: '' }))
  const textarea = view.container.querySelector('textarea')
  Object.assign(textarea.style, styles)
  for (const [name, number] of Object.entries(properties)) Object.defineProperty(textarea, name, { configurable: true, value: number })
  // The mirror has no layout here: give it its text height, and resolve the `calc()` reserve it is asked about.
  document.createElement = (tag, options) => {
    const element = originalCreateElement(tag, options)
    if (tag === 'textarea' && mirrorScrollHeight) Object.defineProperty(element, 'scrollHeight', { configurable: true, value: mirrorScrollHeight })
    return element
  }
  globalThis.getComputedStyle = (element) => {
    const style = originalComputed(element)
    return new Proxy(style, {
      get(target, property) {
        if (property === 'paddingBottom' && element.style.paddingBottom.includes('calc(')) return '42px'
        const found = Reflect.get(target, property, target)
        return typeof found === 'function' ? found.bind(target) : found
      },
    })
  }
  await view.rerender(h(Probe, { text: value }))
  document.createElement = originalCreateElement
  globalThis.getComputedStyle = originalComputed
  return { view, textarea, result: () => result }
}

const FIXED = { fontSize: '14px', lineHeight: '20px', paddingTop: '8px', paddingBottom: '42px', paddingLeft: '10px', paddingRight: '10px', borderTopWidth: '1px', borderBottomWidth: '1px', fieldSizing: 'fixed' }

test('measuring never restyles or collapses the live textarea, and leaves no mirror behind', async () => {
  const { view, textarea, result } = await measure({ value: 'line 1\nline 2', styles: { fieldSizing: 'fixed' } })
  assert.ok(result().placement)
  assert.equal(view.container.querySelectorAll('textarea').length, 1)
  assert.equal(textarea.style.paddingBottom, '')
  assert.equal(textarea.style.height, '')
  await view.unmount()
})

test('a rows-sized field that grew from its own reserve keeps it', async () => {
  // 6 * 20 + 8 + 42 + 2 = 172px: grown from 138px by the added reserve. Five lines of text are 100px.
  const { view, result } = await measure({ value: '1\n2\n3\n4\n5', styles: FIXED, properties: { offsetHeight: 172, clientWidth: 300 }, mirrorScrollHeight: 116 })
  assert.equal(result().placement, 'corner')
  assert.equal(result().reserve, true)
  await view.unmount()
})

test('a field with an explicit height is measured as it is', async () => {
  // 138px, not the 172px the rows would give: text 78 + reserve 42 = 120 fits, so nothing is reserved.
  const { view, result } = await measure({ value: '1\n2\n3', styles: FIXED, properties: { offsetHeight: 138, clientWidth: 300 }, mirrorScrollHeight: 76 })
  assert.equal(result().placement, 'corner')
  assert.equal(result().reserve, false)
  await view.unmount()
})
