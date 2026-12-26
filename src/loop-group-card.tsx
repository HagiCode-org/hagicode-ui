import { CircleHelp, Clock3, Loader2, Moon, Pause, Repeat, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { Badge } from './badge.js'
import { RunningBorderHighlight } from './running-border-highlight.js'
import { SESSION_BUCKET_DOT_TONE, SESSION_BUCKET_TONE, type SessionBucket } from './session-bucket.js'
import { cn } from './utils.js'

/** What a Loop needs or is doing, as its badge shows it. */
export type LoopGroupAttention = 'pending' | 'error' | 'running' | 'waiting' | 'dormant' | 'paused'

// Running and pending speak in the tones of the running and waiting buckets; the icon and the label keep every attention
// apart without colour.
const ATTENTION_TONE: Record<LoopGroupAttention, string> = {
  pending: SESSION_BUCKET_TONE.waiting,
  error: 'text-destructive border-destructive',
  running: SESSION_BUCKET_TONE.running,
  waiting: SESSION_BUCKET_TONE.other,
  dormant: `${SESSION_BUCKET_TONE.other} border-dotted`,
  paused: `${SESSION_BUCKET_TONE.other} border-dashed`,
}

const ATTENTION_ICON = { pending: CircleHelp, error: TriangleAlert, running: Loader2, waiting: Clock3, dormant: Moon, paused: Pause }

export const loopAttentionLabels: Record<LoopGroupAttention, string> = {
  pending: 'Needs you',
  error: 'Error',
  running: 'Running',
  waiting: 'Waiting',
  paused: 'Paused',
  dormant: 'Asleep',
}

export interface LoopGroupMember {
  id: string
  title: string
  bucket: SessionBucket
  statusLabel: string
  isController?: boolean
  /** The open session. */
  isCurrent?: boolean
  avatar?: ReactNode
  onOpen: () => void
}

export interface LoopGroupCardProps {
  name: string
  /** Accessible name of the card. */
  ariaLabel?: string
  attention: LoopGroupAttention
  attentionLabel?: string
  /** Lights the running border. */
  running?: boolean
  /** Set when the open session belongs to this Loop. */
  isCurrent?: boolean
  /** The denser sidebar form: no head row. */
  compact?: boolean
  roundLabel: string
  /** Where the round stands, under the name. It is inside the card's button, so it takes phrasing content only. */
  phaseRail?: ReactNode
  decisionsLabel?: string
  /** Why it is not moving and when it moves again. */
  facts?: string[]
  errorMessage?: string
  projectName?: string
  projectAvatar?: ReactNode
  /** The latest activity, at the end of the head row. */
  time?: ReactNode
  /** Opens the Loop from the card's head. Without it the head is disabled. */
  onOpen?: () => void
  /** The sessions listed under the Loop, the controller first. */
  members?: LoopGroupMember[]
  /** The line under the list, such as how many more there are. */
  moreLabel?: string
  labels?: { controller: string; worker: string }
}

const roleLabels = { controller: 'Controller', worker: 'Child' }

/**
 * The one row a Loop takes in a session list: its state, the round, what it is waiting for, and its controller and child
 * sessions with their own status.
 */
export function LoopGroupCard({
  name,
  ariaLabel,
  attention,
  attentionLabel = loopAttentionLabels[attention],
  running = false,
  isCurrent = false,
  compact = false,
  roundLabel,
  phaseRail,
  decisionsLabel,
  facts = [],
  errorMessage,
  projectName,
  projectAvatar,
  time,
  onOpen,
  members = [],
  moreLabel,
  labels = roleLabels,
}: LoopGroupCardProps) {
  const AttentionIcon = ATTENTION_ICON[attention]

  return (
    <div className="relative min-w-0">
      <RunningBorderHighlight isActive={running}>
        <div
          role="group"
          aria-label={ariaLabel ?? `Loop ${name}`}
          data-testid="loop-group-card"
          data-attention={attention}
          data-current={isCurrent ? 'true' : undefined}
          className={cn(
            'min-w-0 w-full rounded-md border bg-card p-2.5 text-card-foreground 3xl:p-3',
            compact && 'p-2 3xl:p-2',
            attention === 'pending' && 'border-[var(--status-warning)]',
            attention === 'error' && 'border-destructive',
            isCurrent && 'ring-1 ring-primary/30',
          )}
        >
          <button
            type="button"
            data-session-list-item=""
            disabled={!onOpen}
            onClick={() => onOpen?.()}
            className="block w-full min-w-0 rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {!compact && (
              <span className="mb-1.5 flex h-6 min-w-0 items-center gap-1.5 text-xs text-muted-foreground 3xl:gap-2">
                {projectName && (
                  <>
                    {projectAvatar}
                    <span className="min-w-0 truncate text-sm" title={projectName}>
                      {projectName}
                    </span>
                  </>
                )}
                {time}
              </span>
            )}
            <span className="flex min-w-0 items-start gap-2">
              <Repeat className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className={cn('min-w-0 flex-1 font-medium leading-tight [overflow-wrap:anywhere]', compact ? 'truncate text-sm' : 'line-clamp-2 text-base')} title={name}>
                {name}
              </span>
              <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{roundLabel}</span>
            </span>
            {phaseRail}
          </button>

          <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <Badge variant="outline" className={cn('gap-1 bg-transparent text-xs shadow-none', ATTENTION_TONE[attention])}>
              <AttentionIcon size={12} className={cn(attention === 'running' && 'animate-spin')} aria-hidden="true" />
              {attentionLabel}
            </Badge>
            {decisionsLabel ? <span className="font-medium text-foreground">{decisionsLabel}</span> : null}
          </div>
          {facts.length > 0 ? <p className="mt-1 text-xs text-muted-foreground">{facts.join(' · ')}</p> : null}
          {errorMessage ? (
            <p className="mt-1 line-clamp-2 text-xs text-destructive [overflow-wrap:anywhere]" title={errorMessage}>
              {errorMessage}
            </p>
          ) : null}

          {members.length > 0 && (
            <ul className="mt-1.5 border-t border-border/60 pt-1">
              {members.map(({ id, title, bucket, statusLabel: status, isController = false, isCurrent: isOpen = false, avatar, onOpen: onOpenMember }) => {
                const role = isController ? labels.controller : labels.worker
                return (
                  <li key={id}>
                    <button
                      type="button"
                      data-session-list-item=""
                      onClick={() => onOpenMember()}
                      aria-current={isOpen ? 'true' : undefined}
                      className={cn(
                        'flex w-full min-w-0 items-center gap-1.5 rounded-sm px-1 py-0.5 text-left text-xs hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        isOpen && 'bg-muted font-medium',
                      )}
                    >
                      <span className="sr-only">{role} </span>
                      {avatar}
                      <span className="min-w-0 flex-1 truncate" title={title}>
                        {title}
                      </span>
                      <span aria-hidden="true" className={cn('size-1.5 shrink-0 rounded-full', SESSION_BUCKET_DOT_TONE[bucket])} />
                      {/* The controller shows its role in this place; its status is still read out. */}
                      {isController ? (
                        <>
                          <span aria-hidden="true" className="shrink-0 text-muted-foreground" title={status}>
                            {role}
                          </span>
                          <span className="sr-only">{status}</span>
                        </>
                      ) : (
                        <span className="shrink-0 text-muted-foreground">{status}</span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          {moreLabel ? <p className="px-1 text-xs text-muted-foreground">{moreLabel}</p> : null}
        </div>
      </RunningBorderHighlight>
    </div>
  )
}
