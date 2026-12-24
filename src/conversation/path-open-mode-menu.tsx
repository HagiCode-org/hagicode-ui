import { ChevronDown } from 'lucide-react'
import { Button } from '../button.js'
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '../dropdown-menu.js'
import { useUiText } from '../ui-text.js'
import type { ServerPlatform } from './local-path-parser.js'

/** Where a local path opens. `none` keeps the path as plain text. */
export const PATH_OPEN_MODES = ['explorer', 'vscode', 'zed', 'none'] as const

export type PathOpenMode = (typeof PATH_OPEN_MODES)[number]

export type PathOpenUnavailableReason = 'no-session' | 'host-launch-unavailable' | 'vscode-not-found'

export type PathOpenModeAvailability = {
  available: boolean
  reason: PathOpenUnavailableReason | null
}

/**
 * What the app supplies for the path open mode of a message: the stored mode, the mode a path is rendered in, every
 * mode's availability, the server platform and a setter. The app's own hook returns this shape.
 */
export type PathOpenModeState = {
  storedMode: PathOpenMode
  effectiveMode: PathOpenMode
  availability: Record<PathOpenMode, PathOpenModeAvailability>
  platform: ServerPlatform
  setMode: (mode: PathOpenMode) => Promise<void>
}

type PathOpenModeMenuProps = {
  storedMode: PathOpenMode
  availability: Record<PathOpenMode, PathOpenModeAvailability>
  platform: ServerPlatform
  onSelectMode: (mode: PathOpenMode) => void
}

const REASON_KEYS: Record<NonNullable<PathOpenModeAvailability['reason']>, string> = {
  'no-session': 'chat.pathOpenMode.reasons.noSession',
  'host-launch-unavailable': 'chat.pathOpenMode.reasons.hostLaunchUnavailable',
  'vscode-not-found': 'chat.pathOpenMode.reasons.vscodeNotFound',
}

/**
 * Message key of a mode's label. The Explorer label follows the server operating system: Explorer on Windows, Finder on
 * macOS, and File manager on Linux or when the platform is unknown.
 */
export function getPathOpenModeLabelKey(mode: PathOpenMode, platform: ServerPlatform): string {
  switch (mode) {
    case 'explorer':
      if (platform === 'windows') {
        return 'chat.pathOpenMode.modes.explorer'
      }
      if (platform === 'macos') {
        return 'chat.pathOpenMode.modes.finder'
      }
      return 'chat.pathOpenMode.modes.fileManager'
    case 'vscode':
      return 'chat.pathOpenMode.modes.vscode'
    case 'zed':
      return 'chat.pathOpenMode.modes.zed'
    case 'none':
      return 'chat.pathOpenMode.modes.none'
  }
}

/**
 * The always-visible control beside a path link: it lists every mode, marks the stored one and changes it.
 * It sits outside the path text, so it never enters a text selection, and choosing a mode never opens the path.
 *
 * Uses the package's `Button` and `DropdownMenu`; the text comes from `UiTextProvider`.
 */
export function PathOpenModeMenu({ storedMode, availability, platform, onSelectMode }: PathOpenModeMenuProps) {
  const t = useUiText()
  const currentLabel = t(getPathOpenModeLabelKey(storedMode, platform))

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={t('chat.pathOpenMode.triggerLabel', { mode: currentLabel })}
          title={t('chat.pathOpenMode.triggerLabel', { mode: currentLabel })}
          data-testid="chat-path-open-mode-trigger"
          className="ml-0.5 align-[-0.125em] text-muted-foreground select-none hover:text-foreground"
          onClick={(event) => event.stopPropagation()}
        >
          <ChevronDown aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-auto min-w-48 select-none">
        <DropdownMenuLabel>{t('chat.pathOpenMode.menuTitle')}</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={storedMode}
          onValueChange={(value) => {
            const mode = PATH_OPEN_MODES.find((candidate) => candidate === value)
            if (mode) {
              onSelectMode(mode)
            }
          }}
        >
          {PATH_OPEN_MODES.map((mode) => {
            const entry = availability[mode]
            const reasonKey = entry.reason ? REASON_KEYS[entry.reason] : null
            return (
              <DropdownMenuRadioItem key={mode} value={mode} disabled={!entry.available} data-testid={`chat-path-open-mode-option-${mode}`} className="items-start">
                <span className="flex flex-col">
                  <span>{t(getPathOpenModeLabelKey(mode, platform))}</span>
                  {reasonKey ? <span className="text-[length:var(--text-micro)] text-muted-foreground">{t(reasonKey)}</span> : null}
                </span>
              </DropdownMenuRadioItem>
            )
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
