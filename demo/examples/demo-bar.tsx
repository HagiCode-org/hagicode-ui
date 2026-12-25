import { useState } from 'react'
import { DemoBar, type DemoBarItem } from '@hagicode/ui/demo-bar'

// In a web demo, call `mountDemoBar` once from the demo's entry. The example keeps the bars in the page's flow.
export default function Example() {
  const [message, setMessage] = useState<string>()
  const [collapsed, setCollapsed] = useState(false)

  const items: DemoBarItem[] = [
    { label: 'Download', href: 'https://hagicode.com', primary: true },
    { label: 'Reset demo', onClick: () => setMessage('The demo was reset.') },
  ]

  return (
    <div className="flex flex-col items-center gap-4">
      <DemoBar placement="top" title="Online demo" notice="All data here is made up." items={items} message={message} />
      <DemoBar className="static translate-x-0" title="Online demo" notice="All data here is made up." items={items} message={message} collapsed={collapsed} onCollapsedChange={setCollapsed} />
    </div>
  )
}
