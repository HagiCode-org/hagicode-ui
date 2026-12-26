import { Button } from '@hagicode/ui/button'
import { Tabs, TabsContent } from '@hagicode/ui/tabs'
import { WizardTabList, type WizardTab } from '@hagicode/ui/wizard-tab-list'
import { useState } from 'react'

const steps = ['setup', 'agent', 'project']

export default function Example() {
  const [active, setActive] = useState('setup')
  const [done, setDone] = useState<string[]>(['setup'])
  const [last, setLast] = useState('')

  const tabs: WizardTab[] = [
    ...steps.map((id) => ({ id, title: id[0]!.toUpperCase() + id.slice(1), state: done.includes(id) ? ('complete' as const) : ('pending' as const), stamp: last === id })),
    { id: 'community', title: 'Community', note: 'Optional', state: 'optional' },
  ]

  return (
    <Tabs value={active} onValueChange={setActive} orientation="vertical" className="h-96 w-full max-w-lg flex-row">
      <WizardTabList
        tabs={tabs}
        activeTab={active}
        segments={steps.map((id) => ({ id, complete: done.includes(id) }))}
        completedCount={done.length}
        totalCount={steps.length}
        dismissal={{ onSnooze: () => {}, onDisableAutoOpen: () => {} }}
      />
      {tabs.map((tab) => (
        <TabsContent key={tab.id} value={tab.id} className="p-4">
          <Button
            size="sm"
            disabled={done.includes(tab.id) || tab.state === 'optional'}
            onClick={() => {
              setDone((current) => [...current, tab.id])
              setLast(tab.id)
            }}
          >
            Complete {tab.title}
          </Button>
        </TabsContent>
      ))}
    </Tabs>
  )
}
