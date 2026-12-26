import { SagaStateChip, type SagaStateKey } from '@hagicode/ui/saga-state-chip'

const states: SagaStateKey[] = ['draft', 'planned', 'running', 'paused', 'done', 'unknown']

export default function Example() {
  return (
    <div className="flex flex-wrap gap-2">
      {states.map((state) => (
        <SagaStateChip key={state} state={state} />
      ))}
    </div>
  )
}
