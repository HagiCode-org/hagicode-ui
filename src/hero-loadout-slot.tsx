import { Tabs } from 'radix-ui'
import { useLayoutEffect, useRef, type ReactNode } from 'react'

import { StatusPip } from './loadout-panel-parts.js'
import type { LoadoutStationStatus } from './loadout-status.js'

export type HeroLoadoutSlotProps = {
  /** The tab value and `data-slot-key`. `model` and `kits` have their own tone. */
  slot: string
  label: string
  summary: string
  status: LoadoutStationStatus
  statusLabel: string
  equippedId: string
  icon: ReactNode
  meter?: ReactNode
  'data-tour'?: string
  'data-testid'?: string
}

/**
 * One equipment slot of the loadout rail, a Radix `Tabs.Trigger` styled by `hero-loadout.css`. When `equippedId` changes the
 * emblem drops into the socket, flying from the picked option if one is visible. A replacement can leave the status at
 * "ready", so the item is tracked, not the status or an autosave timestamp.
 */
export function HeroLoadoutSlot({ slot, label, summary, status, statusLabel, equippedId, icon, meter, 'data-tour': dataTour, 'data-testid': testId }: HeroLoadoutSlotProps) {
  const previous = useRef(equippedId)
  const emblem = useRef<HTMLSpanElement>(null)
  const ring = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const changed = previous.current !== equippedId
    previous.current = equippedId
    if (!changed || !equippedId || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    // Only a visible option in this slot can be the origin. A dependent model can change on the same commit.
    const target = emblem.current
    if (!target?.animate) return
    const panelId = target.closest('[role="tab"]')?.getAttribute('aria-controls')
    const panel = panelId && document.getElementById(panelId)
    const source = panel && panel.querySelector('.hero-loadout-option:focus[aria-pressed="true"] > span, [role="option"][data-selected] [data-model-icon]')
    let start = 'translateY(-12px) scale(1.2)'
    let flight = false
    if (source) {
      const from = source.getBoundingClientRect()
      const to = target.getBoundingClientRect()
      const viewport = source.closest('.hero-inventory-scroll, .hero-model-list')?.getBoundingClientRect()
      const visible = !viewport || (from.bottom > viewport.top && from.top < viewport.bottom)
      if (visible && from.width && to.width && from.top > to.bottom && from.top < window.innerHeight) {
        const dx = from.left - to.left + (from.width - to.width) / 2
        const dy = from.top - to.top + (from.height - to.height) / 2
        start = `translate(${dx}px, ${dy}px) scale(1.2)`
        flight = true
      }
    }
    const drop = target.animate(
      [
        { transform: start, opacity: flight ? 1 : 0.3 },
        { transform: 'translateY(-2px) scale(.94)', opacity: 1, offset: 0.8 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: flight ? 420 : 340, easing: 'cubic-bezier(.22,.8,.36,1)' },
    )
    const ripple = ring.current?.animate(
      [{ transform: 'scale(.9)', opacity: 0.95 }, { transform: 'scale(1.55)', opacity: 0 }],
      { delay: flight ? 230 : 120, duration: 440, easing: 'cubic-bezier(.22,1,.36,1)' },
    )
    return () => {
      drop.cancel()
      ripple?.cancel()
    }
  }, [equippedId])

  return (
    <Tabs.Trigger value={slot} data-slot-key={slot} data-tour={dataTour} data-testid={testId} className="hero-equipment-slot" data-status={status} title={`${label} · ${summary}`}>
      <span className="hero-equipment-socket" aria-hidden="true">
        <span ref={ring} className="absolute inset-0 rounded-[inherit] border border-current opacity-0" />
        <span ref={emblem} className="pointer-events-none grid place-items-center">{icon}</span>
      </span>
      <span className="hero-equipment-caption flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="min-w-0 truncate text-xs font-medium">{label}</span>
          <StatusPip status={status} landed={false} label={statusLabel} />
        </span>
        <span className="truncate text-sm font-semibold">{summary}</span>
        {meter}
      </span>
    </Tabs.Trigger>
  )
}
