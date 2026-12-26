import type { CSSProperties } from 'react'
import { slotsGradient, TRIGGER_HUE_SLOTS, triggerHueSlot, triggerHueVar } from '@hagicode/ui/trigger-hue'

// The app owns the colours behind the slots. Here each slot turns the accent's hue by a tenth of the wheel.
const hues = Object.fromEntries(
  Array.from({ length: TRIGGER_HUE_SLOTS }, (_, slot) => [`--trigger-hue-${slot}`, `oklch(from var(--primary-text) l c calc(h + ${slot * 36}))`]),
) as CSSProperties

const triggers = ['nightly', 'weekly-report', 'on-release']

export default function Example() {
  const slots = triggers.map((id) => triggerHueSlot('demo', id))
  return (
    <div style={hues} className="flex flex-col gap-2 text-sm">
      {triggers.map((id, index) => (
        <div key={id} className="flex items-center gap-2">
          <span className="size-3 rounded-full" style={{ background: triggerHueVar(slots[index]) }} />
          {id}
        </div>
      ))}
      <div className="flex items-center gap-2">
        <span className="size-3 rounded-full" style={{ background: slotsGradient(slots) }} />
        all three
      </div>
    </div>
  )
}
