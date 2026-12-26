import { RepositoryChangeMarker } from '@hagicode/ui/repository-change-marker'

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <RepositoryChangeMarker changed />
      <RepositoryChangeMarker changed={false} />
      <RepositoryChangeMarker changed hideIcon />
      <RepositoryChangeMarker changed variant="dot" />
      <RepositoryChangeMarker changed={false} variant="dot" />
    </div>
  )
}
