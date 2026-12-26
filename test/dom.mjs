// A DOM for the tests that click, type and measure. Import it first: react-dom looks for `window` when it loads.
import { Window } from 'happy-dom'
import { act, createElement } from 'react'

const window = new Window({ url: 'http://localhost/' })

for (const key of ['window', 'document', 'navigator', 'EventTarget', 'Node', 'Element', 'HTMLElement', 'HTMLTextAreaElement', 'HTMLInputElement', 'HTMLFormElement', 'HTMLButtonElement', 'SVGElement', 'DocumentFragment', 'ShadowRoot', 'Event', 'CustomEvent', 'KeyboardEvent', 'MouseEvent', 'FocusEvent', 'PointerEvent', 'CompositionEvent', 'NodeFilter', 'MutationObserver', 'ResizeObserver', 'DOMRect', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame']) {
  const value = key === 'window' ? window : window[key]
  Object.defineProperty(globalThis, key, { configurable: true, writable: true, value: typeof value === 'function' && /^[a-z]/.test(key) ? value.bind(window) : value })
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

const { createRoot } = await import('react-dom/client')

/** Renders into the page; `rerender` takes a new element, `unmount` removes it all. */
export async function mount(element) {
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)
  await act(async () => root.render(element))
  return {
    container,
    rerender: (next) => act(async () => root.render(next)),
    unmount: async () => {
      await act(async () => root.unmount())
      container.remove()
    },
  }
}

export { act, createElement as h }

/** Lets timeouts of 0ms and the renders they cause finish. */
export const settle = () => act(async () => new Promise((resolve) => setTimeout(resolve, 0)))

export const fire = (target, event) => act(async () => target.dispatchEvent(event))

export async function keyDown(target, key, init) {
  const event = new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init })
  await fire(target, event)
  return event
}

export const click = (target) => fire(target, new window.MouseEvent('click', { bubbles: true, cancelable: true }))

export const hover = (target, over) => fire(target, new window.MouseEvent(over ? 'mouseover' : 'mouseout', { bubbles: true, relatedTarget: document.body }))

/** What typing does to a controlled textarea: a new value, the caret after it, an input event. */
export async function type(textarea, value, caret = value.length) {
  Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set.call(textarea, value)
  textarea.setSelectionRange(caret, caret)
  await fire(textarea, new window.Event('input', { bubbles: true }))
}
