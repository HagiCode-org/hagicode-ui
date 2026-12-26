export interface ModelCatalogStatusProps {
  /** The connection first, then only what needs attention. Joined into one line. */
  messages: readonly string[]
  /** When the list was last refreshed, already worded. */
  lastRefresh?: string | null
  /** The description of the last failed refresh. */
  failure?: string | null
}

/** The state of a model list: its connection, its last refresh and its last failure. */
export function ModelCatalogStatus({ messages, lastRefresh, failure }: ModelCatalogStatusProps) {
  return (
    <div className="space-y-1 text-xs text-muted-foreground">
      <p>{messages.join(' · ')}</p>
      {lastRefresh ? <p>{lastRefresh}</p> : null}
      {failure ? <p className="text-destructive">{failure}</p> : null}
    </div>
  )
}
