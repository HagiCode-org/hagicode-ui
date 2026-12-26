import { ExternalLink, Loader2, RefreshCw, SkipForward } from 'lucide-react'
import type { MouseEvent } from 'react'

import { Button } from './button.js'

export type InstallGuideLink = { id: string; label: string; url: string }

export type NoCliFallbackLabels = {
  title: string
  description: string
  installGuide: string
  skipNote: string
  redetect: string
  redetecting: string
  skip: string
}

const LABELS: NoCliFallbackLabels = {
  title: 'No local CLI is available',
  description: 'Install an agent CLI on this computer, then re-detect it. You can also skip this step and finish it later.',
  installGuide: 'Open the install guide',
  skipNote: 'Skipping keeps this step pending, and you are reminded later.',
  redetect: 'Re-detect',
  redetecting: 'Detecting CLIs...',
  skip: 'Skip for now',
}

/**
 * No CLI to choose from: Re-detect looks again, the install guides open outside, and Skip for now leaves the step
 * pending. There is no disabled primary button. With no guide to show, the guide row is hidden.
 */
export function NoCliFallback({
  installGuides,
  redetecting,
  onRedetect,
  onSkip,
  onGuideClick,
  labels,
}: {
  installGuides: readonly InstallGuideLink[]
  redetecting: boolean
  onRedetect: () => void
  onSkip: () => void
  /** For an app that opens links itself, as a desktop shell does. Without it the link opens in a new tab. */
  onGuideClick?: (event: MouseEvent<HTMLAnchorElement>, url: string) => void
  labels?: Partial<NoCliFallbackLabels>
}) {
  const text = { ...LABELS, ...labels }

  return (
    <div data-slot="hagicoder-no-cli" className="space-y-4 rounded-2xl border border-dashed border-border/70 px-4 py-5">
      <div>
        <h3 className="text-sm font-semibold text-foreground">{text.title}</h3>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{text.description}</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" size="sm" onClick={onRedetect} disabled={redetecting}>
          {redetecting ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
          {redetecting ? text.redetecting : text.redetect}
        </Button>
        {installGuides.length > 0 ? (
          <div data-slot="hagicoder-install-guides" className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-sm text-muted-foreground">{text.installGuide}</span>
            {installGuides.map((guide) => (
              <a
                key={guide.id}
                href={guide.url}
                data-cli-id={guide.id}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(event) => onGuideClick?.(event, guide.url)}
                className="inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-primary-text underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                {guide.label}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex gap-3 border-t border-border/60 pt-3 flex-row items-center justify-between">
        <p className="text-xs leading-5 text-muted-foreground">{text.skipNote}</p>
        <Button type="button" variant="ghost" size="sm" onClick={onSkip} className="self-auto">
          <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          {text.skip}
        </Button>
      </div>
    </div>
  )
}
