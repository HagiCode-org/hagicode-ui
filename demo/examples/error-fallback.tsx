import { ErrorFallback, PartitionErrorFallback, StatusBarErrorFallback } from '@hagicode/ui/error-fallback'

export default function Example() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ErrorFallback showDetails stack={'Error: boom\n    at Panel (panel.tsx:12)'} onCopy={() => {}} onRetry={() => {}} />
      <PartitionErrorFallback title="Session list" onReset={() => {}} />
      <StatusBarErrorFallback onReset={() => {}} />
    </div>
  )
}
