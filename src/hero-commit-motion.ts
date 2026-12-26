// Motion for the hero a HagiTask is started with, in two beats of one authored moment.
//
// Beat 1 (HERO_LOCK_MS, in place): the card of the hero that was used presses in and its avatar locks on, while
// the rest of the panel steps back (hero-spotlight.css). It is held, not looped, for as long as the request runs.
// Beat 2 (HERO_FLIGHT_MS): the avatar leaves the panel and flies into the hero slot of the new session's card in
// the list while the drawer closes, and that slot answers when it lands.
//
// Both beats belong to the hero, not to the gesture: a click on a card and Ctrl/⌘+Enter in the form reach the
// same funnel, so the same card plays. `translate`, `scale`, `opacity` and `box-shadow` only, on elements the
// page does not lay out; each plays once and rests.
//
// The hero cards are this package's, so they are found by their own attributes. The list the avatar flies to is the
// app's: it says how to find the session's card and the hero slot in it (`HeroFlightTarget`).

import { prefersReducedMotion } from './hero-roster-motion.js'

export const HERO_LOCK_MS = 340
export const HERO_FLIGHT_MS = 460
export const HERO_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)'

// Marks anything that shows a hero (a card, the footer's create button) with that hero's id.
export const HERO_ID_ATTR = 'data-hero-id'
// The frame around a hero's avatar: what locks on and what is copied to fly.
export const HERO_AVATAR_ATTR = 'data-hero-commit-avatar'
// Overlays inside the frame (status markers) that stay out of the flying copy.
export const HERO_OMIT_ATTR = 'data-hero-commit-omit'
// How long a creation flow waits for the new card to reach the list before the drawer closes anyway.
export const HERO_CARD_WAIT_MS = 240

// A request that never answers must not keep a copy of the avatar around.
const PENDING_TTL_MS = 20_000
// A click is remembered this long, so the card that was pressed is the one that flies.
const ACTIVATION_TTL_MS = 1_500

const canAnimate = (el: Element): boolean => typeof el.animate === 'function'

const isShown = (el: Element): boolean => {
  const rect = el.getBoundingClientRect()
  return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.right > 0 && rect.top < window.innerHeight && rect.left < window.innerWidth
}

const tone = (percent: number) => `color-mix(in oklab, var(--primary) ${percent}%, transparent)`
// The lift shadow: the action colour taken far down toward black, so it reads on dark themes too.
const shade = (percent: number) => `color-mix(in oklab, color-mix(in oklab, var(--primary) 25%, black) ${percent}%, transparent)`

let activation: { el: HTMLElement; at: number } | null = null

// A card reports the click that chose it; the keyboard path reports null so a stale click is not reused.
export function noteHeroActivation(el: HTMLElement | null): void {
  activation = el ? { el, at: Date.now() } : null
}

// The avatar frame to copy. The pressed card wins; otherwise the first card of the hero on screen, which is the
// top row (default, then recents) ahead of the catalog. Inert copies never count.
function findAvatarFrame(heroId: string): HTMLElement | null {
  if (activation && Date.now() - activation.at < ACTIVATION_TTL_MS && activation.el.isConnected && activation.el.getAttribute(HERO_ID_ATTR) === heroId) {
    const frame = activation.el.querySelector<HTMLElement>(`[${HERO_AVATAR_ATTR}]`)
    if (frame && isShown(frame)) {
      return frame
    }
  }

  const holders = Array.from(document.querySelectorAll<HTMLElement>(`[${HERO_ID_ATTR}]`))
  for (const holder of holders) {
    if (holder.getAttribute(HERO_ID_ATTR) !== heroId || holder.closest('[inert]')) {
      continue
    }
    const frame = holder.querySelector<HTMLElement>(`[${HERO_AVATAR_ATTR}]`)
    if (frame && isShown(frame)) {
      return frame
    }
  }
  return null
}

// Press-in with a ring that settles on the selected look; the avatar frame answers a beat behind it.
export function playHeroLock(card: HTMLElement): void {
  if (prefersReducedMotion() || !canAnimate(card)) {
    return
  }
  card.animate(
    [
      { scale: 1, boxShadow: `0 0 0 0 ${tone(0)}` },
      { scale: 0.96, offset: 0.32, boxShadow: `0 0 0 2px ${tone(70)}` },
      { scale: 1.02, offset: 0.68, boxShadow: `0 0 0 6px ${tone(16)}, 0 14px 24px -14px ${tone(50)}` },
      { scale: 1, boxShadow: `0 0 0 2px ${tone(20)}` },
    ],
    { duration: HERO_LOCK_MS, easing: HERO_EASE },
  )

  const frame = card.querySelector<HTMLElement>(`[${HERO_AVATAR_ATTR}]`)
  if (frame && canAnimate(frame)) {
    frame.animate([{ scale: 1 }, { scale: 1.12, offset: 0.4 }, { scale: 1 }], { duration: HERO_LOCK_MS, delay: 40, easing: HERO_EASE })
  }
}

type PendingHero = {
  // Three layers, because `scale` applies before `transform` and would shrink a vertical offset along with the
  // avatar: the stage carries the horizontal travel, the lane the vertical, the ghost (the picture) only its size.
  stage: HTMLElement
  lane: HTMLElement
  ghost: HTMLElement
  frame: HTMLElement
  rect: DOMRect
  timer: number
}

let pending: PendingHero | null = null

// The copy is a picture: no ids to duplicate, nothing to focus, nothing to announce.
function buildFlight(avatar: HTMLElement, rect: DOMRect): Pick<PendingHero, 'stage' | 'lane' | 'ghost'> {
  const ghost = avatar.cloneNode(true) as HTMLElement
  ;[ghost, ...Array.from(ghost.querySelectorAll<HTMLElement>('*'))].forEach((el) => {
    el.removeAttribute('id')
    el.removeAttribute('data-testid')
    el.removeAttribute(HERO_ID_ATTR)
    el.removeAttribute(HERO_AVATAR_ATTR)
  })
  ghost.querySelectorAll(`[${HERO_OMIT_ATTR}], iframe, video, audio, script`).forEach((el) => el.remove())
  Object.assign(ghost.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    margin: '0',
    transform: 'none',
    transition: 'none',
    animation: 'none',
    willChange: 'scale, opacity, box-shadow',
  })

  const lane = document.createElement('div')
  Object.assign(lane.style, { position: 'absolute', inset: '0', willChange: 'translate' })
  lane.appendChild(ghost)

  const stage = document.createElement('div')
  stage.setAttribute('data-hero-flight', '')
  stage.setAttribute('aria-hidden', 'true')
  stage.setAttribute('inert', '')
  Object.assign(stage.style, {
    position: 'fixed',
    zIndex: '101',
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    pointerEvents: 'none',
    visibility: 'hidden',
    willChange: 'translate',
  })
  stage.appendChild(lane)
  return { stage, lane, ghost }
}

// Drops a copy that never flew. Safe to call at any time; a flight already under way is not touched.
export function discardPendingHeroCommit(): void {
  if (!pending) {
    return
  }
  window.clearTimeout(pending.timer)
  pending.stage.remove()
  pending = null
}

// Take the picture of the hero's avatar now, while its card is still on screen: the panel is gone by the time the
// session exists. Call it where the choice is made, before the request starts.
export function captureHeroCommit(heroId: string): void {
  discardPendingHeroCommit()
  if (typeof document === 'undefined' || prefersReducedMotion()) {
    return
  }

  const frame = findAvatarFrame(heroId)
  const avatar = frame ? ((frame.firstElementChild as HTMLElement | null) ?? frame) : null
  if (!frame || !avatar || !isShown(avatar)) {
    return
  }

  const rect = avatar.getBoundingClientRect()
  const flight = buildFlight(avatar, rect)
  // Decode the picture while it waits, so it does not blink in when it takes off.
  flight.ghost.querySelectorAll('img').forEach((img) => void img.decode?.().catch(() => undefined))
  pending = { ...flight, frame, rect, timer: window.setTimeout(discardPendingHeroCommit, PENDING_TTL_MS) }
}

/** Where a flight lands: how the app finds a session's card and the hero slot in it. */
export interface HeroFlightTarget {
  /** Every card the page shows for the session, an empty list while it has none. The first one laid out is used. */
  findCards: (sessionId: string) => Iterable<HTMLElement>
  /** The small hero avatar on a card. Without one the flight lands at the card's left edge. */
  findAvatarSlot?: (card: HTMLElement) => HTMLElement | null
}

// The hero's avatar leaves the panel and lands in the session card's hero slot (or the card's left edge when it has
// none). Returns true once the flight has started; the new card's slot waits invisible and answers on arrival.
export function flyHeroIntoSessionCard(card: HTMLElement, findAvatarSlot?: HeroFlightTarget['findAvatarSlot']): boolean {
  const flight = pending
  if (!flight || !flight.frame.isConnected || !canAnimate(flight.ghost)) {
    return false
  }

  const slot = findAvatarSlot?.(card) ?? null
  const cardRect = card.getBoundingClientRect()
  const slotRect = slot && isShown(slot) ? slot.getBoundingClientRect() : null
  const targetWidth = slotRect?.width ?? 20
  const targetHeight = slotRect?.height ?? 20
  const targetX = slotRect ? slotRect.left + slotRect.width / 2 : cardRect.left + 12 + targetWidth / 2
  const targetY = slotRect ? slotRect.top + slotRect.height / 2 : cardRect.top + cardRect.height / 2

  const { stage, lane, ghost, frame, rect } = flight
  window.clearTimeout(flight.timer)
  pending = null

  const dx = targetX - (rect.left + rect.width / 2)
  const dy = targetY - (rect.top + rect.height / 2)
  const scale = Math.min(1, Math.max(0.08, Math.max(targetWidth / rect.width, targetHeight / rect.height)))
  // The path bows: it climbs first, then settles into the slot, and never climbs past the slot itself.
  const lift = Math.min(72, Math.max(12, Math.hypot(dx, dy) * 0.12))
  const bow = dy < 0 ? Math.max(dy, dy * 0.42 - lift) : dy * 0.42 - lift

  document.body.appendChild(stage)
  stage.style.visibility = 'visible'
  // The real avatar hands over on the same frame; its drawer closes right after.
  frame.style.setProperty('visibility', 'hidden', 'important')

  const timing = { duration: HERO_FLIGHT_MS, fill: 'forwards' as const }
  const animations = [
    stage.animate([{ translate: '0px 0px' }, { translate: `${dx}px 0px` }], {
      ...timing,
      easing: 'cubic-bezier(0.3, 0.9, 0.3, 1)',
    }),
    lane.animate(
      [{ translate: '0px 0px', easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' }, { translate: `0px ${bow}px`, offset: 0.34, easing: 'cubic-bezier(0.55, 0, 0.25, 1)' }, { translate: `0px ${dy}px` }],
      timing,
    ),
    ghost.animate([{ scale: 1 }, { scale: 1.12, offset: 0.14 }, { scale }], { ...timing, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' }),
    // The ring of the locked card travels with the avatar; the shadow lifts it off the page and sets it down.
    ghost.animate(
      [
        { boxShadow: `0 0 0 2px ${tone(60)}, 0 0 0 0 ${shade(0)}` },
        { boxShadow: `0 0 0 2px ${tone(60)}, 0 16px 28px -10px ${shade(55)}`, offset: 0.35 },
        { boxShadow: `0 0 0 1px ${tone(30)}, 0 2px 4px -2px ${shade(35)}` },
      ],
      { ...timing, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' },
    ),
    // The copy gives way to the real slot as it arrives.
    ghost.animate([{ opacity: 1 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], timing),
  ]

  // The slot waits empty until the copy is on it, then pops once.
  if (slot && slotRect && canAnimate(slot)) {
    slot.animate(
      [
        { opacity: 0, scale: 1 },
        { opacity: 0, scale: 1, offset: 0.86 },
        { opacity: 1, scale: 1.3, offset: 0.93, easing: HERO_EASE },
        { opacity: 1, scale: 1 },
      ],
      { duration: Math.round(HERO_FLIGHT_MS / 0.86), easing: 'linear' },
    )
  }

  let done = false
  const cleanup = () => {
    if (done) {
      return
    }
    done = true
    stage.remove()
    if (frame.isConnected) {
      frame.style.removeProperty('visibility')
    }
  }
  Promise.all(animations.map((animation) => animation.finished)).then(cleanup, cleanup)
  return true
}

// A card clipped by its list is not a place to land.
const isInsideList = (card: Element): boolean => {
  const bounds = card.closest('[data-radix-scroll-area-viewport]')?.getBoundingClientRect()
  const rect = card.getBoundingClientRect()
  return !bounds || (rect.top >= bounds.top - 1 && rect.bottom <= bounds.bottom + 1)
}

// The first card for the session that is laid out; a session shown in two views answers where it is visible.
const findShownCard = (sessionId: string, target: HeroFlightTarget): HTMLElement | null =>
  Array.from(target.findCards(sessionId)).find((card) => card.getBoundingClientRect().width > 0) ?? null

// Waits for the new session's card, scrolls it into view and flies the captured avatar to it. Call it before the
// drawer closes. Resolves false when nothing flew.
export async function flyHeroToNewSessionCard(sessionId: string | null | undefined, target: HeroFlightTarget): Promise<boolean> {
  if (!pending || !sessionId) {
    return false
  }

  try {
    const deadline = Date.now() + HERO_CARD_WAIT_MS
    let card = findShownCard(sessionId, target)
    while (!card && Date.now() < deadline) {
      // A timer, not a frame: a hidden tab never draws frames, and the drawer must still close.
      await new Promise<void>((resolve) => window.setTimeout(resolve, 16))
      card = findShownCard(sessionId, target)
    }
    if (!card) {
      return false
    }
    if (!isInsideList(card)) {
      card.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
    return isInsideList(card) && isShown(card) && flyHeroIntoSessionCard(card, target.findAvatarSlot)
  } catch (error) {
    // The motion is a courtesy: a failure must never keep a drawer from closing.
    console.warn('[heroCommitMotion] flight skipped', error)
    return false
  }
}
