import { useUiText } from '../ui-text.js'

/** Most nodes the rail draws: the queue's shape, not its length (the count is in the text). */
const MAX_RAIL_NODES = 3

/**
 * What a conversation shows while its first messages still wait in the queue.
 *
 * Styles: `@hagicode/ui/queue.css`. Text: `UiTextProvider`.
 */
export function ConversationQueuedEmptyState({ queueCount }: { queueCount: number }) {
  const t = useUiText()
  const queueLabel = t(queueCount === 1 ? 'chat.queuedEmpty.detail_one' : 'chat.queuedEmpty.detail_other', { count: queueCount })
  const nodes = Math.min(Math.max(queueCount, 1), MAX_RAIL_NODES)

  return (
    <div className="queue-surface queue-empty-state" data-testid="conversation-queued-empty-state" role="status" aria-live="polite" aria-label={queueLabel}>
      <div className="flex flex-col items-center">
        {/* The same rail as the queue list: the first node is what goes out next. It settles in once and rests. */}
        <div className="queue-empty-state__rail" aria-hidden="true">
          {Array.from({ length: nodes }, (_, index) => (
            <span key={index} className="queue-empty-state__node" data-position={index === 0 ? 'next' : 'later'} />
          ))}
        </div>
        <div className="space-y-1">
          <p className="text-sm font-semibold text-foreground">{t('chat.queuedEmpty.title')}</p>
          <p className="text-xs text-muted-foreground">{queueLabel}</p>
        </div>
      </div>
    </div>
  )
}
