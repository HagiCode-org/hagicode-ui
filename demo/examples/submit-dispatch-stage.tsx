import { buildDispatchPhases } from '@hagicode/ui/dispatch-stage-model'
import { SubmitDispatchStage } from '@hagicode/ui/submit-dispatch-stage'
import { Lightbulb } from 'lucide-react'

export default function Example() {
  return (
    <div className="relative h-96 w-full max-w-md overflow-hidden rounded-xl border border-border">
      <SubmitDispatchStage
        title="Creating proposal..."
        subject="Fix the login redirect"
        destination="orbit-notes"
        emblem={<Lightbulb className="size-8" />}
        phases={buildDispatchPhases({
          checked: { key: 'checked', label: 'Requirements checked' },
          working: { key: 'working', label: 'Creating the proposal' },
          landing: { key: 'landing', label: 'Opening its session card' },
        })}
      />
    </div>
  )
}
