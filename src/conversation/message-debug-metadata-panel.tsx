import { useMemo, useState } from 'react'
import { Bug, ChevronDown, ChevronRight } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../collapsible.js'
import { useUiText } from '../ui-text.js'

const CANONICAL_FIELDS = [
  { key: 'cessionId', aliases: ['cessionId', 'cession_id', 'orleansCessionId'] },
  { key: 'sessionId', aliases: ['sessionId', 'session_id', 'providerSessionId'] },
  { key: 'requestedSessionId', aliases: ['requestedSessionId', 'requested_session_id'] },
  { key: 'bindingKey', aliases: ['bindingKey', 'binding_key', 'sessionBindingKey'] },
  { key: 'runtimeFingerprint', aliases: ['runtimeFingerprint', 'runtime_fingerprint'] },
  { key: 'poolFingerprint', aliases: ['poolFingerprint', 'pool_fingerprint'] },
  { key: 'resumeMode', aliases: ['resumeMode', 'resume_mode'] },
  { key: 'eventTimestamp', aliases: ['eventTimestamp', 'event_timestamp'] },
] as const

export type MessageDebugMetadata = Record<string, unknown> | null | undefined

export type NormalizedDebugEntry = {
  key: string
  value: string
}

const normalizeValue = (value: unknown): string | null => {
  if (typeof value === 'string') {
    const normalized = value.trim()
    return normalized.length > 0 ? normalized : null
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value)
  }

  return null
}

export const normalizeDebugMetadata = (metadata: MessageDebugMetadata): NormalizedDebugEntry[] => {
  if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) {
    return []
  }

  return CANONICAL_FIELDS.flatMap(({ key, aliases }) => {
    for (const alias of aliases) {
      const normalizedValue = normalizeValue(metadata[alias])
      if (normalizedValue !== null) {
        return [{ key, value: normalizedValue }]
      }
    }

    return []
  })
}

export interface MessageDebugMetadataPanelProps {
  metadata?: MessageDebugMetadata
  className?: string
  compact?: boolean
}

/**
 * The session identifiers behind a message, folded away: `compact` as a pill under a message, otherwise as a card. Nothing is
 * drawn when the metadata names none of the known fields.
 *
 * Text: `UiTextProvider`.
 */
export function MessageDebugMetadataPanel({ metadata, className = '', compact = false }: MessageDebugMetadataPanelProps) {
  const t = useUiText()
  const [isOpen, setIsOpen] = useState(false)
  const entries = useMemo(() => normalizeDebugMetadata(metadata), [metadata])

  if (entries.length === 0) {
    return null
  }

  const triggerText = t('chat.messageDebugMetadata.trigger')

  if (compact) {
    return (
      <Collapsible open={isOpen} onOpenChange={setIsOpen} className={`inline-flex max-w-full flex-col items-end ${className}`.trim()} data-testid="message-debug-metadata">
        <CollapsibleTrigger
          className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/90 px-3 py-1.5 text-xs text-muted-foreground shadow-[0_12px_24px_-18px_var(--fx-ink-45)] transition-colors hover:text-foreground"
          data-testid="message-debug-metadata-trigger"
        >
          <Bug className="h-3.5 w-3.5 text-primary-text" aria-hidden="true" />
          <span className="font-medium">{triggerText}</span>
          <span className="text-[0.6875rem] text-muted-foreground/80">{entries.length}</span>
          {isOpen ? <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" /> : <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-2 w-[min(32rem,calc(100vw-5rem))] max-w-full overflow-hidden rounded-lg border border-border/60 bg-card/95 shadow-[0_20px_40px_-30px_var(--fx-ink-45)]">
          <div className="border-b border-border/60 bg-muted/[0.16] px-3 py-2 text-xs font-medium text-foreground">{triggerText}</div>
          <dl className="space-y-2 px-3 py-3">
            {entries.map((entry) => (
              <div key={entry.key} className="grid grid-cols-[minmax(8rem,auto)_1fr] gap-3 rounded-md border border-border/50 bg-background/80 px-2.5 py-2 text-xs">
                <dt className="font-medium text-muted-foreground">{entry.key}</dt>
                <dd className="min-w-0 break-all font-mono text-foreground">{entry.value}</dd>
              </div>
            ))}
          </dl>
        </CollapsibleContent>
      </Collapsible>
    )
  }

  return (
    <Collapsible
      open={isOpen}
      onOpenChange={setIsOpen}
      className={`overflow-hidden rounded-lg border border-border/60 bg-card/80 shadow-[0_16px_34px_-28px_var(--fx-ink-45)] ${className}`.trim()}
      data-testid="message-debug-metadata"
    >
      <CollapsibleTrigger className="w-full" data-testid="message-debug-metadata-trigger">
        <div className="flex items-center justify-between p-3 text-left transition-opacity hover:opacity-80">
          <div className="flex min-w-0 items-center gap-2">
            <Bug className="h-4 w-4 text-primary-text" aria-hidden="true" />
            <span className="font-medium text-sm text-foreground">{triggerText}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span>{entries.length}</span>
            {isOpen ? <ChevronDown className="h-4 w-4" aria-hidden="true" /> : <ChevronRight className="h-4 w-4" aria-hidden="true" />}
          </div>
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent className="border-t border-border/60 bg-muted/[0.16] px-3 py-2">
        <dl className="space-y-2">
          {entries.map((entry) => (
            <div key={entry.key} className="grid grid-cols-[minmax(8rem,auto)_1fr] gap-3 rounded-md border border-border/50 bg-background/80 px-2.5 py-2 text-xs">
              <dt className="font-medium text-muted-foreground">{entry.key}</dt>
              <dd className="min-w-0 break-all font-mono text-foreground">{entry.value}</dd>
            </div>
          ))}
        </dl>
      </CollapsibleContent>
    </Collapsible>
  )
}
