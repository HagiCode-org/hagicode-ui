import React, { useState } from 'react'
import { useUiText } from '../ui-text.js'
import { ChevronRight } from 'lucide-react'
import type { PromptSectionKey } from './prompt-sections.js'

// Styles: Tailwind utility classes only, so it needs no stylesheet of its own (the app's Tailwind build scans `dist`).
// Instruction blocks are muted; the user's own request is emphasized with a primary accent.
const MUTED_CLASSES = 'my-2 rounded-md border border-border/70 bg-muted/30'
const EMPHASIS_CLASSES = 'my-3 rounded-md border border-primary/60 bg-primary/[0.04]'

const LABEL_KEYS: Record<PromptSectionKey, string> = {
  'run-mode': 'chat.promptSection.runMode',
  'output-format': 'chat.promptSection.expectedOutput',
  'user-input': 'chat.promptSection.userInput',
}

const HEADING_LABEL_CLASSES = ['[&>h2]:mt-0', '[&>h2]:mb-1.5', '[&>h2]:border-b-0', '[&>h2]:pb-0', '[&>h2]:text-xs', '[&>h2]:font-semibold', '[&>h2]:uppercase', '[&>h2]:tracking-wide'].join(' ')

export interface PromptSectionProps {
  sectionKey: PromptSectionKey
  /** One-line list of the headings the output format asks for. */
  summary?: string
  children?: React.ReactNode
}

/**
 * A prompt-boundary section of an expanded HagiTask prompt. Instruction sections start collapsed;
 * `User input` starts expanded. The control is a native `summary`, so Enter and Space toggle it
 * in browsers; `onKeyDown` makes the same keys work without relying on synthetic clicks.
 */
export const PromptSection: React.FC<PromptSectionProps> = ({ sectionKey, summary, children }) => {
  const t = useUiText()
  const isUserInput = sectionKey === 'user-input'
  const [open, setOpen] = useState(isUserInput)
  const toggle = () => setOpen((value) => !value)

  return (
    <section data-prompt-section={sectionKey} className={`${isUserInput ? EMPHASIS_CLASSES : MUTED_CLASSES} break-words`}>
      <details open={open}>
        <summary
          className="flex cursor-pointer list-none items-center gap-2 rounded-md px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden"
          onClick={(event) => {
            event.preventDefault()
            toggle()
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              toggle()
            }
          }}
        >
          <ChevronRight aria-hidden="true" className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none ${open ? 'rotate-90' : ''}`} />
          <span className={`shrink-0 font-semibold ${isUserInput ? 'text-foreground' : 'text-muted-foreground'}`}>{t(LABEL_KEYS[sectionKey])}</span>
          {summary ? (
            <span data-testid="prompt-section-summary" title={summary} className="min-w-0 truncate text-xs text-muted-foreground">
              {summary}
            </span>
          ) : null}
          <span className="ml-auto shrink-0 pl-2 text-[0.6875rem] text-muted-foreground">{open ? t('chat.promptSection.collapse') : t('chat.promptSection.expand')}</span>
        </summary>
        <div className={`px-3 pb-2.5 pt-1 text-foreground/90 ${HEADING_LABEL_CLASSES}`}>{children}</div>
      </details>
    </section>
  )
}

PromptSection.displayName = 'PromptSection'
