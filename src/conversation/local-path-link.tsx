import { FileCode2, FolderOpen } from 'lucide-react'
import { createContext, memo, useContext, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { useUiText } from '../ui-text.js'
import { getPathOpenModeLabelKey, PathOpenModeMenu, type PathOpenMode, type PathOpenModeState } from './path-open-mode-menu.js'

/**
 * What the app supplies for the local-path components. Without a `LocalPathProvider` they degrade to plain content:
 * no path link, no image thumbnail, and no launch.
 */
export interface LocalPathOpenRequest {
  sessionId: string
  rawPath: string
  mode: PathOpenMode
}

export interface LocalPathAdapter {
  /** The app's path-open-mode hook. Called in render, like any hook. */
  usePathOpenMode: (options: { hasSession: boolean }) => PathOpenModeState
  /** Opens a path on the computer HagiCode runs on (Explorer, VS Code or Zed). */
  openPathOnHost: (request: LocalPathOpenRequest) => void | Promise<void>
  /** Fetches the bytes of an image in a session's local path. `cancel` drops the request. */
  requestSessionLocalImage: (sessionId: string, rawPath: string) => Promise<Blob> & { cancel: () => void }
}

// Without an adapter no host launch is possible, so only No link is available.
const NO_HOST_MODES = {
  explorer: { available: false, reason: 'host-launch-unavailable' },
  vscode: { available: false, reason: 'host-launch-unavailable' },
  zed: { available: false, reason: 'host-launch-unavailable' },
  none: { available: true, reason: null },
} as const satisfies PathOpenModeState['availability']

const defaultAdapter: LocalPathAdapter = {
  usePathOpenMode: () => ({
    storedMode: 'none',
    effectiveMode: 'none',
    availability: NO_HOST_MODES,
    platform: 'unknown',
    setMode: async () => {},
  }),
  openPathOnHost: () => {},
  requestSessionLocalImage: () => Object.assign(Promise.reject(new Error('No local image adapter is provided.')), { cancel: () => {} }),
}

const LocalPathContext = createContext<LocalPathAdapter>(defaultAdapter)

/** Supplies the app's path-open and image adapter to the local-path components below it. Memoize `adapter`. */
export function LocalPathProvider({ adapter, children }: { adapter: LocalPathAdapter; children: ReactNode }) {
  return <LocalPathContext.Provider value={adapter}>{children}</LocalPathContext.Provider>
}

export function useLocalPathAdapter(): LocalPathAdapter {
  return useContext(LocalPathContext)
}

type LocalPathLinkProps = {
  rawPath: string
  displayText: string
  pathKind: 'file' | 'folder'
  sessionId?: string
  sessionTitle?: string
}

/** True when a non-collapsed window selection touches the element, i.e. the mouse was dragged over it. */
function selectionTouches(element: Element): boolean {
  const selection = window.getSelection()
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
    return false
  }

  return selection.getRangeAt(0).intersectsNode(element)
}

/**
 * A local path in a conversation. In Explorer or VS Code it opens on the host; in No link it stays plain text.
 *
 * Styles: Tailwind utilities only, so the app's Tailwind must scan this package. Text: `UiTextProvider`.
 */
export const LocalPathLink = memo(function LocalPathLink({ rawPath, displayText, pathKind, sessionId, sessionTitle }: LocalPathLinkProps) {
  const t = useUiText()
  const { usePathOpenMode, openPathOnHost } = useLocalPathAdapter()
  const Icon = pathKind === 'file' ? FileCode2 : FolderOpen
  const hasSession = Boolean(sessionId && sessionTitle)
  const pathOpen = usePathOpenMode({ hasSession })
  const { effectiveMode } = pathOpen

  // No link mode, or no session to open the path in, keeps the path as ordinary text: no link, icon or dropdown.
  if (effectiveMode === 'none' || !sessionId || !sessionTitle) {
    return <>{displayText}</>
  }

  const open = () => {
    void openPathOnHost({
      sessionId,
      rawPath,
      mode: effectiveMode,
    })
  }

  const title = t(pathKind === 'file' ? 'chat.localPaths.openFileWithMode' : 'chat.localPaths.openFolderWithMode', {
    mode: t(getPathOpenModeLabelKey(effectiveMode, pathOpen.platform)),
  })

  return (
    <>
      <span
        role="link"
        tabIndex={0}
        title={title}
        className="cursor-pointer select-text break-all rounded-sm text-primary-text underline decoration-dotted underline-offset-4 transition-colors hover:text-primary-text/80 hover:decoration-solid focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={(event: MouseEvent<HTMLSpanElement>) => {
          // A double or triple click selects text instead of opening, and so does a drag that ends on the path.
          if (event.detail > 1 || selectionTouches(event.currentTarget)) {
            return
          }

          open()
        }}
        onKeyDown={(event: KeyboardEvent<HTMLSpanElement>) => {
          // A link opens on Enter. Space scrolls the transcript, as it does on any other text.
          if (event.key !== 'Enter' || event.target !== event.currentTarget) {
            return
          }

          event.preventDefault()
          open()
        }}
        data-testid={`chat-local-path-link-${pathKind}`}
      >
        <Icon className="mr-1 inline-block h-3.5 w-3.5 select-none align-[-0.125em]" aria-hidden="true" />
        {displayText}
      </span>
      <PathOpenModeMenu storedMode={pathOpen.storedMode} availability={pathOpen.availability} platform={pathOpen.platform} onSelectMode={(mode) => void pathOpen.setMode(mode)} />
    </>
  )
})
