import { useUiText } from '../ui-text.js'
import { ExternalLink } from 'lucide-react'
import { Button } from '../button.js'
import { cn } from '../utils.js'
import { getOpenSpecSessionId, type OpenSpecChangeMetadata } from './openspec-change.js'


/** Shown for a field the change does not set. Punctuation only, so it is the same in every locale. */
const EMPTY_VALUE = '—'

export interface OpenSpecChangeMetadataPanelProps {
  /** The change's `.openspec.yaml` fields; absent when the file is missing or unreadable, or the backend predates them. */
  metadata?: OpenSpecChangeMetadata
  /** The session the panel is shown in; its own ID is shown without a link. */
  currentSessionId?: string
  /** Opens the session named by `x-hagicode-session`. Without it the ID is shown as text. */
  onOpenSession?: (sessionId: string) => void
  className?: string
}

/** Shortens a session ID for display; the full ID stays in the title attribute. */
const shortId = (id: string): string => (id.length > 12 ? `${id.slice(0, 4)}…${id.slice(-3)}` : id)

/**
 * The `.openspec.yaml` block both OpenSpec pages show above the artifact list: schema, preset, creation date, goal, affected
 * areas, the skipped-specs flag and the linked HagiCode session. Read-only.
 */
export function OpenSpecChangeMetadataPanel({ metadata, currentSessionId, onOpenSession, className }: OpenSpecChangeMetadataPanelProps) {
  const t = useUiText()

  if (!metadata) {
    return (
      <p className={cn('text-xs text-muted-foreground', className)} data-testid="openspec-change-metadata-empty">
        {t('proposal.openSpecChange.noMetadata')}
      </p>
    )
  }

  const none = EMPTY_VALUE
  const sessionId = getOpenSpecSessionId(metadata)
  const canOpenSession = Boolean(sessionId && onOpenSession && sessionId !== currentSessionId)

  return (
    <section aria-label={t('proposal.openSpecChange.metadataLabel')} className={cn('text-xs', className)} data-testid="openspec-change-metadata">
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1">
        <dt className="text-muted-foreground">{t('proposal.openSpecChange.schema')}</dt>
        <dd className="truncate font-mono">{metadata.schema ?? none}</dd>
        <dt className="text-muted-foreground">{t('proposal.openSpecChange.preset')}</dt>
        <dd className="truncate font-mono">{metadata.preset ?? none}</dd>
        <dt className="text-muted-foreground">{t('proposal.openSpecChange.created')}</dt>
        <dd className="truncate">{metadata.created ?? none}</dd>
        <dt className="text-muted-foreground">{t('proposal.openSpecChange.specs')}</dt>
        <dd className="truncate">{metadata.skipSpecs ? t('proposal.openSpecChange.specsSkipped') : t('proposal.openSpecChange.specsIncluded')}</dd>
        {metadata.goal ? (
          <>
            <dt className="text-muted-foreground">{t('proposal.openSpecChange.goal')}</dt>
            <dd>{metadata.goal}</dd>
          </>
        ) : null}
        {metadata.affectedAreas.length > 0 ? (
          <>
            <dt className="text-muted-foreground">{t('proposal.openSpecChange.areas')}</dt>
            <dd>{metadata.affectedAreas.join(', ')}</dd>
          </>
        ) : null}
        {metadata.retireCapabilities ? (
          <>
            <dt className="text-muted-foreground">{t('proposal.openSpecChange.capabilities')}</dt>
            <dd>{t('proposal.openSpecChange.retiresCapabilities')}</dd>
          </>
        ) : null}
        {sessionId ? (
          <>
            <dt className="text-muted-foreground font-mono">x-hagicode-session</dt>
            <dd className="flex min-w-0 items-center gap-2">
              <span className="truncate font-mono" title={sessionId}>
                {shortId(sessionId)}
              </span>
              {canOpenSession ? (
                <Button type="button" variant="link" size="sm" className="h-auto gap-1 p-0 text-xs" onClick={() => onOpenSession?.(sessionId!)}>
                  {t('proposal.openSpecChange.openSession')}
                  <ExternalLink aria-hidden className="h-3 w-3" />
                </Button>
              ) : null}
            </dd>
          </>
        ) : null}
      </dl>
    </section>
  )
}
