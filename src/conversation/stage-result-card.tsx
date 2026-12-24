import React from 'react'
import { useUiText } from '../ui-text.js'
import { CircleCheck, CirclePlay, CircleX, TriangleAlert, type LucideIcon } from 'lucide-react'
import type { StageResultTone } from './stage-result-sections.js'

// Styles: `@hagicode/ui/stage-result.css` (the package root). The app imports it with its other stylesheets; without it
// the card keeps its Tailwind classes but none of the shapes of `stage-result.css`.
// Accent colors come from semantic tokens so light and dark themes adapt without overrides.
const SHARED_CLASSES = 'my-3 break-words rounded-lg border bg-muted/30 py-2 pl-4 pr-3 [&_ul]:pl-5 [&_ol]:pl-5'

// Accent bars are the tone tokens mixed with the theme foreground, so each one keeps at least 3:1 against the card in
// light and dark themes. The mixes are set as custom properties on each card, because Tailwind does not generate
// arbitrary `color-mix()` values. The `progress` icon is static: a start card stays in the transcript after its run
// ends, so it must not spin.
const ACCENT_VARIABLES = {
  '--stage-accent-success': 'color-mix(in oklab, var(--game-success) 65%, var(--foreground))',
  '--stage-accent-warning': 'color-mix(in oklab, var(--game-warning) 65%, var(--foreground))',
  '--stage-accent-primary': 'color-mix(in oklab, var(--primary) 65%, var(--foreground))',
} as React.CSSProperties

const TONE_STYLES: Record<StageResultTone, { border: string; icon: string; fill: string; Icon: LucideIcon }> = {
  success: { border: 'border-game-success/60', icon: 'text-game-success', fill: '[&_dd[data-fact-progress]]:after:bg-[var(--stage-accent-success)]', Icon: CircleCheck },
  warning: { border: 'border-game-warning/60', icon: 'text-game-warning', fill: '[&_dd[data-fact-progress]]:after:bg-[var(--stage-accent-warning)]', Icon: TriangleAlert },
  error: { border: 'border-destructive/60', icon: 'text-destructive', fill: '[&_dd[data-fact-progress]]:after:bg-destructive', Icon: CircleX },
  progress: { border: 'border-primary/60', icon: 'text-primary-text', fill: '[&_dd[data-fact-progress]]:after:bg-[var(--stage-accent-primary)]', Icon: CirclePlay },
}

// Leading key facts (`dl` from remarkStageResultFacts) read as a label column and a value column. A
// `Progress` fact with a `N/M` ratio also draws a 4px track (`before`) and a fill (`after`) sized by
// `--stage-progress`. Both are static and use semantic tokens only.
const FACT_LIST_CLASSES = [
  '[&_dl]:my-2',
  '[&_dl]:grid',
  '[&_dl]:grid-cols-[fit-content(40%)_minmax(0,1fr)]',
  '[&_dl]:gap-x-3',
  '[&_dl]:gap-y-2',
  '[&_dl>div]:contents',
  '[&_dt]:text-sm',
  '[&_dt]:font-medium',
  '[&_dt]:text-foreground/80',
  '[&_dt]:break-words',
  '[&_dd]:m-0',
  '[&_dd]:min-w-0',
  '[&_dd]:text-sm',
  '[&_dd]:break-words',
  '[&_dd]:text-foreground',
  '[&_dd[data-fact-progress]]:relative',
  '[&_dd[data-fact-progress]]:pb-2',
  '[&_dd[data-fact-progress]]:before:absolute',
  '[&_dd[data-fact-progress]]:before:inset-x-0',
  '[&_dd[data-fact-progress]]:before:bottom-0',
  '[&_dd[data-fact-progress]]:before:h-1',
  '[&_dd[data-fact-progress]]:before:rounded-full',
  '[&_dd[data-fact-progress]]:before:bg-muted',
  "[&_dd[data-fact-progress]]:before:content-['']",
  '[&_dd[data-fact-progress]]:after:absolute',
  '[&_dd[data-fact-progress]]:after:bottom-0',
  '[&_dd[data-fact-progress]]:after:left-0',
  '[&_dd[data-fact-progress]]:after:h-1',
  '[&_dd[data-fact-progress]]:after:w-[var(--stage-progress)]',
  '[&_dd[data-fact-progress]]:after:rounded-full',
  "[&_dd[data-fact-progress]]:after:content-['']",
].join(' ')

// Fixed sub-sections of a card (`data-stage-part`, from remarkStageResultParts) get a short accent tick
// before their heading. The tick is a bar, not text, and the heading still names the role.
const PART_TICK_CLASSES = [
  '[&_h3[data-stage-part]]:relative',
  '[&_h3[data-stage-part]]:pl-3',
  '[&_h3[data-stage-part]]:before:absolute',
  '[&_h3[data-stage-part]]:before:left-0',
  '[&_h3[data-stage-part]]:before:top-[0.3em]',
  '[&_h3[data-stage-part]]:before:h-[1em]',
  '[&_h3[data-stage-part]]:before:w-1',
  '[&_h3[data-stage-part]]:before:rounded-full',
  "[&_h3[data-stage-part]]:before:content-['']",
  '[&_h3[data-stage-part=completed]]:before:bg-[var(--stage-accent-success)]',
  '[&_h3[data-stage-part=not-done]]:before:bg-muted-foreground',
  '[&_h3[data-stage-part=issue]]:before:bg-[var(--stage-accent-warning)]',
  '[&_h3[data-stage-part=decision]]:before:bg-[var(--stage-accent-primary)]',
].join(' ')

// The card keeps the markdown `h2` as its visible heading, restyled into a compact label.
const HEADING_LABEL_CLASSES = ['[&>h2]:mt-0', '[&>h2]:mb-1.5', '[&>h2]:border-b-0', '[&>h2]:pb-0', '[&>h2]:text-base', '[&>h2]:font-semibold', '[&>h2]:text-foreground'].join(' ')

// Super Commit results list one numbered entry per commit: the subject sits on the item line and the
// nested description and trailer bullets read as secondary text. Applied only to those result keys.
// The muted color is `!` because the unlayered `.prose` rule in globals.css sets list colors and
// would otherwise beat the layered utility.
export const COMMIT_LIST_CLASSES = ['[&_ol>li]:font-semibold', '[&_ol>li]:break-words', '[&_ol>li+li]:mt-2', '[&_ol>li>ul]:font-normal', '[&_ol>li>ul]:text-foreground/70!'].join(' ')

const COMMIT_LIST_RESULT_KEYS: ReadonlySet<string> = new Set(['commits-created', 'commits-incomplete'])

export interface StageResultCardProps {
  resultKey: string
  tone: StageResultTone
  children?: React.ReactNode
}

export const StageResultCard: React.FC<StageResultCardProps> = ({ resultKey, tone, children }) => {
  const t = useUiText()
  const style = TONE_STYLES[tone]
  const { Icon } = style
  const commitList = COMMIT_LIST_RESULT_KEYS.has(resultKey) ? ` ${COMMIT_LIST_CLASSES}` : ''

  return (
    <section
      data-stage-result={resultKey}
      data-stage-tone={tone}
      className={`${SHARED_CLASSES} ${style.border} ${HEADING_LABEL_CLASSES} ${FACT_LIST_CLASSES} ${PART_TICK_CLASSES} ${style.fill}${commitList}`}
      style={ACCENT_VARIABLES}
    >
      <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase text-foreground/80">
        <Icon aria-hidden="true" data-testid="stage-result-icon" className={`h-4 w-4 shrink-0 ${style.icon}`} />
        <span data-testid="stage-result-tone-label">{t(`chat.stageResult.tone.${tone}`)}</span>
      </div>
      {children}
    </section>
  )
}

StageResultCard.displayName = 'StageResultCard'
