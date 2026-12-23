import { SearchInput } from '@hagicode/ui/search-input'

export default function Example() {
  return (
    <div className="flex max-w-sm flex-col gap-3">
      <SearchInput placeholder="Search sessions" aria-label="Search sessions" />
      <SearchInput density="compact" iconSize="sm" placeholder="Compact" aria-label="Search files" />
    </div>
  )
}
