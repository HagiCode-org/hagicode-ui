// Motion for moving a hero between the available pool and the assigned lineup of a scenario.
// One transfer is one authored moment, in the order of cause and effect: the card lifts out of
// its area and flies to its slot (FLIGHT_MS), the receiving area answers when it lands, and the
// scenario card on the left takes the change in right after. Everything is `translate`, `scale`,
// `opacity` and `box-shadow` on elements the page does not lay out, plays once and rests.

export const ROSTER_FLIGHT_MS = 380
export const ROSTER_SETTLE_MS = 300
// The left rail answers a hero joining as the card lands, a little before the flight ends.
export const ROSTER_LEAD_MS = Math.round(ROSTER_FLIGHT_MS * 0.85)
export const ROSTER_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)'

export type RosterZone = 'assigned' | 'available'

export const ROSTER_CARD_ATTR = 'data-roster-card'
export const ROSTER_ZONE_ATTR = 'data-roster-zone'

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

const canAnimate = (el: Element): boolean => typeof el.animate === 'function'

const rosterCards = (root: ParentNode): HTMLElement[] => Array.from(root.querySelectorAll<HTMLElement>(`[${ROSTER_CARD_ATTR}]`))

const cardKey = (el: HTMLElement) => `${el.getAttribute(ROSTER_ZONE_ATTR)}:${el.getAttribute(ROSTER_CARD_ATTR)}`

const findCard = (root: ParentNode, heroId: string, zone?: RosterZone): HTMLElement | null =>
  rosterCards(root).find((el) => el.getAttribute(ROSTER_CARD_ATTR) === heroId && (!zone || el.getAttribute(ROSTER_ZONE_ATTR) === zone)) ?? null

export type RosterTransfer = {
  heroId: string
  to: RosterZone
  startedAt: number
  // Null under reduced motion: only the landing cue plays then.
  motion: {
    sourceRect: DOMRect
    ghost: HTMLElement
    rects: Map<string, DOMRect>
  } | null
}

// Read before the state change renders: where the card is now, a copy of it to fly, and where its neighbours sit.
export function captureRosterTransfer(root: HTMLElement | null, heroId: string, to: RosterZone): RosterTransfer {
  const transfer: RosterTransfer = { heroId, to, startedAt: Date.now(), motion: null }
  if (!root || prefersReducedMotion()) {
    return transfer
  }

  const source = findCard(root, heroId, to === 'assigned' ? 'available' : 'assigned')
  if (!source || !canAnimate(source)) {
    return transfer
  }

  const sourceRect = source.getBoundingClientRect()
  const ghost = source.cloneNode(true) as HTMLElement
  // The copy is a picture: no ids or test ids to duplicate, nothing to focus, nothing to announce.
  ;[ghost, ...Array.from(ghost.querySelectorAll<HTMLElement>('*'))].forEach((el) => {
    el.removeAttribute('id')
    el.removeAttribute('data-testid')
    el.removeAttribute(ROSTER_CARD_ATTR)
    el.removeAttribute(ROSTER_ZONE_ATTR)
  })
  ghost.setAttribute('aria-hidden', 'true')
  ghost.setAttribute('inert', '')
  ghost.classList.add('hero-roster-ghost')
  ghost.dataset.to = to
  Object.assign(ghost.style, {
    left: `${sourceRect.left}px`,
    top: `${sourceRect.top}px`,
    width: `${sourceRect.width}px`,
    height: `${sourceRect.height}px`,
  })

  const rects = new Map<string, DOMRect>()
  rosterCards(root).forEach((el) => rects.set(cardKey(el), el.getBoundingClientRect()))
  transfer.motion = { sourceRect, ghost, rects }
  return transfer
}

const insideViewport = (rect: DOMRect): boolean => rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.right > 0 && rect.top < window.innerHeight && rect.left < window.innerWidth

const insideClip = (rect: DOMRect, clip: Element | null): boolean => {
  if (!clip) {
    return true
  }
  const bounds = clip.getBoundingClientRect()
  return rect.top >= bounds.top - 1 && rect.bottom <= bounds.bottom + 1
}

// Runs after the state change has rendered. Returns a cleanup that drops anything still in flight.
export function playRosterTransfer(root: HTMLElement, transfer: RosterTransfer, onLanded: (zone: RosterZone) => void): () => void {
  const dest = findCard(root, transfer.heroId, transfer.to)
  const motion = transfer.motion

  if (!dest) {
    // The filter hides the receiving card: the area still answers, nothing flies.
    motion?.ghost.remove()
    onLanded(transfer.to)
    return () => undefined
  }

  const land = () => {
    dest.dataset.landed = transfer.to
    window.setTimeout(() => {
      delete dest.dataset.landed
    }, 1300)
    onLanded(transfer.to)
  }

  if (!motion || !canAnimate(dest)) {
    land()
    return () => undefined
  }

  // A card that would land out of sight in a scrolled list is brought into view first.
  const clip = dest.closest('[data-radix-scroll-area-viewport]')
  if (!insideClip(dest.getBoundingClientRect(), clip)) {
    dest.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  const destRect = dest.getBoundingClientRect()
  const animations: Animation[] = []

  // Neighbours in both areas glide into the gap the card left and out of the one it takes.
  rosterCards(root).forEach((el) => {
    const before = motion.rects.get(cardKey(el))
    if (!before || el === dest) {
      return
    }
    const after = el.getBoundingClientRect()
    const dx = before.left - after.left
    const dy = before.top - after.top
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) {
      return
    }
    animations.push(
      el.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], {
        duration: ROSTER_SETTLE_MS,
        easing: ROSTER_EASE,
      }),
    )
  })

  if (!insideViewport(motion.sourceRect) || !insideViewport(destRect) || !insideClip(destRect, clip)) {
    land()
    return () => animations.forEach((animation) => animation.cancel())
  }

  const dx = destRect.left - motion.sourceRect.left
  const dy = destRect.top - motion.sourceRect.top
  const { ghost } = motion
  document.body.appendChild(ghost)
  dest.style.visibility = 'hidden'

  // The copy changes its action label to the one the card will carry, so it never reads "Add" inside the lineup.
  const ghostPill = ghost.querySelector('.hero-roster-pill')
  const destPill = dest.querySelector('.hero-roster-pill')
  if (ghostPill && destPill) {
    window.setTimeout(() => {
      ghostPill.textContent = destPill.textContent
      ghostPill.setAttribute('data-tone', destPill.getAttribute('data-tone') ?? '')
    }, ROSTER_FLIGHT_MS * 0.25)
  }

  const travel = ghost.animate([{ translate: '0 0' }, { translate: `${dx}px ${dy}px` }], {
    duration: ROSTER_FLIGHT_MS,
    easing: ROSTER_EASE,
    fill: 'forwards',
  })
  // The lift and the set-down are one arc, so they ease on their own curve, not the travel's.
  const lift = ghost.animate([{ scale: 1 }, { scale: 1.08, offset: 0.4 }, { scale: 1 }], {
    duration: ROSTER_FLIGHT_MS,
    easing: 'ease-in-out',
    fill: 'forwards',
  })
  const shadow = ghost.animate([{ boxShadow: '0 0 0 0 transparent' }, { boxShadow: '0 18px 26px -16px var(--fx-ink-50)', offset: 0.4 }, { boxShadow: '0 0 0 0 transparent' }], {
    duration: ROSTER_FLIGHT_MS,
    easing: 'ease-in-out',
    fill: 'forwards',
  })
  animations.push(travel, lift, shadow)

  let done = false
  const finish = () => {
    if (done) {
      return
    }
    done = true
    ghost.remove()
    dest.style.visibility = ''
    land()
  }
  travel.finished.then(finish, () => {
    // Cancelled by the cleanup: restore the card without announcing a landing.
    if (!done) {
      done = true
      ghost.remove()
      dest.style.visibility = ''
    }
  })

  return () => {
    if (!done) {
      done = true
      animations.forEach((animation) => animation.cancel())
      ghost.remove()
      dest.style.visibility = ''
    }
  }
}
