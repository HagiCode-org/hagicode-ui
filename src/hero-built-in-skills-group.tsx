import { Check, Minus, X, type LucideIcon } from 'lucide-react'

import { SkillIcon, SkillKitIcon } from './skill-icon.js'
import { ToggleGroup, ToggleGroupItem } from './toggle-group.js'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.js'
import { cn } from './utils.js'

/** A skill's own switch: on, off, or nothing chosen (`followGlobal`). */
export type HeroBuiltInSkillState = 'enabled' | 'disabled'

export type HeroBuiltInSkillRow = {
  slug: string
  name: string
  globalEnabled: boolean
  /** Where the skill comes from. Built-in rows are the default; a skill-base row names its base in sourceLabel. */
  source?: 'built-in' | 'skill-base'
  sourceLabel?: string
  /** The key a Skill Kit stores this skill under: `builtIn:<slug>` or `installed:<baseId>/<slug>`. */
  memberKey?: string
  /** The skill picture as an image source, when the skill has one. */
  icon?: string
}

/** The skills one bound Skill Kit contributes to a Hero's loadout, under the kit's name. */
export type HeroBuiltInSkillSection = {
  kitId: string
  name: string
  /** The kit icon as an image source, when the kit has one. */
  icon?: string
  rows: HeroBuiltInSkillRow[]
}

export type HeroBuiltInSkillChoice = HeroBuiltInSkillState | 'followGlobal'

/** One toggle: the skill slug and the choice the user made for it. */
export type HeroBuiltInSkillChange = { slug: string; choice: HeroBuiltInSkillChoice }

export type HeroBuiltInSkillsModel = {
  heroName: string
  /** Every row shown. For a Hero bound to kits, the rows of the sections in order. */
  rows: HeroBuiltInSkillRow[]
  /** Set when the Hero is bound to kits: the rows grouped under each kit, in the Hero's kit order. */
  sections?: HeroBuiltInSkillSection[]
  loading: boolean
  value: Record<string, HeroBuiltInSkillState>
  onChange: (slug: string, choice: HeroBuiltInSkillChoice) => void
}

export type HeroBuiltInSkillsLabels = {
  title: string
  timing: string
  loading: string
  empty: string
  kitEmpty: string
  source: (base: string) => string
  global: (state: string) => string
  effective: (state: string) => string
  stateEnabled: string
  stateDisabled: string
  enabled: string
  followGlobal: string
  disabled: string
  ariaLabel: (skill: string, hero: string) => string
}

const LABELS: HeroBuiltInSkillsLabels = {
  title: 'Skills',
  timing: "A change applies to this agent's runs that start afterwards.",
  loading: 'Loading built-in skills...',
  empty: 'No built-in skills in this release.',
  kitEmpty: 'This kit has no skills available right now.',
  source: (base) => `From ${base}`,
  global: (state) => `Global: ${state}`,
  effective: (state) => `Effective for this agent: ${state}`,
  stateEnabled: 'enabled',
  stateDisabled: 'disabled',
  enabled: 'Enabled',
  followGlobal: 'Follow global',
  disabled: 'Disabled',
  ariaLabel: (skill, hero) => `${skill} for ${hero}`,
}

export type HeroBuiltInSkillsGroupProps = HeroBuiltInSkillsModel & {
  readOnly: boolean
  labels?: Partial<HeroBuiltInSkillsLabels>
}

// Each segment is one drawn mark: a check for enabled, a dash for follow global, a cross for disabled. The marks share
// the control's full width on a phone (44px tall) and in the half-width tiles of the two-column grid; the one-column
// middle tier puts the control beside the name and lets each segment shrink to a 40px square. The selected mark is
// heavier and tinted: green for enabled, neutral for the other two, so "off" never reads as an alarm. It eases up from
// a smaller size on the same transition that fades its fill, so it never plays on first render. The selected state is
// read from aria-checked, because the tooltip trigger owns data-state. The green is mixed back toward the foreground to
// hold 3:1 as a non-text mark.
const OPTION_CLASS =
  'min-w-0 flex-1 px-0 @2xl/hero-loadout:w-10 @2xl/hero-loadout:flex-none @4xl/hero-loadout:w-auto @4xl/hero-loadout:flex-1 text-muted-foreground [&_svg]:size-4 [&_svg]:scale-[0.82] [&_svg]:transition-transform [&_svg]:duration-200 [&_svg]:ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:[&_svg]:transition-none aria-checked:[&_svg]:scale-100'

const OPTIONS: Array<{
  choice: HeroBuiltInSkillChoice
  Icon: LucideIcon
  testIdSuffix: string
  onClass: string
}> = [
  {
    choice: 'enabled',
    Icon: Check,
    testIdSuffix: 'enabled',
    onClass: 'aria-checked:bg-primary/15 hover:aria-checked:bg-primary/20 aria-checked:text-[color-mix(in_oklab,var(--primary)_60%,var(--foreground))]',
  },
  {
    choice: 'followGlobal',
    Icon: Minus,
    testIdSuffix: 'follow-global',
    onClass: 'aria-checked:bg-muted aria-checked:text-foreground',
  },
  {
    choice: 'disabled',
    Icon: X,
    testIdSuffix: 'disabled',
    onClass: 'aria-checked:bg-foreground/10 hover:aria-checked:bg-foreground/15 aria-checked:text-foreground',
  },
]

const choiceFor = (states: Record<string, HeroBuiltInSkillState>, slug: string): HeroBuiltInSkillChoice => states[slug] ?? 'followGlobal'

/**
 * One tile per skill with a three-way switch. The deck gives the group its own full-width row under AgentCLI and model, so the list
 * never stretches one column of the pair: two columns of tiles on a wide container, one column of name-beside-control
 * rows on a middle one, and on a phone the name over a full-width control with 44px segments.
 */
export function HeroBuiltInSkillsGroup({ heroName, rows, sections, loading, value, readOnly, onChange, labels }: HeroBuiltInSkillsGroupProps) {
  const text = { ...LABELS, ...labels }
  const stateLabel = (enabled: boolean) => (enabled ? text.stateEnabled : text.stateDisabled)
  // A bound Hero shows one group per kit, in its order; an unbound Hero shows one flat group. Before the rows load, the message wins.
  const showMessage = rows.length === 0 && (!sections || loading)
  const groups: Array<{ key: string; name?: string; icon?: string; rows: HeroBuiltInSkillRow[] }> = sections
    ? sections.map((section) => ({ key: section.kitId, name: section.name, icon: section.icon, rows: section.rows }))
    : [{ key: 'all', rows }]

  return (
    <section className="space-y-3" data-testid="hero-loadout-built-in-skills">
      <div className="space-y-1">
        <h3 className="text-base font-semibold leading-tight text-foreground">{text.title}</h3>
        <p className="text-xs leading-5 text-muted-foreground">{text.timing}</p>
      </div>

      {showMessage ? (
        <p className="text-sm text-muted-foreground">{loading ? text.loading : text.empty}</p>
      ) : (
        groups.map((group) => (
          <div key={group.key} className="space-y-2" data-testid={group.name ? `hero-loadout-kit-section-${group.key}` : undefined}>
            {group.name ? (
              <h4 className="flex items-center gap-2 text-sm font-semibold leading-5 text-foreground">
                <SkillKitIcon name={group.name} icon={group.icon} />
                {group.name}
              </h4>
            ) : null}
            {group.rows.length === 0 ? (
              <p className="text-xs leading-5 text-muted-foreground">{text.kitEmpty}</p>
            ) : (
              <ul className="grid gap-2 @4xl/hero-loadout:grid-cols-2">
                {group.rows.map((row) => {
                  const choice = choiceFor(value, row.slug)
                  const effectiveEnabled = choice === 'followGlobal' ? row.globalEnabled : choice === 'enabled'

                  return (
                    <li
                      key={row.slug}
                      className="flex min-w-0 flex-col gap-2 rounded-xl border border-border/60 bg-muted/20 px-3 py-2.5 @2xl/hero-loadout:flex-row @2xl/hero-loadout:items-center @2xl/hero-loadout:justify-between @2xl/hero-loadout:gap-4 @4xl/hero-loadout:flex-col @4xl/hero-loadout:items-stretch @4xl/hero-loadout:justify-start @4xl/hero-loadout:gap-2"
                      data-testid={`hero-loadout-built-in-skill-${row.slug}`}
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-2.5">
                        <SkillIcon name={row.name} icon={row.icon} className="mt-0.5" />
                        <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="break-words text-sm font-medium leading-5 text-foreground">{row.name}</p>
                        {row.source === 'skill-base' && row.sourceLabel ? (
                          <p className="break-words text-xs leading-5 text-muted-foreground">{text.source(row.sourceLabel)}</p>
                        ) : null}
                        <p className="text-xs leading-5 text-muted-foreground">
                          {text.global(stateLabel(row.globalEnabled))}
                          {' · '}
                          {text.effective(stateLabel(effectiveEnabled))}
                        </p>
                        </div>
                      </div>
                      <ToggleGroup
                        type="single"
                        variant="outline"
                        value={choice}
                        disabled={readOnly}
                        aria-label={text.ariaLabel(row.name, heroName)}
                        className="w-full @2xl/hero-loadout:w-auto @4xl/hero-loadout:w-full"
                        onValueChange={(next) => {
                          if (next) {
                            onChange(row.slug, next as HeroBuiltInSkillChoice)
                          }
                        }}
                      >
                        {OPTIONS.map(({ choice: optionChoice, Icon, testIdSuffix, onClass }) => {
                          const label = text[optionChoice]

                          return (
                            <Tooltip key={optionChoice}>
                              <TooltipTrigger asChild>
                                <ToggleGroupItem value={optionChoice} aria-label={label} className={cn(OPTION_CLASS, onClass)} data-testid={`hero-loadout-built-in-skill-${row.slug}-${testIdSuffix}`}>
                                  <Icon aria-hidden="true" strokeWidth={choice === optionChoice ? 2.75 : 2} />
                                </ToggleGroupItem>
                              </TooltipTrigger>
                              <TooltipContent>{label}</TooltipContent>
                            </Tooltip>
                          )
                        })}
                      </ToggleGroup>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        ))
      )}
    </section>
  )
}
