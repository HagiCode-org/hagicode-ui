'use client'

const FLOATING_LAYER_SELECTOR = '[data-hagicode-floating-layer]'

type OutsideInteractionEvent = {
  detail?: {
    originalEvent?: Event
  }
  preventDefault: () => void
  target: EventTarget | null
}

function resolveEventTarget(event: OutsideInteractionEvent): EventTarget | null {
  return event.detail?.originalEvent?.target ?? event.target
}

function isFloatingLayerTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Node)) {
    return false
  }

  const element = target instanceof Element ? target : target.parentElement

  return Boolean(element?.closest(FLOATING_LAYER_SELECTOR))
}

export function preventDismissForFloatingLayer(event: OutsideInteractionEvent) {
  // Portaled popovers render outside the host panel tree, so opt them out explicitly.
  if (isFloatingLayerTarget(resolveEventTarget(event))) {
    event.preventDefault()
  }
}
