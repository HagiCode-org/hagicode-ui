import { useState, type ComponentType, type ReactNode } from 'react'
import { AlertTriangle, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react'
import { Card } from './card.js'
import { StandardActionButton } from './standard-action-button.js'

export interface TabErrorFallbackProps {
  /** The tab's own icon. */
  tabIcon: ComponentType<{ className?: string }>
  title?: ReactNode
  /** Says which tab failed. */
  message?: ReactNode
  /** Says what else the user can do. */
  hint?: ReactNode
  retryLabel?: ReactNode
  detailsLabel?: ReactNode
  /** The technical reason, behind a disclosure. Leave it out to hide the disclosure. */
  details?: string
  onRetry: () => void
}

/** The card a settings tab shows when its content failed to render: the tab's icon, what happened and a retry. */
export function TabErrorFallback({
  tabIcon: TabIcon,
  title = 'This tab failed to load',
  message = 'Its content could not be shown.',
  hint = 'Retry, or switch to another tab.',
  retryLabel = 'Retry',
  detailsLabel = 'Technical details',
  details,
  onRetry,
}: TabErrorFallbackProps) {
  const [showDetails, setShowDetails] = useState(false)

  return (
    <div className="flex items-center justify-center p-4">
      <Card className="3xl:p-6 max-w-md w-full p-4">
        <div className="space-y-4">
          {/* Header with icon */}
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0">
              <TabIcon className="h-6 w-6 text-muted-foreground" />
            </div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              <h3 className="font-semibold">{title}</h3>
            </div>
          </div>

          {/* Error message */}
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">{message}</p>
            <p className="text-sm text-muted-foreground">{hint}</p>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <StandardActionButton onClick={onRetry} tone="warning" size="sm" icon={<RefreshCw className="h-4 w-4" />}>
              {retryLabel}
            </StandardActionButton>
          </div>

          {/* Technical details (collapsible) */}
          {details ? (
            <div className="pt-2 border-t">
              <button type="button" onClick={() => setShowDetails((value) => !value)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                {showDetails ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                {detailsLabel}
              </button>

              {showDetails && (
                <div className="mt-2">
                  <pre className="text-xs bg-muted p-2 rounded overflow-auto max-h-32">{details}</pre>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </Card>
    </div>
  )
}
