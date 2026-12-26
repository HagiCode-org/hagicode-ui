import type { CSSProperties } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { SkillIcon } from '../skill-icon.js'
import { useUiText } from '../ui-text.js'

export interface DynamicKitEntry {
  id: string
  displayName: string
  /** Why the kit was chosen. */
  reason: 'repository' | 'prompt' | 'both' | 'declared'
  icon?: string | null
  /** The kit's skills, once the app knows them; with any, the entry folds out their names. */
  members?: readonly { id: string; name: string }[]
}

/**
 * The Skill Kits a session loaded. Without a readable selection (`kits` is null) it shows `text` as sent.
 *
 * Styles: `@hagicode/ui/dynamic-kit-notice.css`. Text: `UiTextProvider`.
 */
export function DynamicKitNotice({ kits, text }: { kits: readonly DynamicKitEntry[] | null; text?: string }) {
  const t = useUiText()

  if (!kits) {
    return (
      <div
        role="status"
        data-testid="dynamic-kit-selection-notice"
        className="my-1.5 rounded-lg border border-border/60 bg-muted/40 px-3 py-2 text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap"
      >
        {text}
      </div>
    )
  }

  return (
    <div data-testid="dynamic-kit-selection-notice" className="my-1.5 rounded-xl bg-primary/[0.06] px-3 py-2.5 text-xs text-muted-foreground">
      <div role="status" className="flex items-center gap-2 font-medium text-foreground">
        <span className="kit-notice-check grid size-4 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
          <Check aria-hidden="true" className="size-3" strokeWidth={3} />
        </span>
        <span>{t('chat.dynamicKit.title')}</span>
        <span className="sr-only">{kits.map((kit) => kit.displayName).join(', ')}</span>
        <span aria-hidden="true" className="kit-notice-trace relative h-px flex-1 overflow-hidden bg-primary/25" />
      </div>
      <ul className="mt-2 grid gap-x-4 gap-y-2 [grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr))]">
        {kits.map(({ id, displayName, reason, icon, members }, index) => {
          const label = (
            <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
              <span className="flex flex-wrap items-baseline gap-x-2">
                <bdi className="text-sm font-semibold text-foreground">{displayName}</bdi>
                {members?.length ? <span>{t('header.skillKitGallery.skillCount', { count: members.length })}</span> : null}
              </span>
              <span className="block">{t(`chat.dynamicKit.${reason}`)}</span>
            </span>
          )
          return (
            <li key={id} className="relative flex min-w-0 items-start gap-2.5" style={{ '--kit-delay': `${Math.min(index, 3) * 110}ms` } as CSSProperties}>
              {/* Keep the animated slot mounted while the catalog fills in the picture and disclosure. */}
              <span className="kit-notice-icon relative size-11 shrink-0">
                <SkillIcon name={displayName} icon={icon} size="lg" slot="skill-kit-icon" className="whitespace-nowrap tracking-normal size-11 rounded-lg" />
              </span>
              {members?.length ? (
                <details className="group min-w-0 flex-1">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring before:absolute before:start-0 before:top-0 before:size-11 [&::-webkit-details-marker]:hidden">
                    {label}
                    <ChevronDown aria-hidden="true" className="size-4 shrink-0 group-open:rotate-180" />
                  </summary>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {members.map((member) => (
                      <li key={member.id} className="rounded-md bg-background px-1.5 py-0.5 [overflow-wrap:anywhere]">
                        {member.name}
                      </li>
                    ))}
                  </ul>
                </details>
              ) : (
                <div className="flex min-h-11 min-w-0 flex-1 items-center">{label}</div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
