import { StartupFailure, StartupWaiting } from '@hagicode/ui/startup-status'

export default function Example() {
  return (
    <div className="flex w-full flex-col gap-4 [&>div]:h-64">
      <StartupWaiting slow />
      <StartupFailure message="Failed to fetch" retrying={false} onRetry={() => {}} onReload={() => {}} />
    </div>
  )
}
