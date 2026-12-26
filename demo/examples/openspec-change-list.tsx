import { OpenSpecChangeList, type OpenSpecStatusFilter } from '@hagicode/ui/openspec/openspec-change-list'
import { useState } from 'react'

const ENTRIES = [
  { folderName: 'queue-views', name: 'queue-views', title: 'Queue views', isArchived: false, completedTaskCount: 3, totalTaskCount: 5, metadata: { schema: 'spec-driven' } },
  { folderName: '2026-01-12-matrix', name: 'matrix', title: 'Status matrix', isArchived: true, archiveDate: '2026-01-12', completedTaskCount: 0, totalTaskCount: 0, taskWarnings: ['zero-tasks'] },
]

export default function Example() {
  const [filter, setFilter] = useState<OpenSpecStatusFilter>('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState('queue-views')
  const entries = ENTRIES.filter((entry) => (filter === 'all' || (filter === 'archived') === entry.isArchived) && entry.title.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="flex h-96 w-full max-w-sm flex-col">
      <OpenSpecChangeList
        status="ready"
        entries={entries}
        totalCount={ENTRIES.length}
        statusFilter={filter}
        onStatusFilterChange={setFilter}
        query={query}
        onQueryChange={setQuery}
        onClearFilters={() => {
          setFilter('all')
          setQuery('')
        }}
        selectedFolderName={selected}
        onSelect={(entry) => setSelected(entry.folderName)}
        onLoadMore={() => undefined}
        onRetry={() => undefined}
      />
    </div>
  )
}
