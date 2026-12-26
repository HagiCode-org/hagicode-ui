import { Button } from '@hagicode/ui/button'
import { WizardStepShell, type WizardStepStatus } from '@hagicode/ui/wizard-step-shell'
import { useState } from 'react'

const states: WizardStepStatus[] = ['success', 'loading', 'refreshing', 'error']

export default function Example() {
  const [index, setIndex] = useState(0)
  const status = states[index]!

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Button type="button" size="sm" variant="outline" className="self-start" onClick={() => setIndex((value) => (value + 1) % states.length)}>
        Status: {status}
      </Button>
      <div className="h-80 rounded-xl border border-border p-3">
        <WizardStepShell status={status} error={status === 'error' ? 'The catalog did not load.' : null} onRetry={() => setIndex(0)} footer={<Button size="sm">Continue</Button>}>
          <h3 className="text-base font-semibold">Pick a project</h3>
          <p className="text-sm text-muted-foreground">The step owns its headings and copy.</p>
        </WizardStepShell>
      </div>
    </div>
  )
}
