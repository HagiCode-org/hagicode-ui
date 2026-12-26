import { ScopeSummaryLine } from '@hagicode/ui/scope-summary-line'
import { useState } from 'react'

export default function Example() {
  const [lines, setLines] = useState(['web: 2 edit · 1 reference', 'shop: whole project · reference'])

  return (
    <div className="w-full max-w-md">
      <ScopeSummaryLine lines={lines} onClear={lines.length > 0 ? () => setLines([]) : undefined} />
      {lines.length === 0 ? <p className="text-xs text-muted-foreground">Nothing selected.</p> : null}
    </div>
  )
}
