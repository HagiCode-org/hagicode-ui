import { Component, createRef, type ReactNode } from 'react'

const TIMING = { duration: 320, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
const SEPARATOR = '\n'

export interface FlipListProps {
  /** The `data-flip-key` of every direct child, in order; keys that start with `group-` are section headers. */
  keys: readonly string[]
  className?: string
  children: ReactNode
}

type Place = { top: number; section: string }

/** Where each keyed child is and the section header it stands under. */
function placesOf(root: HTMLElement) {
  const places = new Map<string, Place>()
  let section = ''
  for (const element of Array.from(root.children) as HTMLElement[]) {
    const key = element.dataset.flipKey
    if (!key) continue
    if (key.startsWith('group-')) section = key
    places.set(key, { top: element.offsetTop, section })
  }
  return places
}

/**
 * A list that slides its children from where they were to where they are when their order changes, and tints the rows that
 * changed section. A class, because only `getSnapshotBeforeUpdate` reads the old places just before the DOM moves: rows that are
 * open and headers that are about to leave are measured as they are.
 */
export class FlipList extends Component<FlipListProps> {
  private readonly root = createRef<HTMLDivElement>()

  getSnapshotBeforeUpdate(previous: FlipListProps): Map<string, Place> | null {
    const root = this.root.current
    if (!root || previous.keys.join(SEPARATOR) === this.props.keys.join(SEPARATOR)) return null
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? null : placesOf(root)
  }

  componentDidUpdate(_props: FlipListProps, _state: unknown, before: Map<string, Place> | null) {
    const root = this.root.current
    if (!root || !before) return
    const after = placesOf(root)
    for (const element of Array.from(root.children) as HTMLElement[]) {
      const key = element.dataset.flipKey
      if (!key || typeof element.animate !== 'function') continue
      const from = before.get(key)
      const to = after.get(key)!
      if (!from) {
        element.animate([{ opacity: 0 }, { opacity: 1 }], TIMING)
        continue
      }
      const delta = from.top - to.top
      // The row that climbs passes over the ones that make room for it.
      if (delta !== 0) element.animate([{ transform: `translateY(${delta}px)`, zIndex: delta > 0 ? 20 : 0 }, { transform: 'none', zIndex: delta > 0 ? 20 : 0 }], TIMING)
      if (!key.startsWith('group-') && from.section !== to.section) {
        element.animate([{ backgroundColor: 'color-mix(in oklab, var(--primary) 22%, var(--popover))', offset: 0 }], { duration: 1400, easing: 'ease-out' })
      }
    }
  }

  render() {
    return (
      <div ref={this.root} className={this.props.className}>
        {this.props.children}
      </div>
    )
  }
}
