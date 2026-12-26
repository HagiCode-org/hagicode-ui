import { StatusPill, StatusPillSpinner } from '@hagicode/ui/session-status-pill'

export default function Example() {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex gap-2">
        <StatusPill label="Executing" toneClass="border-primary text-primary-text" icon={<StatusPillSpinner />} />
        <StatusPill label="Completed" toneClass="border-border text-muted-foreground" />
      </div>
      <div className="@container/session-card flex w-40 justify-center gap-2">
        <StatusPill label="Executing" toneClass="border-primary text-primary-text" icon={<StatusPillSpinner />} />
        <StatusPill label="Completed" toneClass="border-border text-muted-foreground" />
      </div>
    </div>
  )
}
