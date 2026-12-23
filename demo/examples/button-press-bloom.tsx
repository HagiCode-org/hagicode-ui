import { Button } from '@hagicode/ui/button'
import { installButtonPressBloom } from '@hagicode/ui/button-press-bloom'
import { useEffect } from 'react'

export default function Example() {
  // An app calls this once at startup; it covers every button on the page.
  useEffect(() => installButtonPressBloom(), [])

  return (
    <div className="flex items-center gap-4">
      <Button>Press me</Button>
      <Button variant="outline">Outline</Button>
      <button type="button" className="rounded-md px-3 py-1.5 text-sm">
        Raw button
      </button>
    </div>
  )
}
