const PRESS_BLOOM_ATTRIBUTE = 'data-press-bloom'
const PRESS_BLOOM_ANIMATION = 'press-bloom'
const PRESSABLE_SELECTOR = 'button, [role="button"]'
const INERT_SELECTOR = ':disabled, [aria-disabled="true"]'

function findPressable(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) {
    return null
  }

  const control = target.closest<HTMLElement>(PRESSABLE_SELECTOR)
  if (!control || control.matches(INERT_SELECTOR)) {
    return null
  }

  return control
}

/**
 * Plays the click bloom on every pressed button, including raw `<button>` elements that do not use the Button primitive.
 * The bloom is a CSS animation (`press-bloom` in press-bloom.css, which source.css imports), so this only stamps the
 * attribute that starts it. Call it once, at startup.
 *
 * @returns A function that removes the listeners.
 */
export function installButtonPressBloom(root: Document = document): () => void {
  const handlePointerDown = (event: PointerEvent) => {
    if (event.button !== 0) {
      return
    }

    const control = findPressable(event.target)
    if (!control) {
      return
    }

    control.removeAttribute(PRESS_BLOOM_ATTRIBUTE)
    // Reading offsetWidth restarts the animation when a bloom from an earlier press is still running.
    void control.offsetWidth
    control.setAttribute(PRESS_BLOOM_ATTRIBUTE, '')
  }

  // animationend bubbles from children, so only the bloom's own end clears the attribute.
  const handleAnimationEnd = (event: AnimationEvent) => {
    if (event.animationName !== PRESS_BLOOM_ANIMATION || !(event.target instanceof HTMLElement)) {
      return
    }

    event.target.removeAttribute(PRESS_BLOOM_ATTRIBUTE)
  }

  root.addEventListener('pointerdown', handlePointerDown, true)
  root.addEventListener('animationend', handleAnimationEnd, true)

  return () => {
    root.removeEventListener('pointerdown', handlePointerDown, true)
    root.removeEventListener('animationend', handleAnimationEnd, true)
  }
}
