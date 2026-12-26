import { ChevronDown, ChevronUp, Plus, RotateCcw, X } from 'lucide-react'
import { useDeferredValue, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'

import { Button } from './button.js'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './dialog.js'
import { HERO_KIT_LABELS, type HeroKitEntry, type HeroKitLabels, type HeroKitSkill, type HeroSkillKitModel } from './hero-kit-model.js'
import { KitEffects, KitFrame, KitGlobalMarker, KitPowerBar } from './kit-parts.js'
import { SearchInput } from './search-input.js'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select.js'
import { SkillIcon } from './skill-icon.js'
import { SkillKitTagFilter, collectSortedKitTags, matchesAnyKitTag, toggleKitTag, type FormatKitTag } from './skill-kit-tag-filter.js'
import { ToggleGroup, ToggleGroupItem } from './toggle-group.js'
import { cn } from './utils.js'

export type HeroKitLibraryProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  skillKit: HeroSkillKitModel
  /** Every kit of `skillKit`, the core kit first, each with the skills it holds. */
  entries: readonly HeroKitEntry[]
  readOnly: boolean
  /** How many kits can be bound. */
  maxKits?: number
  /** How a tag is written for people. */
  formatTag?: FormatKitTag
  labels?: Partial<HeroKitLabels>
  /** The kit the library opens on, when it was opened from one kit. */
  initialKitId?: string
}

type Filter = 'all' | 'equipped' | 'builtIn' | 'scan' | 'custom'
type SortMode = 'default' | 'name-asc' | 'name-desc' | 'skills-desc'
const FILTER_LABEL_KEY = { all: 'filterAll', equipped: 'filterEquipped', builtIn: 'filterBuiltIn', scan: 'filterScan', custom: 'filterCustom' } as const satisfies Record<Filter, keyof HeroKitLabels>
const FILTERS = Object.keys(FILTER_LABEL_KEY) as Filter[]
const SORT_MODES: readonly SortMode[] = ['default', 'name-asc', 'name-desc', 'skills-desc']
const SORT_LABEL_KEY = {
  default: 'sortDefault',
  'name-asc': 'sortNameAsc',
  'name-desc': 'sortNameDesc',
  'skills-desc': 'sortSkillsDesc',
} as const satisfies Record<SortMode, keyof HeroKitLabels>
const nameCollator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })

type Match = { entry: HeroKitEntry; viaSkill: string | null }

const normalize = (value: string) => value.trim().toLocaleLowerCase()
const asIs: FormatKitTag = (tag) => tag
const kitBadge = (entry: HeroKitEntry, text: HeroKitLabels) => (entry.core ? text.coreBadge : entry.builtIn ? text.builtInBadge : entry.scan ? text.scanBadge : text.customBadge)

/**
 * The whole kit catalogue as an inventory: every kit is an item tile (a framed picture, its name and the skills it brings as
 * "+ skill" lines) in a grid grouped as Equipped, Built-in and Custom, with search and filters on top. Picking a tile opens it in
 * the inspector beside the grid: a large frame, the skills it brings with their state, which of them an earlier kit already
 * loads, and the equip / move / remove actions. The grid and the inspector scroll on their own, so dozens of kits stay one scroll
 * away. On a narrow screen the grid and the inspector take turns.
 */
export function HeroKitLibrary({ open, onOpenChange, skillKit, entries, readOnly, maxKits = 10, formatTag = asIs, labels, initialKitId }: HeroKitLibraryProps) {
  const text = { ...HERO_KIT_LABELS, ...labels }
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const [filter, setFilter] = useState<Filter>('all')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [sortMode, setSortMode] = useState<SortMode>('default')
  const [pickedId, setPickedId] = useState<string | null>(null)
  const gridRef = useRef<HTMLDivElement | null>(null)

  const boundIds = skillKit.value
  const availableTags = useMemo(() => collectSortedKitTags(entries, formatTag), [entries, formatTag])
  const activeSelectedTags = useMemo(() => selectedTags.filter((tag) => availableTags.includes(tag)), [availableTags, selectedTags])

  const needle = normalize(deferredQuery)
  const baseMatches = useMemo(() => {
    return entries.flatMap((entry): Match[] => {
      if (filter === 'equipped' && entry.slot === null && !entry.core && !entry.global) return []
      if (filter === 'builtIn' && !entry.builtIn) return []
      if (filter === 'scan' && !entry.scan) return []
      if (filter === 'custom' && (entry.builtIn || entry.scan || entry.core)) return []
      if (!needle) return [{ entry, viaSkill: null }]
      const tags = entry.tags ?? []
      if (
        normalize(entry.name).includes(needle) ||
        tags.some((tag) => normalize(tag).includes(needle) || normalize(formatTag(tag)).includes(needle))
      ) {
        return [{ entry, viaSkill: null }]
      }
      const skill = entry.skills.find((item) => normalize(item.name).includes(needle))
      return skill ? [{ entry, viaSkill: skill.name }] : []
    })
  }, [entries, filter, formatTag, needle])

  const tagCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const match of baseMatches) {
      for (const tag of match.entry.tags ?? []) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1)
      }
    }
    return counts
  }, [baseMatches])

  const visible = useMemo(() => {
    const matches = activeSelectedTags.length === 0 ? baseMatches : baseMatches.filter((m) => matchesAnyKitTag(m.entry.tags, activeSelectedTags))
    const compareByName = (a: Match, b: Match) => nameCollator.compare(a.entry.name, b.entry.name) || a.entry.id.localeCompare(b.entry.id)
    const sorted =
      sortMode === 'default'
        ? []
        : [...matches].sort((a, b) => {
            if (sortMode === 'name-asc') return compareByName(a, b)
            if (sortMode === 'name-desc') return compareByName(b, a)
            return b.entry.total - a.entry.total || compareByName(a, b)
          })
    // Every Hero loads the core kit and the global kits; the Hero's own slots hold the bound kits, and the rest are the catalogue.
    const everywhere = (m: Match) => m.entry.core || (m.entry.global && m.entry.slot === null)
    const unbound = (m: Match) => !everywhere(m) && m.entry.slot === null
    return {
      sorted,
      global: matches.filter(everywhere).sort((a, b) => (a.entry.core ? -1 : b.entry.core ? 1 : a.entry.name.localeCompare(b.entry.name))),
      equipped: matches.filter((m) => m.entry.slot !== null).sort((a, b) => (a.entry.slot ?? 0) - (b.entry.slot ?? 0)),
      builtIn: matches.filter((m) => unbound(m) && m.entry.builtIn).sort((a, b) => a.entry.id.localeCompare(b.entry.id)),
      scan: matches.filter((m) => unbound(m) && m.entry.scan && !m.entry.builtIn).sort((a, b) => a.entry.name.localeCompare(b.entry.name) || a.entry.id.localeCompare(b.entry.id)),
      custom: matches.filter((m) => unbound(m) && !m.entry.builtIn && !m.entry.scan).sort((a, b) => a.entry.name.localeCompare(b.entry.name)),
      count: matches.length,
    }
  }, [activeSelectedTags, baseMatches, sortMode])

  const groups: Array<{ key: 'sorted' | 'global' | 'equipped' | 'builtIn' | 'scan' | 'custom'; label: string; items: Match[] }> =
    sortMode !== 'default'
      ? [{ key: 'sorted', label: text.sortedTitle, items: visible.sorted }]
      : [
          { key: 'global', label: text.globalGroup, items: visible.global },
          { key: 'equipped', label: text.filterEquipped, items: visible.equipped },
          { key: 'builtIn', label: text.filterBuiltIn, items: visible.builtIn },
          { key: 'scan', label: text.filterScan, items: visible.scan },
          { key: 'custom', label: text.filterCustom, items: visible.custom },
        ]
  const flat = useMemo(() => groups.flatMap((group) => group.items.map((m) => m.entry.id)), [groups])
  const hasResettableState = activeSelectedTags.length > 0 || sortMode !== 'default'
  const wanted = pickedId ?? initialKitId ?? null
  const selectedId = wanted && flat.includes(wanted) ? wanted : (flat[0] ?? null)
  const selected = entries.find((entry) => entry.id === selectedId) ?? null

  const atLimit = boundIds.length >= maxKits
  const boundEntries = boundIds.map((id) => entries.find((entry) => entry.id === id)).filter((entry): entry is HeroKitEntry => Boolean(entry))

  const focusTile = (id: string) =>
    Array.from(gridRef.current?.querySelectorAll<HTMLElement>('[data-kit-id]') ?? [])
      .find((element) => element.dataset.kitId === id)
      ?.focus()

  // Opened on one kit (from its name in the bay), the grid scrolls to it once so it is not lost among dozens.
  useEffect(() => {
    if (!open || !initialKitId) return
    Array.from(gridRef.current?.querySelectorAll<HTMLElement>('[data-kit-id]') ?? [])
      .find((element) => element.dataset.kitId === initialKitId)
      ?.scrollIntoView?.({ block: 'nearest' })
    // Once per open: the library is remounted for each open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const pick = (id: string) => {
    setPickedId(id)
  }

  // Arrow keys walk the grid: left and right step one tile, up and down step one row (the number of columns the grid has now).
  const onGridKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 0, ArrowUp: 0 }[event.key]
    if (step === undefined) return
    const currentId = document.activeElement?.getAttribute('data-kit-id') ?? ''
    const current = flat.indexOf(currentId)
    if (current < 0) return
    event.preventDefault()
    let delta = step
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const list = document.activeElement?.closest('ul')
      const columns = list ? Math.max(1, getComputedStyle(list).gridTemplateColumns.split(' ').filter(Boolean).length) : 1
      delta = event.key === 'ArrowDown' ? columns : -columns
    }
    const next = flat[Math.min(flat.length - 1, Math.max(0, current + delta))]
    if (!next) return
    setPickedId(next)
    focusTile(next)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={text.close} className="h-[min(48rem,calc(100dvh-2rem))] max-h-none w-[min(76rem,calc(100vw-2rem))] max-w-none gap-0 p-0" data-testid="hero-kit-library">
        <div className="flex h-full min-h-0 flex-col">
          <header className="shrink-0 space-y-3 border-b border-border/60 px-4 py-3">
            <div className="mr-5 space-y-0.5">
              <DialogTitle>{text.libraryTitle}</DialogTitle>
              <DialogDescription className="text-xs">{text.libraryDescription}</DialogDescription>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <SearchInput
                density="compact"
                iconSize="sm"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label={text.searchPlaceholder}
                placeholder={text.searchPlaceholder}
                className="w-full w-72 min-w-48"
                data-testid="hero-kit-library-search"
              />
              <ToggleGroup
                type="single"
                variant="outline"
                size="sm"
                value={filter}
                aria-label={text.libraryTitle}
                onValueChange={(next) => {
                  if (next) setFilter(next as Filter)
                }}
              >
                {FILTERS.map((item) => (
                  <ToggleGroupItem key={item} value={item} data-testid={`hero-kit-library-filter-${item}`}>
                    {text[FILTER_LABEL_KEY[item]]}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <SkillKitTagFilter
                availableTags={availableTags}
                selectedTags={activeSelectedTags}
                tagCounts={tagCounts}
                onToggleTag={(tag) => setSelectedTags((current) => toggleKitTag(current, tag))}
                onClearTags={() => setSelectedTags([])}
                dataTestId="hero-kit-library-tag-filter"
                formatTag={formatTag}
                labels={text.tags}
              />
              <Select
                value={sortMode}
                onValueChange={(value) => {
                  if (SORT_MODES.includes(value as SortMode)) {
                    setSortMode(value as SortMode)
                  }
                }}
              >
                <SelectTrigger aria-label={text.sortLabel} data-testid="hero-kit-library-sort" className="h-8 w-auto min-w-[9rem] text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SORT_MODES.map((mode) => (
                    <SelectItem key={mode} value={mode}>
                      {text[SORT_LABEL_KEY[mode]]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {hasResettableState ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 gap-1 px-2 text-xs"
                  data-testid="hero-kit-library-reset"
                  onClick={() => {
                    setSelectedTags([])
                    setSortMode('default')
                  }}
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  {text.resetFilters}
                </Button>
              ) : null}
              <span className="text-xs leading-5 text-muted-foreground tabular-nums" aria-live="polite" data-testid="hero-kit-library-count">
                {text.count(visible.count, entries.length)}
              </span>
            </div>
          </header>

          <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(19rem,23rem)]">
            <div ref={gridRef} className={'min-h-0 overflow-y-auto pb-3'} onKeyDown={onGridKeyDown} data-testid="hero-kit-library-list">
              {visible.count === 0 ? (
                <p className="p-4 text-sm text-muted-foreground" data-testid="hero-kit-library-empty">
                  {text.noResults(deferredQuery.trim())}
                </p>
              ) : (
                groups.map((group) =>
                  group.items.length === 0 ? null : (
                    <section key={group.key} aria-label={group.label} data-testid={`hero-kit-library-group-${group.key}`}>
                      <h4 className="sticky top-0 z-10 flex items-center justify-between bg-popover/95 px-4 py-1.5 text-xs font-medium leading-5 text-muted-foreground backdrop-blur-sm">
                        <span>{group.label}</span>
                        <span className="font-mono tabular-nums">{group.items.length}</span>
                      </h4>
                      <ul className="grid grid-cols-[repeat(auto-fill,minmax(14.5rem,1fr))] gap-2 px-4 pt-1 pb-2">
                        {group.items.map(({ entry, viaSkill }) => {
                          const isSelected = entry.id === selectedId
                          return (
                            <li key={entry.id} className="min-w-0">
                              <button
                                type="button"
                                data-kit-id={entry.id}
                                data-testid={`hero-kit-library-item-${entry.id}`}
                                aria-current={isSelected ? 'true' : undefined}
                                tabIndex={isSelected ? 0 : -1}
                                className={cn(
                                  'flex h-full w-full min-w-0 items-start gap-3 rounded-xl border p-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70',
                                  isSelected ? 'border-primary/70 bg-primary/10' : 'border-border/60 bg-muted/20 hover:border-border hover:bg-muted/40',
                                )}
                                onClick={() => pick(entry.id)}
                              >
                                <KitFrame name={entry.name} icon={entry.icon} state={entry.core ? 'core' : entry.slot !== null ? 'equipped' : 'available'} slot={entry.slot} />
                                <span className="min-w-0 flex-1 space-y-1">
                                  <span className="block truncate text-sm font-medium leading-5 text-foreground">{entry.name}</span>
                                  {entry.global ? <KitGlobalMarker label={text.loadedByEveryHero} /> : null}
                                  {viaSkill ? (
                                    <span className="block truncate text-xs leading-5 text-foreground" data-testid="hero-kit-library-match">
                                      {text.matchSkill(viaSkill)}
                                    </span>
                                  ) : (
                                    <KitEffects skills={entry.skills} total={entry.total} totalLabel={text.skillTotal} />
                                  )}
                                  <span className="block truncate text-xs leading-4 text-muted-foreground">
                                    {kitBadge(entry, text)} · {text.skillTotal(entry.total)}
                                  </span>
                                </span>
                              </button>
                            </li>
                          )
                        })}
                      </ul>
                    </section>
                  ),
                )
              )}
            </div>

            <div className="min-h-0 overflow-y-auto border-l border-border/60" data-testid="hero-kit-library-detail">
              {selected ? (
                <KitInspector
                  key={selected.id}
                  entry={selected}
                  boundEntries={boundEntries}
                  coreEntry={entries.find((entry) => entry.core) ?? null}
                  skillKit={skillKit}
                  readOnly={readOnly}
                  atLimit={atLimit}
                  maxKits={maxKits}
                  text={text}
                />
              ) : (
                <p className="p-5 text-sm text-muted-foreground">{text.selectPrompt}</p>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

type KitInspectorProps = {
  entry: HeroKitEntry
  boundEntries: HeroKitEntry[]
  coreEntry: HeroKitEntry | null
  skillKit: HeroSkillKitModel
  readOnly: boolean
  atLimit: boolean
  maxKits: number
  text: HeroKitLabels
}

/** One kit opened like an item: a large frame, what it is and where it sits, the actions, then every skill it brings. */
function KitInspector({ entry, boundEntries, coreEntry, skillKit, readOnly, atLimit, maxKits, text }: KitInspectorProps) {
  const equipped = entry.slot !== null
  const active = entry.skills.filter((skill) => skill.active).length
  const name = entry.name

  // A skill another kit already loads is not loaded twice. An equipped kit yields to the kits before it; a kit not yet equipped
  // would yield to every equipped kit, so the inspector tells the user before they equip it.
  const earlier = entry.core ? [] : [...(coreEntry ? [coreEntry] : []), ...(equipped ? boundEntries.filter((other) => (other.slot ?? 0) < (entry.slot ?? 0)) : boundEntries)]
  const providerOf = (skill: HeroKitSkill) => earlier.find((other) => other.skills.some((candidate) => candidate.id === skill.id))

  return (
    <article className="space-y-4 p-5" aria-label={name} data-testid={`hero-kit-library-detail-${entry.id}`}>
      <header className="flex items-start gap-4">
        <KitFrame name={name} icon={entry.icon} state={entry.core ? 'core' : equipped ? 'equipped' : 'available'} size="lg" slot={entry.slot} />
        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="break-words text-lg font-semibold leading-tight text-foreground">{name}</h3>
          <p className="flex flex-wrap items-center gap-x-2 text-xs leading-5 text-muted-foreground">
            <span>{kitBadge(entry, text)}</span>
            {entry.global ? <KitGlobalMarker label={text.loadedByEveryHero} /> : null}
            <span aria-hidden="true">·</span>
            <span data-testid="hero-kit-library-slot-status">
              {entry.core ? text.coreSlot : equipped ? text.slotLabel(String(entry.slot).padStart(2, '0')) : text.notEquipped}
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-xs leading-5 text-muted-foreground tabular-nums">{text.skillTotal(entry.total)}</span>
            {entry.skills.length > 0 ? <KitPowerBar active={active} total={entry.skills.length} label={text.skillsActive} /> : null}
          </div>
        </div>
      </header>

      {entry.global && !equipped ? (
        // A kit every Hero loads takes no slot here: it has no equip or remove action until the Hero binds it.
        <p className="text-xs leading-5 text-muted-foreground" data-testid="hero-kit-library-global-note">
          {entry.core ? text.coreGlobalNote : text.globalNote}
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-1.5">
          {equipped ? (
            <>
              <Button type="button" variant="outline" size="sm" aria-label={text.remove(name)} disabled={readOnly} data-testid="hero-kit-library-remove" onClick={() => skillKit.onRemove(entry.id)}>
                <X aria-hidden="true" />
                {text.removeShort}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground"
                aria-label={text.moveUp(name)}
                title={text.moveUp(name)}
                disabled={readOnly || entry.slot === 1}
                onClick={() => skillKit.onMove(entry.id, 'up')}
              >
                <ChevronUp aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground"
                aria-label={text.moveDown(name)}
                title={text.moveDown(name)}
                disabled={readOnly || entry.slot === boundEntries.length}
                onClick={() => skillKit.onMove(entry.id, 'down')}
              >
                <ChevronDown aria-hidden="true" />
              </Button>
            </>
          ) : (
            <Button type="button" size="sm" aria-label={text.equip(name)} disabled={readOnly || atLimit} data-testid="hero-kit-library-equip" onClick={() => skillKit.onAdd(entry.id)}>
              <Plus aria-hidden="true" />
              {text.equipShort}
            </Button>
          )}
        </div>
      )}

      {!equipped && !entry.global && atLimit ? (
        <p className="text-xs leading-5 text-muted-foreground" data-testid="hero-kit-library-limit">
          {text.limit(maxKits)}
        </p>
      ) : null}

      <section className="space-y-2 border-t border-border/60 pt-3" aria-label={text.skillsHeading}>
        <h4 className="text-sm font-medium leading-5 text-muted-foreground">{text.skillsHeading}</h4>
        {entry.skills.length === 0 ? (
          <p className="text-sm text-muted-foreground">{text.kitEmpty}</p>
        ) : (
          <ul className="space-y-1.5" data-testid="hero-kit-library-skills">
            {entry.skills.map((row) => {
              const on = row.active
              const provider = providerOf(row)
              return (
                <li key={row.slug} className="flex min-w-0 items-start gap-2.5 rounded-lg border border-border/60 bg-muted/20 px-2.5 py-2" data-testid={`hero-kit-library-skill-${row.slug}`}>
                  <SkillIcon name={row.name} icon={row.icon} className="mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-medium leading-5 text-foreground">{row.name}</p>
                    <p className="flex flex-wrap items-center gap-x-1.5 text-xs leading-5 text-muted-foreground">
                      <span className={cn('inline-block size-1.5 rounded-full', on ? 'bg-primary' : 'bg-border')} aria-hidden="true" />
                      <span>{on ? text.skillEnabled : text.skillDisabled}</span>
                      {row.baseName ? <span>· {text.source(row.baseName)}</span> : null}
                    </p>
                    {provider ? <p className="text-xs leading-5 text-foreground">{text.coveredBy(provider.name)}</p> : null}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </article>
  )
}
