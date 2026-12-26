import { MatrixCell, type MatrixCellMember } from '@hagicode/ui/matrix-cell'
import { MatrixSessionLine } from '@hagicode/ui/matrix-session-line'
import { STATUS_TONES } from '@hagicode/ui/status-tone'
import { useState } from 'react'

const members: (MatrixCellMember & { code: number; title: string })[] = [
  { id: 'a', code: 12, title: 'Fix the flaky upload test', tone: STATUS_TONES.amber, statusLabel: 'Waiting for reply', signal: true },
  { id: 'b', code: 9, title: 'Add the search index', tone: STATUS_TONES.orange, statusLabel: 'Executing' },
  { id: 'c', code: 7, title: 'Write the release notes', tone: STATUS_TONES.blue, statusLabel: 'New', scheduled: true },
]

export default function Example() {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="matrix-grid w-full max-w-xs" data-density="detail">
      <MatrixCell
        category="pending"
        members={members}
        urgent={members[0]}
        attentionCount={1}
        density="detail"
        lineCapacity={3}
        isExpanded={expanded}
        isTabStop
        ariaLabel="Pending: 3 sessions, most urgent waiting for reply"
        onClick={() => setExpanded(!expanded)}
        renderLine={(member) => <MatrixSessionLine tone={member.tone} signal={member.signal} code={member.code} title={member.title} statusLabel={member.statusLabel} timeLabel="4 min ago" />}
      />
    </div>
  )
}
