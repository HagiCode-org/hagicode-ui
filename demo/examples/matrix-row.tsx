import { MatrixCell, type MatrixCellMember } from '@hagicode/ui/matrix-cell'
import { MatrixHeader } from '@hagicode/ui/matrix-header'
import { MatrixRow } from '@hagicode/ui/matrix-row'
import { STATUS_TONES } from '@hagicode/ui/status-tone'
import { useState } from 'react'

const columns = [
  { category: 'pending', label: 'Pending' },
  { category: 'in-progress', label: 'In progress' },
]
const cells: Record<string, MatrixCellMember[]> = {
  pending: [{ id: 'a', tone: STATUS_TONES.amber, statusLabel: 'Waiting', signal: true }],
  'in-progress': [
    { id: 'b', tone: STATUS_TONES.orange, statusLabel: 'Executing' },
    { id: 'c', tone: STATUS_TONES.orange, statusLabel: 'Executing' },
  ],
}
const template = 'repeat(2, minmax(9.5rem, 1fr))'

export default function Example() {
  const [focused, setFocused] = useState<string | null>(null)

  return (
    <div role="grid" aria-label="Sessions by project" className="matrix-grid w-full max-w-md" data-density="compact">
      <MatrixHeader
        columns={columns.map((column) => ({ ...column, count: cells[column.category].length }))}
        focusedColumn={focused}
        onToggleColumn={(category) => setFocused(focused === category ? null : category)}
        gridTemplateColumns={template}
      />
      <MatrixRow
        rowKey="orbit"
        name="orbit-notes"
        attentionCount={1}
        attentionLabel="1 session needs you"
        categories={columns.map((column) => column.category)}
        gridTemplateColumns={template}
        renderCell={(category) => (
          <MatrixCell
            category={category}
            members={cells[category]}
            urgent={cells[category][0]}
            density="compact"
            lineCapacity={2}
            isDimmed={focused !== null && focused !== category}
            ariaLabel={`${category}: ${cells[category].length} sessions`}
            onClick={() => undefined}
            renderLine={() => null}
          />
        )}
      />
    </div>
  )
}
