import { Button } from '@hagicode/ui/button'
import { COPY_FALLBACK, COPY_GLYPHS, FULLSCREEN_FALLBACK, FULLSCREEN_GLYPHS } from '@hagicode/ui/morph-glyphs'
import { MorphIcon } from '@hagicode/ui/morph-icon'
import { useState } from 'react'

export default function Example() {
  const [done, setDone] = useState(false)

  return (
    <div className="flex gap-2">
      <Button variant="outline" size="icon" aria-label="Copy" onClick={() => setDone((value) => !value)}>
        <MorphIcon state={done ? 'done' : 'copy'} glyphs={COPY_GLYPHS} fallback={COPY_FALLBACK} className="size-4" />
      </Button>
      <Button variant="outline" size="icon" aria-label="Full screen" onClick={() => setDone((value) => !value)}>
        <MorphIcon state={done ? 'exit' : 'enter'} glyphs={FULLSCREEN_GLYPHS} fallback={FULLSCREEN_FALLBACK} className="size-4" />
      </Button>
    </div>
  )
}
