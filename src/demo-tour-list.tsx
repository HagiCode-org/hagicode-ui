// The list of a demo's guided tours: the links, and the search and filters that help find one among many.
import { useEffect, useRef, useState, type ComponentType, type KeyboardEvent } from 'react'
import { RouteIcon, XIcon } from 'lucide-react'
import { Badge } from './badge.js'
import { Button } from './button.js'
import type { DemoTour, DemoTourLevel } from './demo-tour.js'
import { Empty, EmptyContent, EmptyTitle } from './empty.js'
import { SearchInput } from './search-input.js'
import { ToggleGroup, ToggleGroupItem } from './toggle-group.js'
import { cn } from './utils.js'

/** An icon as a component, such as one of `lucide-react`, so a `.ts` file can register it. */
export type DemoTourIcon = ComponentType<{ className?: string }>

/** One group of tours. A tour joins it by naming its `id` in `catalog`. */
export interface DemoTourCatalog {
  id: string
  title: string
  icon?: DemoTourIcon
}

/** The texts of search and filters. Each has an English default. */
export interface DemoTourBrowseLabels {
  /** Placeholder and accessible name of the search field. */
  search?: string
  clearSearch?: string
  /** The choice that leaves the catalog or the level open. */
  all?: string
  beginner?: string
  basic?: string
  advanced?: string
  /** Accessible names of the three filters. */
  catalogs?: string
  level?: string
  tags?: string
  /** Shown when nothing matches. */
  empty?: string
  /** The button that drops the search and every filter. */
  clear?: string
  /** Read out as the matches change, with `{{total}}` standing for the number. */
  tourCount?: string
}

const DEFAULT_LABELS: Required<DemoTourBrowseLabels> = {
  search: 'Search tours',
  clearSearch: 'Clear search',
  all: 'All',
  beginner: 'Beginner',
  basic: 'Basic',
  advanced: 'Advanced',
  catalogs: 'Catalogs',
  level: 'Level',
  tags: 'Tags',
  empty: 'No tour matches',
  clear: 'Clear filters',
  tourCount: '{{total}} tours',
}

const LEVELS: readonly DemoTourLevel[] = ['beginner', 'basic', 'advanced']

const PARAM = 'tour'

/** The link that starts a tour. It loads the demo afresh, so every run begins in the same state. */
export function demoTourHref(id: string): string {
  return `/?${new URLSearchParams({ [PARAM]: id })}`
}

export interface DemoTourQuery {
  /** Words that must all appear in the title, the summary, a tag, the catalog's title or `keywords`. */
  query?: string
  /** A catalog id. */
  catalog?: string
  level?: DemoTourLevel | ''
  /** A tour passes with any one of them. */
  tags?: readonly string[]
}

/** The tours that pass the search and every filter that is set, in the order they were registered. */
export function filterDemoTours(tours: readonly DemoTour[], catalogs: readonly DemoTourCatalog[], { query = '', catalog, level, tags = [] }: DemoTourQuery): DemoTour[] {
  const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean)
  return tours.filter((tour) => {
    if (catalog && tour.catalog !== catalog) return false
    if (level && tour.level !== level) return false
    if (tags.length > 0 && !tags.some((tag) => tour.tags?.includes(tag))) return false
    const text = [tour.title, tour.summary, ...(tour.tags ?? []), catalogs.find((entry) => entry.id === tour.catalog)?.title, tour.keywords].join('\n').toLocaleLowerCase()
    return words.every((word) => text.includes(word))
  })
}

export interface DemoTourListProps {
  tours: readonly DemoTour[]
  stepCount: string
  /** Gives a tour without an icon of its own the icon of its catalog. */
  catalogs?: readonly DemoTourCatalog[]
  /** The names of the levels, shown on the tours that have one. */
  labels?: DemoTourBrowseLabels
  /** Keeps a column for icons. By default only when a tour or a catalog of those given has one. */
  icons?: boolean
  className?: string
}

/** The tours as links, one each. */
export function DemoTourList({ tours, stepCount, catalogs = [], labels, icons, className }: DemoTourListProps) {
  const list = useRef<HTMLUListElement>(null)
  // A tour starts from a load. An app that routes its own links would take the click and only change the address, so
  // the click stops at `window`, which hears it before any listener of the app's on `document`.
  useEffect(() => {
    const keep = (event: Event) => {
      if (list.current?.contains(event.target as Node)) event.stopPropagation()
    }
    window.addEventListener('click', keep, true)
    return () => window.removeEventListener('click', keep, true)
  }, [])

  const withIcons = icons ?? tours.some((tour) => tour.icon ?? catalogs.find((entry) => entry.id === tour.catalog)?.icon)

  return (
    <ul ref={list} data-slot="demo-tour-list" className={cn('m-0 flex list-none flex-col gap-2 overflow-y-auto p-0', className)}>
      {tours.map((tour) => {
        const Icon = withIcons ? (tour.icon ?? catalogs.find((entry) => entry.id === tour.catalog)?.icon ?? RouteIcon) : undefined
        return (
          <li key={tour.id} className="min-w-0">
            <Button asChild variant="outline" className="h-full w-full items-start justify-start gap-3 px-3 py-2.5 text-left whitespace-normal">
              <a href={demoTourHref(tour.id)}>
                {Icon && (
                  <span aria-hidden="true" data-slot="demo-tour-icon" className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-foreground">
                    <Icon className="size-4" />
                  </span>
                )}
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-sm font-semibold">{tour.title}</span>
                  <span className="text-[0.8125rem] leading-5 font-normal text-muted-foreground">{tour.summary}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-normal text-muted-foreground">
                    {tour.level && <Badge variant="neutral">{labels?.[tour.level] ?? DEFAULT_LABELS[tour.level]}</Badge>}
                    <span className="tabular-nums">{stepCount.replace('{{total}}', String(tour.steps.length))}</span>
                    {tour.tags?.map((tag) => (
                      <span key={tag} className="max-w-full truncate">
                        #{tag}
                      </span>
                    ))}
                  </span>
                </span>
              </a>
            </Button>
          </li>
        )
      })}
    </ul>
  )
}

// One look for the chosen state of all three filters.
const chosen =
  'border border-border font-normal aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:font-medium data-[state=on]:border-primary data-[state=on]:bg-primary/10 data-[state=on]:font-medium'

export interface DemoTourBrowserProps {
  tours: readonly DemoTour[]
  /** In the order they are listed. One that no tour names is left out. */
  catalogs?: readonly DemoTourCatalog[]
  labels: DemoTourBrowseLabels & { stepCount: string }
  className?: string
}

/**
 * The tours with a search field and, as far as the tours carry them, filters for catalog, level and tags. It fills the
 * height it is given and scrolls the list inside.
 */
export function DemoTourBrowser({ tours, catalogs = [], labels, className }: DemoTourBrowserProps) {
  const [query, setQuery] = useState('')
  const [catalog, setCatalog] = useState('')
  const [level, setLevel] = useState<DemoTourLevel | ''>('')
  const [tags, setTags] = useState<string[]>([])
  const root = useRef<HTMLDivElement>(null)

  const text = { ...DEFAULT_LABELS, ...labels }
  const groups = catalogs.filter((entry) => tours.some((tour) => tour.catalog === entry.id))
  const levels = LEVELS.filter((name) => tours.some((tour) => tour.level === name))
  const allTags = [...new Set(tours.flatMap((tour) => tour.tags ?? []))]
  // From all the tours, so the column does not come and go as the list is filtered.
  const icons = tours.some((tour) => tour.icon) || groups.some((entry) => entry.icon)
  // Everything but the catalog, so that each catalog's number says what choosing it would show.
  const matches = filterDemoTours(tours, catalogs, { query, level, tags })
  const shown = catalog ? matches.filter((tour) => tour.catalog === catalog) : matches

  const search = () => root.current?.querySelector('input')?.focus()
  const reset = () => {
    setQuery('')
    setCatalog('')
    setLevel('')
    setTags([])
    search()
  }
  const openFirst = (event: KeyboardEvent<HTMLInputElement>) => {
    // Enter also ends an input method's composition, which must not start a tour.
    if (event.key !== 'Enter' || event.nativeEvent.isComposing || !query.trim()) return
    event.preventDefault()
    root.current?.querySelector<HTMLAnchorElement>('[data-slot="demo-tour-list"] a')?.click()
  }

  return (
    <div ref={root} data-slot="demo-tour-browser" className={cn('flex min-h-0 flex-1 flex-col gap-3', className)}>
      <SearchInput
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={openFirst}
        placeholder={text.search}
        aria-label={text.search}
        inputClassName="h-9"
        endAdornment={
          query ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={text.clearSearch}
              onClick={() => {
                setQuery('')
                search()
              }}
            >
              <XIcon />
            </Button>
          ) : null
        }
      />

      {(levels.length > 0 || allTags.length > 0) && (
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
          {levels.length > 0 && (
            <ToggleGroup type="single" size="sm" spacing={1} value={level || 'all'} onValueChange={(next) => setLevel(next === 'all' || !next ? '' : (next as DemoTourLevel))} aria-label={text.level} className="shrink-0 p-[3px]">
              <ToggleGroupItem value="all" className={chosen}>
                {text.all}
              </ToggleGroupItem>
              {levels.map((name) => (
                <ToggleGroupItem key={name} value={name} className={chosen}>
                  {text[name]}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          )}
          {allTags.length > 0 && (
            <ToggleGroup type="multiple" size="sm" spacing={1} value={tags} onValueChange={setTags} aria-label={text.tags}
              // On a phone one row that scrolls sideways; wider, two rows that scroll down, so tags never push the list away.
              className="w-full min-w-0 overflow-x-auto p-[3px] sm:max-h-[4.125rem] sm:flex-1 sm:flex-wrap sm:overflow-y-auto"
            >
              {allTags.map((tag) => (
                <ToggleGroupItem key={tag} value={tag} className={cn(chosen, 'rounded-full')}>
                  #{tag}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          )}
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col gap-2 border-t pt-2 sm:flex-row">
        {groups.length > 0 && (
          <nav aria-label={text.catalogs} className="flex shrink-0 gap-1 overflow-x-auto p-1 sm:w-48 sm:flex-col sm:overflow-x-hidden sm:overflow-y-auto sm:border-r sm:pr-2">
            {[{ id: '', title: text.all, icon: undefined }, ...groups].map(({ id, title, icon: Icon }) => {
              const total = id ? matches.filter((tour) => tour.catalog === id).length : matches.length
              return (
                <Button
                  key={id}
                  type="button"
                  variant="ghost"
                  aria-pressed={catalog === id}
                  className={cn(chosen, 'shrink-0 justify-start gap-2 border-transparent max-sm:h-9', total === 0 && 'text-muted-foreground')}
                  onClick={() => setCatalog(id)}
                >
                  {Icon && <Icon className="size-4" />}
                  <span className="min-w-0 flex-1 truncate text-left">{title}</span>
                  <span className="text-xs font-normal text-muted-foreground tabular-nums">{total}</span>
                </Button>
              )
            })}
          </nav>
        )}
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto p-1">
          {shown.length > 0 ? (
            <DemoTourList
              tours={shown}
              catalogs={catalogs}
              labels={labels}
              stepCount={labels.stepCount}
              icons={icons}
              className="grid grid-cols-[repeat(auto-fill,minmax(min(17rem,100%),1fr))] content-start overflow-visible"
            />
          ) : (
            <Empty>
              <EmptyTitle>{text.empty}</EmptyTitle>
              <EmptyContent>
                <Button type="button" variant="outline" onClick={reset}>
                  {text.clear}
                </Button>
              </EmptyContent>
            </Empty>
          )}
        </div>
      </div>
      <span role="status" className="sr-only">
        {text.tourCount.replace('{{total}}', String(shown.length))}
      </span>
    </div>
  )
}
