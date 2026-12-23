import { Skeleton } from '@hagicode/ui/skeleton'

export default function Example() {
  return (
    <div className="flex max-w-sm flex-col gap-2">
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  )
}
