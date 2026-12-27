import type { ComponentProps } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './dialog.js'
import { ShortcutKeys, type KeyToken, type ModifierKeyName } from './shortcut-keys.js'

export interface ShortcutHelpItem {
  id: string
  label: string
  /** The bindings that do it, each a sequence of keycaps. */
  bindings: ReadonlyArray<readonly KeyToken[]>
}

export interface ShortcutHelpGroup {
  id: string
  title: string
  items: readonly ShortcutHelpItem[]
}

export interface ShortcutHelpDialogLabels {
  title: string
  description: string
  empty: string
  or: string
  close: string
}

const DEFAULT_LABELS: ShortcutHelpDialogLabels = {
  title: 'Keyboard shortcuts',
  description: 'Shortcuts that work on this screen.',
  empty: 'No keyboard shortcuts are available on this screen.',
  or: 'or',
  close: 'Close',
}

export interface ShortcutHelpDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The groups in order; empty ones are left out. */
  groups: readonly ShortcutHelpGroup[]
  modifierLabels?: Partial<Record<ModifierKeyName, string>>
  labels?: Partial<ShortcutHelpDialogLabels>
  /** Attributes of the dialog, such as the one the app's shortcut handling looks for. */
  contentProps?: ComponentProps<typeof DialogContent> & { [key: `data-${string}`]: string | undefined }
  testId?: string
}

/** A dialog listing keyboard shortcuts by group. Which shortcuts work on a screen is the app's to say. */
export function ShortcutHelpDialog({ open, onOpenChange, groups, modifierLabels, labels, contentProps, testId = 'shortcut-help-panel' }: ShortcutHelpDialogProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const shown = groups.filter((group) => group.items.length > 0)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl" data-testid={testId} closeLabel={text.close} {...contentProps}>
        <DialogHeader>
          <DialogTitle>{text.title}</DialogTitle>
          <DialogDescription>{text.description}</DialogDescription>
        </DialogHeader>
        {shown.length === 0 ? (
          <p className="text-sm text-muted-foreground">{text.empty}</p>
        ) : (
          <div className="grid max-h-[70vh] gap-4 overflow-y-auto pr-1 grid-cols-2">
            {shown.map((group) => (
              <section key={group.id} aria-labelledby={`shortcut-group-${group.id}`} className="space-y-2">
                <h3 id={`shortcut-group-${group.id}`} className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {group.title}
                </h3>
                <ul className="space-y-1.5">
                  {group.items.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 text-sm">
                      <span className="min-w-0 text-foreground">{item.label}</span>
                      <span className="flex shrink-0 flex-wrap items-center justify-end gap-1 text-muted-foreground">
                        {item.bindings.map((tokens, index) => (
                          <span key={index} className="inline-flex items-center gap-1">
                            {index > 0 ? <span className="text-xs">{text.or}</span> : null}
                            <ShortcutKeys tokens={tokens} modifierLabels={modifierLabels} />
                          </span>
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
