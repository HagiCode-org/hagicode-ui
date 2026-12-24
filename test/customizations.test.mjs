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
  ['dialog', 'overlay class prop', '<DialogOverlay className={overlayClassName} />'],
  ['progress', 'value reaches the progressbar root', 'value={value}'],
  ['dialog', 'width and height recipe', 'w-[calc(100vw-2rem)] max-w-lg max-h-[90vh]'],
  ['tabs', 'optional id props', 'id?: string'],
  ['sheet', 'shell-floating-surface hook', 'shell-floating-surface'],
  ['sheet', 'shell-drawer-overlay hook', 'shell-drawer-overlay'],
  ['sheet', 'close label prop', 'closeLabel'],
  ['sheet', 'overlay class prop', '<SheetOverlay className={overlayClassName} />'],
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
  ['combobox', 'floating-layer attribute', 'data-hagicode-floating-layer="combobox"'],
  ['combobox', 'container prop', "container?: ComboboxPrimitive.Portal.Props['container']"],
  ['context-menu', 'floating-layer attribute', 'data-hagicode-floating-layer="context-menu"'],
  ['confirm-dialog', 'floating-layer attribute', 'data-hagicode-floating-layer="confirm-dialog"'],
  ['trace', 'lucide chevron', "import { ChevronRight } from 'lucide-react'"],
  ['trace', 'inherited line size', 'text-muted-foreground transition-colors in-[a,button]'],
  ['trace', 'single-line title', "className={cn('min-w-0 truncate', className)}"],
  ['drawer', 'shell-floating-surface hook', 'shell-floating-surface'],
  ['drawer', 'shell-drawer-overlay hook', 'shell-drawer-overlay'],
  ['drawer', 'fallback labels', '{fallbackTitle}'],
  ['drawer', 'floating-layer close guard', 'FLOATING_LAYER_SELECTOR'],
  ['spinner', 'loading label prop', 'aria-label={label}'],
  ['empty', 'panel variant', 'panel:'],
  ['accordion', 'morphing disclosure chevron', 'CHEVRON_GLYPHS'],
  ['accordion', 'item open state from the root', 'AccordionOpenValuesContext'],
  ['collapsible-chevron', 'morphing chevron helper', 'function CollapsibleChevron'],
  ['toaster', 'configurable toast position', 'SONNER_ANCHOR[toastPosition]'],
  ['toaster', 'toast hydration class', 'toast-hydration'],
  ['toaster', 'toast motion contract', 'toast-motion'],
  ['toaster', 'toast offsets', 'var(--toast-clear-bottom)'],
  ['toaster', 'toast action and text colours', "actionButton: 'bg-primary text-primary-foreground"],
  ['toaster', 'morphing toast status icons', 'ToastStatusIcon'],
  ['toaster', 'toast lifetime drain', 'useToastLifetimeSync'],
]

for (const [component, customization, marker] of CUSTOMIZATIONS) {
  test(`${component}: ${customization}`, () => {
    const source = readFileSync(new URL(`../src/${component}.tsx`, import.meta.url), 'utf8')
    assert.ok(source.includes(marker), `${component}.tsx lost "${customization}" (expected ${marker})`)
  })
}

test('accordion: the measured inner box has no fixed height', () => {
  const source = readFileSync(new URL('../src/accordion.tsx', import.meta.url), 'utf8')
  assert.ok(!source.includes('h-(--radix-accordion-content-height)'))
})

test('button-press-bloom: the stylesheet animates the name the script listens for', () => {
  const script = readFileSync(new URL('../src/button-press-bloom.ts', import.meta.url), 'utf8')
  const styles = readFileSync(new URL('../press-bloom.css', import.meta.url), 'utf8')
  const name = script.match(/PRESS_BLOOM_ANIMATION = '([^']+)'/)[1]
  assert.ok(styles.includes(`@keyframes ${name}`) && styles.includes(`animation: ${name} `))
})
