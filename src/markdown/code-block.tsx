import { useState } from 'react'
import { ChevronRightIcon } from 'lucide-react'
import { useUiText } from '../ui-text.js'
import { cn } from '../utils.js'
import { CopyButton } from './copy-button.js'
import { SyntaxHighlighter } from './syntax-highlighter.js'

export interface CodeBlockProps {
  code: string
  language?: string
  className?: string
  /** Draws the code instead of the package's highlighter. */
  highlighter?: typeof SyntaxHighlighter
  /** Gives the header a toggle and starts with the code hidden. */
  collapsible?: boolean
  /** A collapsible block the reader had already opened, for a host that remounts it. */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/** A fenced block: the language, a copy button and the highlighted code, which a collapsible block hides until asked. */
export function CodeBlock({ code, language = '', className, highlighter: Highlighter = SyntaxHighlighter, collapsible = false, defaultOpen = false, onOpenChange }: CodeBlockProps) {
  const t = useUiText()
  const [opened, setOpened] = useState(defaultOpen)
  const open = !collapsible || opened
  const label = <span className="text-[0.6875rem] font-medium uppercase tracking-[0.18em] text-muted-foreground">{language || t('chat.codeBlock.plainText')}</span>

  return (
    <div className={cn('overflow-hidden rounded-md border border-border/80 bg-card/90', className)}>
      <div className={cn('flex items-center justify-between gap-2 bg-muted/70 px-3 py-2', open && 'border-b border-border/80')}>
        {collapsible ? (
          <button
            type="button"
            aria-expanded={open}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 rounded-sm text-left focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
            onClick={() => {
              setOpened(!open)
              onOpenChange?.(!open)
            }}
          >
            <ChevronRightIcon aria-hidden className={cn('size-3.5 text-muted-foreground', open && 'rotate-90')} />
            {label}
          </button>
        ) : (
          label
        )}
        <CopyButton content={code} variant="code-block" copyLabel={t('chat.codeBlock.copy')} copiedLabel={t('chat.codeBlock.copied')} />
      </div>
      {open ? (
        <Highlighter language={language || 'text'} preTag="div" className="rounded-none border-0" customStyle={{ margin: 0, borderRadius: 0, background: 'transparent' }}>
          {code}
        </Highlighter>
      ) : null}
    </div>
  )
}
