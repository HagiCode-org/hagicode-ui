/**
 * Which colour a trigger wears on a board. The colour is a function of the trigger's own scoped id and nothing else: the
 * same trigger has the same colour on every visit, on every machine, whatever else is on the board. It is not a palette
 * assignment (that would shift when a trigger is added) and it is not read from the name (a rename would recolour it).
 *
 * This module picks the slot only. The app defines the colours behind the slots, derived from its theme, so a theme change
 * recolours every trigger and its lines together.
 */
/** How many hue slots there are. The app's stylesheet defines `--trigger-hue-0` to `--trigger-hue-9`. */
export const TRIGGER_HUE_SLOTS = 10

/** FNV-1a over UTF-16 code units: small, dependency-free, and spreads short ids evenly. */
function fnv1a(text: string): number {
  let hash = 0x811c9dc5
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

/** The slot of a trigger: its scoped id (project plus trigger id) hashed into `0 .. TRIGGER_HUE_SLOTS - 1`. */
export function triggerHueSlot(projectId: string, triggerId: string): number {
  return fnv1a(`${projectId}\u0000${triggerId}`) % TRIGGER_HUE_SLOTS
}

/** The CSS custom property that holds a slot's colour, for places that blend several (a HagiTask's input port). */
export const triggerHueVar = (slot: number): string => `var(--trigger-hue-${slot})`

/** The distinct slots in `slots`, in order of first appearance. */
export function distinctSlots(slots: readonly number[]): number[] {
  return Array.from(new Set(slots))
}

/** A conic gradient that splits a disc evenly between the slots' colours. One slot is a plain colour. */
export function slotsGradient(slots: readonly number[]): string | undefined {
  if (slots.length === 0) return undefined
  if (slots.length === 1) return triggerHueVar(slots[0])
  const step = 100 / slots.length
  const stops = slots.map((slot, index) => `${triggerHueVar(slot)} ${(index * step).toFixed(2)}% ${((index + 1) * step).toFixed(2)}%`)
  return `conic-gradient(${stops.join(', ')})`
}
