import { useRef } from 'react'
import { useRovingFocus } from '@hagicode/ui/roving-focus'

export default function Example() {
  const ref = useRef<HTMLDivElement>(null)
  const handlers = useRovingFocus(ref, { selector: '[data-demo-item]', orientation: 'horizontal', loop: true, skipDisabled: true })
  return (
    <div ref={ref} role="toolbar" aria-label="Formatting" className="flex gap-2" {...handlers}>
      {['Bold', 'Italic', 'Code', 'Link'].map((name) => (
        <button key={name} type="button" data-demo-item disabled={name === 'Code'} className="rounded-md border border-border px-3 py-1 text-sm disabled:opacity-50">
          {name}
        </button>
      ))}
    </div>
  )
}
