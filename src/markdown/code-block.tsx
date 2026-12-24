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
}

/** A fenced block: the language, a copy button and the highlighted code. */
export function CodeBlock({ code, language = '', className, highlighter: Highlighter = SyntaxHighlighter }: CodeBlockProps) {
  const t = useUiText()

  return (
    <div className={cn('overflow-hidden rounded-md border border-border/80 bg-card/90', className)}>
      <div className="flex items-center justify-between gap-2 border-b border-border/80 bg-muted/70 px-3 py-2">
        <span className="text-[0.6875rem] font-medium uppercase tracking-[0.18em] text-muted-foreground">{language || t('chat.codeBlock.plainText')}</span>
        <CopyButton content={code} variant="code-block" copyLabel={t('chat.codeBlock.copy')} copiedLabel={t('chat.codeBlock.copied')} />
      </div>
      <Highlighter language={language || 'text'} preTag="div" className="rounded-none border-0" customStyle={{ margin: 0, borderRadius: 0, background: 'transparent' }}>
        {code}
      </Highlighter>
    </div>
  )
}
