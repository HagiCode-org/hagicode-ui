import { SteerStateBadge, STEER_STATES } from '@hagicode/ui/conversation/steer-state-badge'

export default function Example() {
  return (
    <div className="flex flex-col items-end gap-1">
      {STEER_STATES.map((state) => (
        <SteerStateBadge key={state} state={state} />
      ))}
    </div>
  )
}
