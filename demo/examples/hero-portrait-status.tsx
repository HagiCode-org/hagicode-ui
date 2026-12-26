import { HeroPortraitStatus } from '@hagicode/ui/hero-portrait-status'

const states = [
  { label: 'Auto-saved', detail: 'Last saved at 10:24' },
  { label: 'Auto-saving', busy: true },
  { label: 'Save failed', failed: true },
]

export default function Example() {
  return (
    <div className="flex gap-10 py-4">
      {states.map((state) => (
        <span key={state.label} className="relative grid size-20 place-items-center rounded-full border border-border bg-muted text-xs">
          {state.label.split(' ').pop()}
          <HeroPortraitStatus {...state} />
        </span>
      ))}
    </div>
  )
}
