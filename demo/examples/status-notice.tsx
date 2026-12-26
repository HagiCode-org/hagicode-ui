import { LoadingStatus, RetryNotice, StatusNotice, TitledEmpty } from '@hagicode/ui/status-notice'

export default function Example() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <LoadingStatus label="Reading the schedule…" />
      <StatusNotice tone="warning">The list shows the last data it read.</StatusNotice>
      <StatusNotice tone="success">The trigger fired.</StatusNotice>
      <RetryNotice message="The server did not answer." onRetry={() => {}} />
      <TitledEmpty title="Nothing scheduled" description="Triggers you add show up here." />
    </div>
  )
}
