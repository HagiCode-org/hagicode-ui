import { Children, isValidElement, type ReactNode } from 'react'

/**
 * Turns a value of unknown shape into display text.
 *
 * Strings and numbers pass through, `null` and `undefined` become an empty string, and objects are
 * serialized as JSON instead of the `[object Object]` that `String(value)` produces.
 */
export function toDisplayString(value: unknown): string {
  if (typeof value === 'string') return value
  if (value === null || value === undefined) return ''
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') return String(value)

  try {
    return JSON.stringify(value) ?? Object.prototype.toString.call(value)
  } catch {
    // Circular structures and other values JSON cannot represent.
    return Object.prototype.toString.call(value)
  }
}

/** The plain text a React node renders: strings and numbers are kept, elements contribute their children. */
export function reactNodeText(node: ReactNode): string {
  if (typeof node === 'string') return node
  if (typeof node === 'number' || typeof node === 'bigint') return String(node)

  let text = ''
  Children.forEach(node, (child) => {
    if (typeof child === 'string') {
      text += child
    } else if (typeof child === 'number' || typeof child === 'bigint') {
      text += String(child)
    } else if (isValidElement<{ children?: ReactNode }>(child)) {
      text += reactNodeText(child.props.children)
    }
  })
  return text
}
