import { useState } from 'react'
import { Button } from '@hagicode/ui/button'
import { DemoBar, type DemoBarItem } from '@hagicode/ui/demo-bar'

// In a web demo, call `mountDemoBar` once from the demo's entry. The example keeps the bars in the page's flow.
export default function Example() {
  const [message, setMessage] = useState<string>()
  const [open, setOpen] = useState(true)

  const items: DemoBarItem[] = [
    { label: 'Download', href: 'https://hagicode.com', primary: true },
    { label: 'Reset demo', onClick: () => setMessage('The demo was reset.') },
  ]

  return (
    <div className="flex flex-col items-center gap-3">
      <DemoBar placement="top" notice="Online demo with made-up data." items={items} message={message} />
      {open ? (
        <DemoBar className="static translate-x-0" notice="Online demo with made-up data." items={items} message={message} closeLabel="Hide" onClose={() => setOpen(false)} />
      ) : (
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          Show again
        </Button>
      )}
    </div>
  )
}
