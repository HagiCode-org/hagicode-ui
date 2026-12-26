import type { FC } from 'react'
import { SourceRangeBlock } from './source-range-block.js'

interface RenderedSourceLinesProps {
  content: string
  className?: string
}

/**
 * Renders file content line by line for a non-Markdown file. Each line carries its own source line number so that a
 * quotation can cite it.
 */
export const RenderedSourceLines: FC<RenderedSourceLinesProps> = ({ content, className = '' }) => {
  const lines = content.split('\n')

  return (
    <div className={`relative w-full text-sm ${className}`}>
      {lines.map((line, index) => {
        const lineNumber = index + 1

        return (
          <SourceRangeBlock key={lineNumber} sourceRange={{ start: lineNumber, end: lineNumber }}>
            <div className="group min-w-max border-b border-border/40 last:border-b-0">
              <div className="flex min-w-max items-start">
                <div className="w-14 shrink-0 select-none border-r border-border/40 pr-3 pt-1.5 text-right font-mono text-[0.6875rem] leading-6 text-muted-foreground/80">{lineNumber}</div>
                <div className="flex-1 px-4 py-1.5 font-mono text-[0.8125rem] leading-6 whitespace-pre text-foreground">{line || ' '}</div>
              </div>
            </div>
          </SourceRangeBlock>
        )
      })}
    </div>
  )
}
