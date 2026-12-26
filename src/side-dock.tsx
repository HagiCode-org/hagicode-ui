import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from './utils.js'
import { MorphIcon } from './morph-icon.js'
import { CHEVRON_FALLBACK, CHEVRON_GLYPHS, CHEVRON_MORPH_SPRING, type ChevronState } from './morph-glyphs.js'
import { useDisclosurePresence } from './use-disclosure-presence.js'

export interface SideDockTab<T extends string = string> {
  id: T
  /** The short tab name. */
  label: string
  /** The tab's full accessible name: the label with its state, so the glance figures are readable by a screen reader. */
  ariaLabel: string
  /** A small icon that stands for the list in the collapsed banner. Leave it out when the glance already starts with a glyph. */
  icon?: ReactNode
  /** What the tab shows after its label, and the banner after its icon: a status glyph, a count, a few figures. */
  glance: ReactNode
  /** A state line above the tab's content when the tab is open; null leaves it out. */
  summary?: ReactNode
  /** The tab's content. It is called only for the shown tab, with whether the dock is open (false while it closes). */
  renderBody: (open: boolean) => ReactNode
}

export interface SideDockLabels {
  /** Names the dock and its tab list. */
  region: string
  /** The chevron that closes the open dock. */
  collapse: string
  /** The hover title of the collapsed banner. */
  expand: string
}

const DEFAULT_LABELS: SideDockLabels = { region: 'Session activity', collapse: 'Collapse', expand: 'Expand' }

export interface SessionSideDockProps<T extends string = string> {
  /** `card` is the bordered card in the chat drawer rail; `inline` is the full-width strip in the page column. */
  variant: 'card' | 'inline'
  tabs: readonly SideDockTab<T>[]
  /** The shown tab. Kept while the dock is closed, so the tab indicator and the next opening land on it. */
  activeTab: T | null
  open: boolean
  onSelectTab: (id: T) => void
  onToggle: () => void
  labels?: Partial<SideDockLabels>
  /** Attributes the app puts on a tab and on its banner chip, such as a guided-tour anchor. */
  tabAttributes?: (id: T) => Record<`data-${string}`, string>
  /** Test id of the dock itself. */
  testId?: string
}

/**
 * A strip above a composer that fuses a few lists. Collapsed it is one small banner: a single button that reads them as
 * one line of icons and figures, and that works from a 288px rail to a full page column. Clicking it opens the dock on
 * the remembered tab; inside, the lists become tabs over one scroll region. Needs `side-dock.css`.
 *
 * Open, the bar is a tablist with manual activation: arrow keys, Home and End move focus, Enter or Space picks the
 * tab. Picking the open tab again closes the dock, and so does the chevron at the end of the bar.
 */
export function SessionSideDock<T extends string = string>({ variant, tabs, activeTab, open, onSelectTab, onToggle, labels, tabAttributes, testId = 'side-dock' }: SessionSideDockProps<T>) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const baseId = useId()
  const bodyId = `${baseId}-body`
  const presence = useDisclosurePresence(open)
  const tablistRef = useRef<HTMLDivElement>(null)
  const bannerRef = useRef<HTMLButtonElement>(null)
  // Banner and tab bar are different elements, so the one the user used is gone after the dock changes state: focus follows it.
  const focusAfterToggle = useRef<'tab' | 'banner' | null>(null)
  const tabRefs = useRef(new Map<T, HTMLButtonElement>())
  const [placed, setPlaced] = useState(false)
  const [roving, setRoving] = useState<T | null>(null)
  // The tab whose content is arriving because the user switched tabs inside an open dock. Opening the dock does not set it.
  const [enteringTab, setEnteringTab] = useState<T | null>(null)

  const tabIds = tabs.map((tab) => tab.id).join('|')
  const rovingId = roving && tabs.some((tab) => tab.id === roving) ? roving : (activeTab ?? tabs[0]?.id ?? null)

  // The indicator is one bar under the tablist: it is placed from the active tab's box, and only transform moves it.
  useLayoutEffect(() => {
    const list = tablistRef.current
    const element = activeTab ? tabRefs.current.get(activeTab) : undefined
    if (!list || !element) {
      return undefined
    }
    const place = () => {
      list.style.setProperty('--side-dock-indicator-x', `${element.offsetLeft}px`)
      list.style.setProperty('--side-dock-indicator-scale', String(element.offsetWidth))
      setPlaced(true)
    }
    place()
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(place) : null
    observer?.observe(list)
    return () => observer?.disconnect()
  }, [activeTab, tabIds, open])

  useEffect(() => {
    const target = focusAfterToggle.current
    focusAfterToggle.current = null
    if (target === 'tab' && open && activeTab) {
      tabRefs.current.get(activeTab)?.focus()
    } else if (target === 'banner' && !open) {
      bannerRef.current?.focus()
    }
  }, [open, activeTab])

  if (tabs.length === 0) {
    return null
  }

  const pickTab = (id: T) => {
    if (open && id === activeTab) {
      setEnteringTab(null)
      focusAfterToggle.current = 'banner'
      onToggle()
      return
    }
    setEnteringTab(open ? id : null)
    onSelectTab(id)
  }

  const moveFocus = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = tabs.findIndex((tab) => tab.id === rovingId)
    let next = index
    if (event.key === 'ArrowRight') {
      next = (index + 1) % tabs.length
    } else if (event.key === 'ArrowLeft') {
      next = (index - 1 + tabs.length) % tabs.length
    } else if (event.key === 'Home') {
      next = 0
    } else if (event.key === 'End') {
      next = tabs.length - 1
    } else {
      return
    }
    event.preventDefault()
    const target = tabs[next]
    setRoving(target.id)
    tabRefs.current.get(target.id)?.focus()
  }

  const tabDomId = (id: T) => `${baseId}-tab-${id}`
  const panelDomId = (id: T) => `${baseId}-panel-${id}`

  return (
    <section
      className={cn('side-dock', variant === 'card' && 'side-dock--card')}
      data-variant={variant}
      data-open={open ? 'true' : 'false'}
      aria-label={text.region}
      data-testid={testId}
    >
      {open ? (
        <div className="side-dock-bar">
          <div ref={tablistRef} role="tablist" aria-label={text.region} className="side-dock-tablist" onKeyDown={moveFocus}>
            {tabs.map((tab) => {
              const selected = tab.id === activeTab
              return (
                <button
                  key={tab.id}
                  ref={(element) => {
                    if (element) {
                      tabRefs.current.set(tab.id, element)
                    } else {
                      tabRefs.current.delete(tab.id)
                    }
                  }}
                  type="button"
                  role="tab"
                  id={tabDomId(tab.id)}
                  className="side-dock-tab"
                  data-tab={tab.id}
                  {...tabAttributes?.(tab.id)}
                  data-selected={selected ? 'true' : 'false'}
                  aria-selected={selected}
                  aria-controls={tab.id === activeTab ? panelDomId(tab.id) : undefined}
                  aria-label={tab.ariaLabel}
                  title={tab.ariaLabel}
                  tabIndex={tab.id === rovingId ? 0 : -1}
                  onFocus={() => setRoving(tab.id)}
                  onClick={() => pickTab(tab.id)}
                >
                  <span className="side-dock-tab-label">{tab.label}</span>
                  <span className="side-dock-tab-glance">{tab.glance}</span>
                </button>
              )
            })}
            <span className="side-dock-indicator" aria-hidden="true" data-placed={placed ? 'true' : 'false'} data-visible="true" />
          </div>
          <button
            type="button"
            className="side-dock-toggle"
            onClick={() => {
              setEnteringTab(null)
              focusAfterToggle.current = 'banner'
              onToggle()
            }}
            aria-expanded={true}
            aria-controls={bodyId}
            aria-label={text.collapse}
            title={text.collapse}
            data-testid="side-dock-toggle"
          >
            <MorphIcon state={'open' as ChevronState} glyphs={CHEVRON_GLYPHS} fallback={CHEVRON_FALLBACK} spring={CHEVRON_MORPH_SPRING} size={16} />
          </button>
        </div>
      ) : (
        <button
          ref={bannerRef}
          type="button"
          className="side-dock-banner"
          onClick={() => {
            focusAfterToggle.current = 'tab'
            onToggle()
          }}
          aria-expanded={false}
          aria-controls={presence.mounted ? bodyId : undefined}
          aria-label={`${text.region}: ${tabs.map((tab) => tab.ariaLabel).join('; ')}`}
          title={text.expand}
          data-testid="side-dock-toggle"
        >
          <span className="side-dock-chips">
            {tabs.map((tab) => (
              <span key={tab.id} className="side-dock-chip" data-tab={tab.id} {...tabAttributes?.(tab.id)}>
                {tab.icon}
                <span className="side-dock-chip-label">{tab.label}</span>
                <span className="side-dock-chip-glance">{tab.glance}</span>
              </span>
            ))}
          </span>
          <MorphIcon state={'closed' as ChevronState} glyphs={CHEVRON_GLYPHS} fallback={CHEVRON_FALLBACK} spring={CHEVRON_MORPH_SPRING} size={16} />
        </button>
      )}

      {presence.mounted ? (
        <div id={bodyId} className="side-dock-disclosure" data-state={presence.state}>
          <div className="side-dock-disclosure-inner">
            {tabs.map((tab) => {
              const shown = tab.id === activeTab
              return (
                <div
                  key={tab.id}
                  role="tabpanel"
                  id={panelDomId(tab.id)}
                  aria-labelledby={tabDomId(tab.id)}
                  hidden={!shown}
                  className="side-dock-panel"
                  data-tab={tab.id}
                  data-entering={enteringTab === tab.id ? 'true' : undefined}
                  onAnimationEnd={(event) => {
                    if (event.target === event.currentTarget) {
                      setEnteringTab((current) => (current === tab.id ? null : current))
                    }
                  }}
                >
                  {shown ? (
                    <>
                      {tab.summary ? <div className="side-dock-summary">{tab.summary}</div> : null}
                      <div className="side-dock-panel-body">{tab.renderBody(open)}</div>
                    </>
                  ) : null}
                </div>
              )
            })}
          </div>
        </div>
      ) : null}
    </section>
  )
}
