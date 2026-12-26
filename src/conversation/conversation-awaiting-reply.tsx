import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useUiText } from '../ui-text.js'
import { useDocumentVisibility } from '../use-document-visibility.js'
import { cn } from '../utils.js'

export interface ConversationAwaitingReplyProps {
  /** When the run started (`processingStartedAt`). Without it the clock counts from when the row appeared. */
  startedAt?: string | null
  /** The wait ended; the row fades out before it unmounts. */
  leaving?: boolean
  /** Play the entrance. False for a transcript that opens while the run is already waiting. */
  animate?: boolean
}

export const formatAwaitingElapsed = (elapsedMs: number): string => {
  const totalSeconds = Math.floor(Math.max(0, elapsedMs) / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const pair = (value: number) => String(value).padStart(2, '0')
  return hours > 0 ? `${pair(hours)}:${pair(minutes)}:${pair(seconds)}` : `${pair(minutes)}:${pair(seconds)}`
}

/**
 * Between the message the user just sent and the agent's first entry: where the eyes are after pressing Enter. It
 * says the backend has the message and the agent is working, with the busy spinner and the real elapsed time.
 * It sits under the newest entry, outside the virtual list, so it never changes a row's measured height.
 *
 * Styles: `@hagicode/ui/awaiting-reply.css`. Text: `UiTextProvider`.
 */
export const ConversationAwaitingReply = memo(function ConversationAwaitingReply({ startedAt, leaving = false, animate = false }: ConversationAwaitingReplyProps) {
  const t = useUiText()
  const isDocumentVisible = useDocumentVisibility()
  const mountedAtRef = useRef(Date.now())
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (leaving || !isDocumentVisible) {
      return undefined
    }

    setNow(Date.now())
    const intervalId = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(intervalId)
  }, [isDocumentVisible, leaving])

  const elapsed = useMemo(() => {
    const startedMs = startedAt ? new Date(startedAt).getTime() : Number.NaN
    const origin = Number.isFinite(startedMs) ? startedMs : mountedAtRef.current
    return formatAwaitingElapsed(now - origin)
  }, [now, startedAt])

  return (
    <div
      role="status"
      data-testid="conversation-awaiting-reply"
      data-motion={leaving ? 'leave' : animate ? 'enter' : 'rest'}
      className={cn('conversation-awaiting-reply inline-flex w-fit items-center gap-2 rounded-full border border-border/70 bg-card px-3 py-1 text-xs text-muted-foreground')}
    >
      <Loader2 className="h-3.5 w-3.5 animate-spin text-primary-text" aria-hidden="true" />
      <span>{t('chat.awaitingReply.status')}</span>
      <span className="font-mono tabular-nums" aria-hidden="true" data-testid="conversation-awaiting-reply-elapsed">
        {elapsed}
      </span>
    </div>
  )
})
