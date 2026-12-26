import { ArrowUpRight, ChevronDown, ChevronUp, LibraryBig, Plus, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type HTMLAttributes } from 'react'

import { Button } from './button.js'
import { CollapsibleChevron } from './collapsible-chevron.js'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './collapsible.js'
import { HeroKitLibrary } from './hero-kit-library.js'
import { HERO_KIT_LABELS, type HeroKitEntry, type HeroKitLabels, type HeroKitSkill, type HeroSkillKitModel, type HeroSkillKitOption } from './hero-kit-model.js'
import { KitEffects, KitFrame, KitGlobalMarker, KitPowerBar, KitSlotMeter } from './kit-parts.js'
import { LoadoutPanelHeader } from './loadout-panel-parts.js'
import { SearchInput } from './search-input.js'
import type { FormatKitTag } from './skill-kit-tag-filter.js'
import { cn } from './utils.js'

export * from './hero-kit-model.js'

export type HeroKitBayProps = {
  skillKit: HeroSkillKitModel
  /** Every kit of `skillKit`, the core kit first, each with the skills it holds. */
  entries: readonly HeroKitEntry[]
  /**
   * The skills each kit really loads (a skill an earlier kit holds counts once), core kit first. Null until the kit list
   * has loaded; a kit's own list then stands in and no total is shown.
   */
  sections: ReadonlyArray<{ kitId: string; skills: readonly HeroKitSkill[] }> | null
  readOnly: boolean
  /** How many kits can be bound. */
  maxKits?: number
  formatTag?: FormatKitTag
  labels?: Partial<HeroKitLabels>
  /** Attributes for the list of equipped kits and for the shelf, such as a tour hook. */
  listProps?: HTMLAttributes<HTMLOListElement> & Record<`data-${string}`, string>
  shelfProps?: HTMLAttributes<HTMLDivElement> & Record<`data-${string}`, string>
}

const BUTTON_CLASS = 'size-7 text-muted-foreground'
/** How long a freshly equipped kit keeps its landing mark. */
const LANDING_MS = 700
/** The ids of kits equipped since the previous render, for one short landing mark. Never on first render. */
function useLandedKits(ids: readonly string[]): ReadonlySet<string> {
  const previous = useRef<ReadonlySet<string> | null>(null)
  const [landed, setLanded] = useState<ReadonlySet<string>>(() => new Set())
  const key = ids.join('\u0000')

  useEffect(() => {
    const before = previous.current
    const current = key ? key.split('\u0000') : []
    previous.current = new Set(current)
    if (!before) {
      return undefined
    }

    const added = current.filter((id) => !before.has(id))
    if (added.length === 0) {
      setLanded(new Set())
      return undefined
    }

    setLanded(new Set(added))
    const timer = window.setTimeout(() => setLanded(new Set()), LANDING_MS)
    return () => window.clearTimeout(timer)
  }, [key])

  return landed
}

const NAME_BUTTON_CLASS =
  'min-w-0 truncate rounded-sm text-left text-sm font-medium leading-5 text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70'

/**
 * The skill kits an agent loads, laid out like an equipment screen. The slots on the left are equipment tiles: a framed picture,
 * the kit's name, the skills it brings as "+ skill" lines and how much of it is switched on. The Core Skill Kit holds a locked
 * slot first, then each bound kit takes the next numbered slot in precedence order (an earlier kit wins a skill-name clash) and can
 * move up, move down or be removed. The inventory beside the slots lists the kits not yet bound, built-in kits first, and a click
 * equips one; the library opens every kit for browsing. A bound id the server no longer publishes is shown as unavailable and
 * skipped, and is dropped on the next save.
 */
export function HeroKitBay({ skillKit, entries, sections, readOnly, maxKits = 10, formatTag, labels, listProps, shelfProps }: HeroKitBayProps) {
  const text = { ...HERO_KIT_LABELS, ...labels }
  const shelfLabelId = useId()
  const hintId = useId()

  const entryById = new Map(entries.map((entry) => [entry.id, entry]))
  const sectionById = new Map((sections ?? []).map((section) => [section.kitId, section]))
  // A section holds what the kit really loads; without it the kit's own list stands in.
  const skillsOf = (entry: HeroKitEntry | undefined) => sectionById.get(entry?.id ?? '')?.skills ?? entry?.skills ?? []

  const boundIds = skillKit.value
  const bound = boundIds.map((id) => ({ id, kit: skillKit.kits.find((kit) => kit.id === id) }))
  const unavailable = (kit: HeroSkillKitOption | undefined) => skillKit.loaded && !kit
  const allUnavailable = skillKit.loaded && boundIds.length > 0 && bound.every((entry) => !entry.kit)
  const atLimit = boundIds.length >= maxKits
  const boundSet = new Set(boundIds)
  // A kit every Hero loads is shown under its own group, and takes no slot, so the shelf does not offer it.
  const addable = skillKit.kits.filter((kit) => !boundSet.has(kit.id) && !kit.loadsForEveryHero)
  // Built-in kits come first in id order, then the custom kits by name.
  const shelf = [
    ...addable.filter((kit) => kit.builtIn).sort((a, b) => a.id.localeCompare(b.id)),
    ...addable.filter((kit) => !kit.builtIn && kit.scan).sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id)),
    ...addable.filter((kit) => !kit.builtIn && !kit.scan).sort((a, b) => a.name.localeCompare(b.name)),
  ]
  const showShelf = shelf.length > 0
  const searchRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const needle = query.trim().toLocaleLowerCase()
  const visibleShelf = needle
    ? shelf.filter((kit) => {
        if (kit.name.toLocaleLowerCase().includes(needle)) return true
        if (entryById.get(kit.id)?.skills.some((row) => row.name.toLocaleLowerCase().includes(needle))) return true
        // Unbound kits may only have member keys until equipped. Search their slugs too.
        return kit.memberKeys?.some((key) => key.slice(Math.max(key.lastIndexOf(':'), key.lastIndexOf('/')) + 1).toLocaleLowerCase().includes(needle))
      })
    : shelf
  const landed = useLandedKits(boundIds)
  const [library, setLibrary] = useState<{ open: boolean; kitId?: string; nonce: number }>({ open: false, nonce: 0 })
  const openLibrary = (kitId?: string) => setLibrary((current) => ({ open: true, kitId, nonce: current.nonce + 1 }))

  const totals = sections
    ? sections.reduce((sum, section) => ({ total: sum.total + section.skills.length, active: sum.active + section.skills.filter((skill) => skill.active).length }), {
        total: 0,
        active: 0,
      })
    : null
  const globalTitleId = useId()
  // The kits every Hero loads that this Hero is not bound to: the core kit, then the global kits. They take no slot and no remove action.
  const loadedEverywhere = entries.filter((entry) => entry.core || (entry.global && entry.slot === null))

  const footer = (list: readonly HeroKitSkill[]) => (
    <span data-testid="hero-loadout-kit-skills">
      <KitPowerBar active={list.filter((skill) => skill.active).length} total={list.length} label={text.skillsActive} />
    </span>
  )

  return (
    <div className="hero-station" data-testid="hero-loadout-skill-kit">
      <LoadoutPanelHeader
        title={text.title}
        actions={
          <>
            <span className="text-xs leading-5 text-muted-foreground tabular-nums" data-testid="hero-loadout-kit-breakdown">
              {text.breakdown(loadedEverywhere.length, boundIds.length)}
            </span>
            {totals ? (
              <span className="text-xs leading-5 text-muted-foreground tabular-nums" data-testid="hero-loadout-kit-summary">
                {text.summary(totals.active, totals.total)}
              </span>
            ) : null}
            <KitSlotMeter used={boundIds.length} max={maxKits} label={text.slots} />
            <Button type="button" variant="outline" size="sm" data-testid="hero-loadout-kit-browse" onClick={() => openLibrary()}>
              <LibraryBig aria-hidden="true" />
              {text.browse}
            </Button>
          </>
        }
      />

      <div className="hero-inventory-split hero-kit-split">
        <div className="hero-inventory-scroll min-w-0 space-y-2 p-1">
          {loadedEverywhere.length > 0 ? (
            <section aria-labelledby={globalTitleId} data-testid="hero-loadout-kit-global">
              <Collapsible defaultOpen={false}>
                <div className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/20 px-3 py-2">
                  <CollapsibleTrigger asChild>
                    <button
                      type="button"
                      className="flex min-w-0 flex-1 items-center gap-2 rounded-sm text-left transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
                      data-testid="hero-loadout-kit-global-toggle"
                    >
                      <CollapsibleChevron className="size-4 shrink-0 text-muted-foreground" />
                      <h4 id={globalTitleId} className="min-w-0 truncate text-sm font-medium leading-5 text-foreground">
                        {text.globalGroup}
                      </h4>
                      <span className="shrink-0 rounded-full bg-background/80 px-1.5 py-0.5 text-xs leading-none text-muted-foreground tabular-nums" data-testid="hero-loadout-kit-global-count">
                        {loadedEverywhere.length}
                      </span>
                    </button>
                  </CollapsibleTrigger>
                  {skillKit.onManageKits ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 shrink-0 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
                      data-testid="hero-loadout-kit-manage"
                      onClick={skillKit.onManageKits}
                    >
                      <span>{text.manageKits}</span>
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Button>
                  ) : null}
                </div>
                <CollapsibleContent className="pt-2">
                  <ul className="grid min-w-0 gap-2 @5xl/hero-loadout:grid-cols-2 [&>li:only-child]:col-span-full" data-testid="hero-loadout-kit-global-list">
                    {loadedEverywhere.map((entry) => {
                      const list = skillsOf(entry)
                      return (
                        <li
                          key={entry.id}
                          className={cn('hero-kit-card relative flex min-w-0 gap-3 rounded-xl border p-2.5', entry.core ? 'border-primary/25 bg-primary/[0.05]' : 'border-border/70 bg-muted/20')}
                          data-testid={entry.core ? 'hero-loadout-skill-kit-core' : `hero-loadout-skill-kit-global-${entry.id}`}
                          data-slot-kind={entry.core ? 'core' : 'global'}
                        >
                          <KitFrame name={entry.name} icon={entry.icon} state={entry.core ? 'core' : 'available'} />
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                              <button type="button" className={NAME_BUTTON_CLASS} title={text.details(entry.name)} onClick={() => openLibrary(entry.id)}>
                                {entry.name}
                              </button>
                              {entry.core ? <span className="shrink-0 text-xs leading-5 text-muted-foreground">{text.coreBadge}</span> : null}
                            </div>
                            <KitEffects skills={list} total={entry.total} totalLabel={text.skillTotal} />
                            {sections && entry.core ? footer(list) : null}
                            <p className="text-xs leading-5 text-muted-foreground">{entry.core ? text.coreGlobalNote : text.globalNote}</p>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                </CollapsibleContent>
              </Collapsible>
            </section>
          ) : null}

          <h4 className="text-sm font-medium leading-5 text-muted-foreground">{text.equipped}</h4>
          <ol
            aria-label={text.title}
            aria-describedby={hintId}
            className="grid min-w-0 content-start gap-2 @5xl/hero-loadout:grid-cols-2"
            data-testid="hero-loadout-skill-kit-list"
            {...listProps}
          >
            {bound.map(({ id, kit }, index) => {
              const name = kit ? kit.name : skillKit.loaded ? text.unavailableName : id
              const isUnavailable = unavailable(kit)
              const entry = entryById.get(id)
              const list = skillsOf(entry)

              return (
                <li
                  key={id}
                  className={cn(
                    'hero-kit-card relative flex min-w-0 gap-3 rounded-xl border bg-muted/20 p-2.5',
                    isUnavailable ? 'border-dashed border-border/70 text-muted-foreground' : 'border-border/60 shadow-[inset_2px_0_0_var(--primary)]',
                  )}
                  data-testid={`hero-loadout-skill-kit-item-${id}`}
                  data-unavailable={isUnavailable ? 'true' : undefined}
                  data-landed={landed.has(id) ? 'true' : undefined}
                >
                  <KitFrame name={name} icon={kit?.icon} state={isUnavailable ? 'available' : 'equipped'} slot={index + 1} dim={isUnavailable} />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-2">
                      {kit ? (
                        <button type="button" className={NAME_BUTTON_CLASS} title={text.details(name)} onClick={() => openLibrary(id)}>
                          {name}
                        </button>
                      ) : (
                        <span className="min-w-0 truncate text-sm font-medium leading-5 text-foreground">{name}</span>
                      )}
                      {kit?.builtIn ? <span className="shrink-0 text-xs leading-5 text-muted-foreground">{text.builtInBadge}</span> : kit?.scan ? <span className="shrink-0 text-xs leading-5 text-muted-foreground">{text.scanBadge}</span> : null}
                      {kit?.loadsForEveryHero ? <KitGlobalMarker label={text.loadedByEveryHero} /> : null}
                      {isUnavailable ? <span className="shrink-0 text-xs leading-5 text-foreground">{text.unavailable}</span> : null}
                    </div>
                    {isUnavailable || !entry ? null : <KitEffects skills={list} total={entry.total} totalLabel={text.skillTotal} />}
                    {isUnavailable || !entry || (!sections && list.length === 0) ? null : footer(list)}
                  </div>
                  <div className="-my-1 -mr-1 flex shrink-0 flex-col items-center justify-start">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className={BUTTON_CLASS}
                      aria-label={text.moveUp(name)}
                      title={text.moveUp(name)}
                      disabled={readOnly || index === 0}
                      onClick={() => skillKit.onMove(id, 'up')}
                    >
                      <ChevronUp aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className={BUTTON_CLASS}
                      aria-label={text.moveDown(name)}
                      title={text.moveDown(name)}
                      disabled={readOnly || index === bound.length - 1}
                      onClick={() => skillKit.onMove(id, 'down')}
                    >
                      <ChevronDown aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className={BUTTON_CLASS}
                      aria-label={text.remove(name)}
                      title={text.remove(name)}
                      disabled={readOnly}
                      onClick={() => skillKit.onRemove(id)}
                    >
                      <X aria-hidden="true" />
                    </Button>
                  </div>
                </li>
              )
            })}

            {atLimit || readOnly ? null : (
              <li className="min-w-0" data-testid="hero-loadout-skill-kit-empty-slot">
                <button
                  type="button"
                  className="flex h-full min-h-16 w-full items-center gap-3 rounded-xl border border-dashed border-border/70 p-2.5 text-left text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
                  onClick={() => showShelf ? searchRef.current?.focus() : openLibrary()}
                >
                  <span className="grid size-12 shrink-0 place-items-center rounded-lg border border-dashed border-border/70">
                    <Plus className="size-4" aria-hidden="true" />
                  </span>
                  {bound.length === 0 ? (
                    <span className="text-sm leading-5" data-testid="hero-loadout-skill-kit-empty">
                      {text.empty}
                    </span>
                  ) : (
                    <span className="text-sm leading-5">{text.equipShort}</span>
                  )}
                </button>
              </li>
            )}
            {bound.length === 0 && (atLimit || readOnly) ? (
              <li className="text-sm leading-5 text-muted-foreground" data-testid="hero-loadout-skill-kit-empty">
                {text.empty}
              </li>
            ) : null}
          </ol>
        </div>

        {showShelf ? (
          <div className="hero-inventory flex min-h-0 min-w-0 flex-col gap-2" data-testid="hero-loadout-kit-shelf" {...shelfProps}>
            <div className="flex flex-wrap items-center gap-2">
              <label id={shelfLabelId} htmlFor={shelfLabelId + '-search'} className="text-sm font-medium text-muted-foreground">
                {text.shelf} <span className="tabular-nums">{visibleShelf.length}</span>
              </label>
              <SearchInput
                ref={searchRef}
                id={shelfLabelId + '-search'}
                type="search"
                density="compact"
                iconSize="sm"
                className="min-w-0 flex-1 basis-40"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={text.searchPlaceholder}
                data-testid="hero-kit-shelf-search"
              />
            </div>
            {!visibleShelf.length ? (
              <p role="status" className="text-sm break-words text-muted-foreground">{text.noResults(query.trim())}</p>
            ) : null}
            <ul aria-labelledby={shelfLabelId} className="hero-inventory-scroll grid content-start gap-1.5 p-1" data-testid="hero-loadout-skill-kit-add">
              {visibleShelf.map((kit) => {
                const entry = entryById.get(kit.id)
                return (
                  <li key={kit.id} className="min-w-0">
                    <button
                      type="button"
                      className="group/shelf flex w-full min-w-0 items-center gap-2.5 rounded-lg border border-border/60 p-1.5 text-left transition-colors hover:border-primary/50 hover:bg-primary/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 disabled:pointer-events-none disabled:opacity-50"
                      aria-label={text.equip(kit.name)}
                      disabled={readOnly || atLimit}
                      data-testid={`hero-loadout-kit-shelf-item-${kit.id}`}
                      onClick={() => skillKit.onAdd(kit.id)}
                    >
                      <KitFrame name={kit.name} icon={kit.icon} state="available" size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm leading-5 text-foreground">{kit.name}</span>
                        {entry ? <KitEffects skills={entry.skills} total={entry.total} totalLabel={text.skillTotal} variant="inline" limit={3} /> : null}
                        <span className="sr-only">
                          {kit.builtIn ? `${text.builtInBadge} · ` : kit.scan ? `${text.scanBadge} · ` : ''}
                          {text.skillTotal(kit.memberKeys?.length ?? 0)}
                        </span>
                      </span>
                      <Plus className="size-4 shrink-0 text-muted-foreground transition-colors group-hover/shelf:text-foreground" aria-hidden="true" />
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ) : null}
      </div>

      {atLimit ? (
        <p className="text-xs leading-5 text-muted-foreground" data-testid="hero-loadout-skill-kit-limit">
          {text.limit(maxKits)}
        </p>
      ) : null}

      <p
        id={hintId}
        className={allUnavailable ? 'text-xs leading-5 text-foreground' : 'text-xs leading-5 text-muted-foreground'}
        data-testid="hero-loadout-skill-kit-hint"
        data-missing={allUnavailable ? 'true' : undefined}
      >
        {allUnavailable ? text.missing : text.description}
      </p>

      <HeroKitLibrary
        key={library.nonce}
        open={library.open}
        onOpenChange={(open) => setLibrary((current) => ({ ...current, open }))}
        skillKit={skillKit}
        entries={entries}
        readOnly={readOnly}
        maxKits={maxKits}
        formatTag={formatTag}
        labels={labels}
        initialKitId={library.kitId}
      />
    </div>
  )
}
