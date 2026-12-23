import { Button } from '@hagicode/ui/button'
import { Toaster } from '@hagicode/ui/toaster'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

const TONES = ['success', 'info', 'warning', 'error'] as const

export default function Example() {
  // Follow the page theme; an app passes its own.
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  useEffect(() => {
    const read = () => setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light')
    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, { attributeFilter: ['class'] })
    read()
    return () => observer.disconnect()
  }, [])

  return (
    <div className="flex flex-wrap gap-2">
      {TONES.map((tone) => (
        <Button key={tone} variant="outline" onClick={() => toast[tone](`Session ${tone}`, { description: 'Three files changed.' })}>
          {tone}
        </Button>
      ))}
      <Toaster theme={theme} />
    </div>
  )
}
