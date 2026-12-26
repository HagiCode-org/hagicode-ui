import { SagaProgressMeter } from '@hagicode/ui/saga-progress-meter'

export default function Example() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <SagaProgressMeter done={2} total={8} blocked={1} />
      <SagaProgressMeter done={4} total={8} density="compact" />
      {/* Beyond 24 items the bar shows three proportional parts. */}
      <SagaProgressMeter done={40} total={40} />
    </div>
  )
}
