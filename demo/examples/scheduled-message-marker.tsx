import { ScheduledMessageMarker } from '@hagicode/ui/scheduled-message-marker'

const inAnHour = new Date(Date.now() + 60 * 60 * 1000).toISOString()
const inThreeDays = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()

export default function Example() {
  return (
    <div className="flex flex-col items-start gap-2">
      <ScheduledMessageMarker count={1} nextAtUtc={inAnHour} />
      <ScheduledMessageMarker count={3} nextAtUtc={inThreeDays} />
    </div>
  )
}
