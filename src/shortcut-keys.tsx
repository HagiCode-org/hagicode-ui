import { Fragment } from 'react'
import { Kbd } from './kbd.js'
import { cn } from './utils.js'

export type ModifierKeyName = 'ctrl' | 'alt' | 'shift' | 'esc'

/** One rendered key of a shortcut label: a macOS symbol, a named modifier or the key as typed. */
export type KeyToken =
  | { kind: 'mac'; symbol: '⌘' | '⌥' | '⇧' }
  | { kind: 'modifier'; name: ModifierKeyName }
  | { kind: 'key'; value: string }

const MODIFIER_LABELS: Record<ModifierKeyName, string> = { ctrl: 'Ctrl', alt: 'Alt', shift: 'Shift', esc: 'Esc' }

/** Renders one shortcut as keycaps. Tokens are separated by a space, so the text reads `⌘ K` or `Ctrl K`. */
export function ShortcutKeys({
  tokens,
  modifierLabels,
  className,
}: {
  tokens: readonly KeyToken[]
  modifierLabels?: Partial<Record<ModifierKeyName, string>>
  className?: string
}) {
  return (
    <span className={cn('inline-flex flex-wrap items-center', className)} data-testid="shortcut-keys">
      {tokens.map((token, index) => {
        const label = token.kind === 'mac' ? token.symbol : token.kind === 'modifier' ? (modifierLabels?.[token.name] ?? MODIFIER_LABELS[token.name]) : token.value
        return (
          <Fragment key={`${index}-${label}`}>
            {index > 0 ? ' ' : null}
            <Kbd>{label}</Kbd>
          </Fragment>
        )
      })}
    </span>
  )
}
