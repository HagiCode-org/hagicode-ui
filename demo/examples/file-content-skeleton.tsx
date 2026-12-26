import { FileContentSkeleton } from '@hagicode/ui/file-content-skeleton'

export default function Example() {
  return (
    <div className="w-full max-w-md h-96 overflow-hidden rounded-lg border border-border">
      <FileContentSkeleton lineCount={6} />
    </div>
  )
}
