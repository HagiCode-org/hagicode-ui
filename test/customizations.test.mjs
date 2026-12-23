// Product behaviour that must survive a resync with upstream shadcn (style `radix-nova`).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const CUSTOMIZATIONS = [
  ['button', 'mobile-lg size', "'mobile-lg': 'h-11 min-h-[44px]"],
  ['button', 'tonal destructive', 'bg-destructive/10'],
  ['button', 'data-variant attribute', 'data-variant={variant}'],
  ['button', 'data-size attribute', 'data-size={size}'],
  ['badge', 'validation variants', 'var(--validation-error-bg)'],
  ['badge', 'neutral variant', "neutral: 'border-border/70"],
  ['dialog', 'optional id prop', 'id?: string'],
  ['dialog', 'shell-floating-surface hook', 'shell-floating-surface'],
  ['dialog', 'shell-drawer-overlay hook', 'shell-drawer-overlay'],
  ['dialog', 'close label prop', '{closeLabel}'],
  ['dialog', 'width and height recipe', 'w-[calc(100vw-2rem)] max-w-lg max-h-[90vh]'],
  ['tabs', 'optional id props', 'id?: string'],
  ['sheet', 'shell-floating-surface hook', 'shell-floating-surface'],
  ['sheet', 'shell-drawer-overlay hook', 'shell-drawer-overlay'],
  ['sheet', 'close label prop', 'closeLabel'],
  ['sheet', 'dismiss guard', 'preventDismissForFloatingLayer'],
  ['dropdown-menu', 'floating-layer attribute', 'data-hagicode-floating-layer="dropdown"'],
  ['dropdown-menu', 'dismiss guard', 'preventDismissForFloatingLayer'],
  ['tooltip', 'shell tooltip content hook', 'shell-tooltip-content'],
  ['tooltip', 'shell tooltip arrow hook', 'shell-tooltip-arrow'],
  ['tooltip', 'self-contained provider', 'skipDelayDuration={skipDelayDuration}'],
  ['alert-dialog', 'shell-drawer-overlay hook', 'shell-drawer-overlay'],
  ['alert-dialog', 'floating-layer attribute', 'data-hagicode-floating-layer="alert-dialog"'],
  ['alert-dialog', 'mobile-lg default size', "size = 'mobile-lg'"],
  ['select', 'floating-layer attribute', 'data-hagicode-floating-layer="select"'],
  ['popover', 'floating-layer attribute', 'data-hagicode-floating-layer="popover"'],
  ['popover', 'shell-floating-surface hook', 'shell-floating-surface'],
  ['checkbox', 'indeterminate icon', 'isIndeterminate'],
  ['collapsible', 'root open state for app icons', 'CollapsibleOpenContext'],
  ['drawer', 'shell-floating-surface hook', 'shell-floating-surface'],
  ['drawer', 'shell-drawer-overlay hook', 'shell-drawer-overlay'],
  ['drawer', 'fallback labels', '{fallbackTitle}'],
  ['drawer', 'floating-layer close guard', 'FLOATING_LAYER_SELECTOR'],
  ['spinner', 'loading label prop', 'aria-label={label}'],
  ['empty', 'panel variant', 'panel:'],
]

for (const [component, customization, marker] of CUSTOMIZATIONS) {
  test(`${component}: ${customization}`, () => {
    const source = readFileSync(new URL(`../src/${component}.tsx`, import.meta.url), 'utf8')
    assert.ok(source.includes(marker), `${component}.tsx lost "${customization}" (expected ${marker})`)
  })
}
