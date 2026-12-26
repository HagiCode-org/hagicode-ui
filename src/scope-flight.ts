/**
 * The icon flight between a scope list and the "All" overview card. Elements that stand for the same thing carry the same
 * `data-flight-key`: their positions are read before the list changes, and after it the new elements travel from there.
 * Only transform and opacity move, so layout is final from the first frame. A target may itself be moving (the galaxy):
 * the flight is relative to it, so it still lands on it.
 */

export type FlightOrigins = ReadonlyMap<string, DOMRect>

const FLIGHT_MS = 700
const FLIGHT_EASING = 'cubic-bezier(0.16, 1, 0.3, 1)'
const STAGGER_MS = 16
const STAGGER_CAP_MS = 280

const flightElements = (root: Element) => root.querySelectorAll<HTMLElement>('[data-flight-key]')

/** Only what the user can see takes off: an icon scrolled out of its list would otherwise fly in from nowhere. */
function isOnScreen(element: Element, rect: DOMRect): boolean {
  if (rect.width === 0 || rect.height === 0) {
    return false
  }
  const clip = element.closest('.repositoryListScroll')?.getBoundingClientRect()
  const top = Math.max(0, clip?.top ?? 0)
  const bottom = Math.min(window.innerHeight, clip?.bottom ?? window.innerHeight)
  return rect.bottom > top && rect.top < bottom
}

export function captureFlightOrigins(root: Element): FlightOrigins {
  const origins = new Map<string, DOMRect>()
  for (const element of flightElements(root)) {
    const key = element.dataset.flightKey ?? ''
    const rect = element.getBoundingClientRect()
    if (!origins.has(key) && isOnScreen(element, rect)) {
      origins.set(key, rect)
    }
  }
  return origins
}

export function playFlight(root: Element, origins: FlightOrigins): void {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return
  }
  const elements = [...flightElements(root)]
  // Read every target before the first animate(): a write in between would force a layout for each element.
  const measured = elements.map((element) => ({
    target: element.getBoundingClientRect(),
    offsetWidth: element.offsetWidth,
  }))
  elements.forEach((element, position) => {
    if (typeof element.animate !== 'function') {
      return
    }
    const { target, offsetWidth } = measured[position]
    const origin = origins.get(element.dataset.flightKey ?? '')
    const delay = Math.min(position * STAGGER_MS, STAGGER_CAP_MS)
    if (origin && target.width > 0 && target.height > 0) {
      // A parent may draw the element larger or smaller; the offset is written in the element's own, unscaled pixels.
      const drawnScale = offsetWidth > 0 ? target.width / offsetWidth : 1
      const from = `translate(${(origin.left - target.left) / drawnScale}px, ${(origin.top - target.top) / drawnScale}px) scale(${origin.width / target.width}, ${origin.height / target.height})`
      element.animate(
        [
          { transformOrigin: 'top left', transform: from },
          { transformOrigin: 'top left', transform: 'none' },
        ],
        { duration: FLIGHT_MS, delay, easing: FLIGHT_EASING, fill: 'backwards' },
      )
      return
    }
    // No icon to start from (it was folded under More, or its list was closed): it appears where it lands.
    element.animate(
      [
        { opacity: 0, transform: 'scale(0.6)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 320, delay: delay + 120, easing: FLIGHT_EASING, fill: 'backwards' },
    )
  })
}
