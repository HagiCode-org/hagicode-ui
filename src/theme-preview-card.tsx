import { memo, type ReactNode } from 'react'
import { Badge } from './badge.js'
import { DialogClose } from './dialog.js'
import { cn } from './utils.js'

export interface ThemePreviewCardProps {
  /** Only names the test ids. */
  themeId: string
  /** `data-theme-preview` of the miniature: the app's theme rules paint it from this. */
  previewTheme: string
  name: string
  groupLabel: string
  modeLabel: string
  /** Accessible name of the interactive card. */
  ariaLabel?: string
  isActive: boolean
  onSelect?: () => void
  /** Glyph beside the name. */
  icon?: ReactNode
  /** Address of the picture that fades in under the miniature's content. */
  backgroundImage?: string | null
  /** Word in the miniature's button. */
  buttonLabel?: string
  /** Badge of the active card. */
  activeBadgeLabel?: string
  /** Choosing also closes the dialog around the card. */
  closeOnSelect?: boolean
  interactive?: boolean
  className?: string
}

/** A theme as a miniature app window, with its name, group and mode beneath. */
export const ThemePreviewCard = memo(function ThemePreviewCard({
  themeId,
  previewTheme,
  name,
  groupLabel,
  modeLabel,
  ariaLabel,
  isActive,
  onSelect,
  icon,
  backgroundImage,
  buttonLabel = 'Button',
  activeBadgeLabel = 'Selected',
  closeOnSelect = false,
  interactive = true,
  className,
}: ThemePreviewCardProps) {
  const content = (
    <>
      <div className="theme-preview-area flex h-[140px] flex-col overflow-hidden rounded-md border" data-theme-preview={previewTheme}>
        {/* Mini app header */}
        <div className="theme-preview-header flex h-7 shrink-0 items-center gap-1.5 border-b border-border bg-card px-2">
          <div className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
          <div className="h-1.5 w-12 rounded-full bg-border" />
          <div className="ml-auto flex gap-1">
            <div className="h-2.5 w-2.5 rounded-full bg-border" />
            <div className="h-2.5 w-2.5 rounded-full bg-border" />
          </div>
        </div>

        {/* Body: sidebar + main */}
        <div className="flex min-h-0 flex-1">
          {/* Sidebar */}
          <div className="flex w-14 shrink-0 flex-col gap-1.5 border-r border-border bg-muted p-1.5 pt-2">
            <div className="h-1.5 w-8 rounded-full bg-primary" />
            <div className="h-1.5 w-9 rounded-full bg-border" />
            <div className="h-1.5 w-7 rounded-full bg-border" />
            <div className="h-1.5 w-9 rounded-full bg-border" />
          </div>

          {/* Main content */}
          <div className="relative flex min-h-0 flex-1 flex-col gap-2 overflow-hidden bg-background p-2">
            {backgroundImage ? (
              <div
                aria-hidden="true"
                data-testid={`theme-preview-background-image-${themeId}`}
                className="pointer-events-none absolute inset-0 z-0 opacity-50"
                style={{
                  backgroundImage: `url(${backgroundImage})`,
                  backgroundPosition: 'center bottom',
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: 'cover',
                  WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, transparent 52%, rgba(0, 0, 0, 0.35) 70%, black 100%)',
                  maskImage: 'linear-gradient(to bottom, transparent 0%, transparent 52%, rgba(0, 0, 0, 0.35) 70%, black 100%)',
                }}
              />
            ) : null}

            <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-2">
              {/* Content header */}
              <div className="flex items-center gap-2">
                <div className="h-2 w-16 rounded-full bg-border" />
                <div className="ml-auto h-4 rounded-full bg-primary px-2 text-[8px] font-semibold leading-4 text-primary-foreground">{buttonLabel}</div>
              </div>

              {/* Content cards row */}
              <div className="flex gap-1.5">
                <div className="flex flex-1 flex-col gap-1 rounded border border-border bg-card p-1.5">
                  <div className="h-1.5 w-10 rounded-full bg-border" />
                  <div className="h-1 w-full rounded-full bg-border" />
                  <div className="h-1 w-3/4 rounded-full bg-border" />
                </div>
                <div className="flex flex-1 flex-col gap-1 rounded border border-border bg-card p-1.5">
                  <div className="h-1.5 w-8 rounded-full bg-border" />
                  <div className="h-1 w-full rounded-full bg-border" />
                  <div className="h-1 w-2/3 rounded-full bg-border" />
                </div>
              </div>

              {/* Status bar */}
              <div className="mt-auto flex items-center gap-1.5">
                <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                <div className="h-1 w-14 rounded-full bg-border" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between px-2 pb-2">
        <div className="flex items-center gap-2">
          {icon}
          <div className="flex flex-col">
            <span className="text-sm font-medium leading-tight">{name}</span>
            <span className="text-xs leading-tight text-muted-foreground">
              {groupLabel} · {modeLabel}
            </span>
          </div>
        </div>

        {isActive ? (
          <Badge variant="default" className="text-xs">
            {activeBadgeLabel}
          </Badge>
        ) : null}
      </div>
    </>
  )

  const sharedClassName = cn(
    'relative overflow-hidden rounded-lg border text-left transition-all duration-200',
    interactive && 'cursor-pointer hover:scale-[1.02] hover:border-primary active:scale-[0.98]',
    interactive && 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
    'opacity-80 hover:opacity-100',
    isActive && 'ring-2 ring-primary ring-offset-2',
    className,
  )

  const card = interactive ? (
    <button
      type="button"
      aria-label={ariaLabel ?? `Switch to ${name}, ${groupLabel} theme, ${modeLabel} mode`}
      aria-pressed={isActive}
      data-testid={`theme-preview-card-${themeId}`}
      className={sharedClassName}
      onClick={() => onSelect?.()}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect?.()
        }
      }}
    >
      {content}
    </button>
  ) : (
    <div data-testid={`theme-preview-card-${themeId}`} className={sharedClassName}>
      {content}
    </div>
  )

  if (!closeOnSelect || !interactive) {
    return card
  }

  return <DialogClose asChild>{card}</DialogClose>
})
