import { BackToTopButton } from '@hagicode/ui/back-to-top-button'
import { useRef } from 'react'

export default function Example() {
  const containerRef = useRef<HTMLDivElement>(null)

  return (
    <div className="relative">
      <div ref={containerRef} className="h-40 overflow-y-auto rounded-lg border p-3 text-sm">
        {Array.from({ length: 30 }, (_, index) => (
          <p key={index}>Line {index + 1}. Scroll down to show the button.</p>
        ))}
      </div>
      <BackToTopButton containerRef={containerRef} />
    </div>
  )
}
