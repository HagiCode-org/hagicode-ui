import { QuoteSelectionAction, type QuotedSelection } from '@hagicode/ui/markdown/quote-selection-action'
import { SourceRangeBlock } from '@hagicode/ui/markdown/source-range-block'
import { useRef, useState } from 'react'

export default function Example() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [quoted, setQuoted] = useState<QuotedSelection | null>(null)

  return (
    <div className="w-full max-w-md space-y-3 text-sm">
      <div ref={containerRef}>
        <SourceRangeBlock sourceRange={{ start: 1, end: 2 }}>
          <p>Select some of this text to quote it.</p>
        </SourceRangeBlock>
        <SourceRangeBlock sourceRange={{ start: 4 }}>
          <p>Each block knows the source lines it came from.</p>
        </SourceRangeBlock>
      </div>
      <QuoteSelectionAction containerRef={containerRef} enabled onQuote={setQuoted} />
      <p className="text-xs text-muted-foreground">{quoted ? `"${quoted.text}" lines ${quoted.startLine}-${quoted.endLine}` : 'Nothing quoted'}</p>
    </div>
  )
}
