import React, { ReactNode, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs.js'
import { Badge } from './badge.js'
import { TruncatedTabLabel } from './truncated-tab-label.js'
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from './dropdown-menu.js'
import { cn } from './utils.js'
import { ChevronDown } from 'lucide-react'

export interface TabItem {
  value: string
  label: string | ReactNode
  /** Full accessible name for a visually truncated string label. */
  ariaLabel?: string
  icon?: ReactNode
  content: ReactNode
  badge?: number
  /** Keep this tab content mounted even when inactive */
  forceMount?: boolean
  /** Maximum width for tab label before truncation (default: 150px) */
  maxWidth?: number
  /** Optional border color for individual tab (left border) */
  borderColor?: string
}

interface TabPanelProps {
  defaultValue?: string
  value?: string
  tabs: TabItem[]
  overflowTabs?: TabItem[]
  overflowLabel?: string
  overflowMenuLabel?: string
  overflowTriggerAriaLabel?: string
  overflowActiveAriaLabel?: string
  className?: string
  onTabChange?: (value: string) => void
  borderColor?: string
  /** Version prop to force re-render of tab contents when session data changes */
  version?: string | number
  /** Force mount all tab contents (default: false for on-demand mounting) */
  forceMount?: boolean
  /** Adjust header and trigger density for space-constrained panels */
  density?: 'default' | 'compact'
  /** Rendered at the right end of the tab strip and kept outside its horizontal scroll */
  endSlot?: ReactNode
}

export const TabPanelFixed: React.FC<TabPanelProps> = ({
  defaultValue,
  value: controlledValue,
  tabs,
  overflowTabs,
  overflowLabel = 'More',
  overflowMenuLabel,
  overflowTriggerAriaLabel,
  overflowActiveAriaLabel,
  className = '',
  onTabChange,
  borderColor,
  version,
  forceMount = false,
  density = 'default',
  endSlot,
}) => {
  // Internal state for uncontrolled mode
  const [internalValue, setInternalValue] = useState(defaultValue || tabs[0]?.value)

  // Use controlled value if provided, otherwise use internal state
  const tabValue = controlledValue !== undefined ? controlledValue : internalValue
  const hasOverflowTabs = (overflowTabs?.length ?? 0) > 0
  const allTabs = hasOverflowTabs ? [...tabs, ...(overflowTabs ?? [])] : tabs
  const activeOverflowTab = overflowTabs?.find((tab) => tab.value === tabValue)
  const isOverflowActive = activeOverflowTab !== undefined
  const overflowTriggerAria = isOverflowActive ? (overflowActiveAriaLabel ?? overflowTriggerAriaLabel ?? overflowLabel) : (overflowTriggerAriaLabel ?? overflowLabel)
  const isCompact = density === 'compact'

  const handleValueChange = (newValue: string) => {
    // Update internal state for uncontrolled mode
    if (controlledValue === undefined) {
      setInternalValue(newValue)
    }
    // Call parent callback if provided
    onTabChange?.(newValue)
  }

  const tabTriggerClassName = cn(
    'relative flex items-center',
    'transition-all duration-200 ease-in-out',
    'hover:bg-muted/50 hover:scale-[1.02]',
    'hover:shadow-md hover:shadow-foreground/10',
    'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring',
    'focus-visible:ring-[3px] focus-visible:outline-1',
    'text-muted-foreground',
    'min-w-[120px]',
    '',
    'max-w-[150px]',
    isCompact ? 'gap-1.5 text-[0.8125rem]' : 'gap-2',
  )

  const overflowTriggerClassName = cn(
    'inline-flex items-center justify-center rounded-md border border-transparent font-medium',
    'text-foreground/60 hover:text-foreground dark:text-muted-foreground dark:hover:text-foreground',
    'transition-all duration-200 ease-in-out',
    'hover:bg-muted/50 hover:scale-[1.02]',
    'hover:shadow-md hover:shadow-foreground/10',
    'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring',
    'focus-visible:ring-[3px] focus-visible:outline-1',
    'data-[active=true]:bg-background data-[active=true]:text-foreground data-[active=true]:shadow-sm',
    'dark:data-[active=true]:border-input dark:data-[active=true]:bg-input/30 dark:data-[active=true]:text-foreground',
    isCompact ? 'h-8 gap-1 px-2.5 text-[0.8125rem]' : 'h-9 gap-1.5 px-3 text-sm',
    '',
  )

  // Keep the active tab visible when the strip scrolls horizontally on a narrow drawer. Only the strip scrolls, not the page.
  const tabStripRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const activeTrigger = tabStripRef.current?.querySelector<HTMLElement>('[data-active="true"]')
    activeTrigger?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [tabValue])

  // Mark the strip with the edges that still hide tabs, so an app can draw fades from these attributes.
  // "More" stays pinned at the end, so the end edge is not treated as hidden while it is shown.
  useEffect(() => {
    const strip = tabStripRef.current
    if (!strip) return

    const updateFades = () => {
      const maxScrollLeft = strip.scrollWidth - strip.clientWidth
      strip.dataset.fadeStart = String(strip.scrollLeft > 1)
      strip.dataset.fadeEnd = String(!hasOverflowTabs && strip.scrollLeft < maxScrollLeft - 1)
    }

    updateFades()
    strip.addEventListener('scroll', updateFades, { passive: true })
    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateFades)
    resizeObserver?.observe(strip)
    Array.from(strip.children).forEach((child) => resizeObserver?.observe(child))

    return () => {
      strip.removeEventListener('scroll', updateFades)
      resizeObserver?.disconnect()
    }
  }, [tabs, overflowTabs, hasOverflowTabs])

  const renderTabLabel = (tab: TabItem, fallbackMaxWidth = 150) => {
    if (typeof tab.label === 'string') {
      return <TruncatedTabLabel label={tab.label} maxWidth={tab.maxWidth || fallbackMaxWidth} badge={tab.badge} />
    }

    return (
      <>
        {tab.label}
        {tab.badge !== undefined && tab.badge > 0 && <Badge className="ml-1 h-5 min-w-5 px-1 text-xs flex items-center justify-center">{tab.badge}</Badge>}
      </>
    )
  }

  return (
    <Tabs value={tabValue} onValueChange={handleValueChange} className={`w-full h-full flex flex-col ${className}`}>
      {/* Fixed Header */}
      <div
        className={cn('flex-shrink-0 bg-muted/20', endSlot && 'flex items-center gap-2', isCompact ? 'px-3 py-2' : 'p-4')}
        style={borderColor ? { borderLeft: `3px solid ${borderColor}` } : undefined}
      >
        <div ref={tabStripRef} data-slot="tab-strip" className={cn('flex items-center overflow-x-auto', endSlot && 'min-w-0 flex-1', isCompact ? 'gap-1.5' : 'gap-2 pb-1')}>
          <TabsList
            className={cn('inline-grid shrink-0', isCompact ? 'h-9' : 'h-10', '', '[grid-template-columns:repeat(var(--tab-count),1fr)]')}
            style={{ '--tab-count': tabs.length } as React.CSSProperties}
          >
            {tabs.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                aria-label={tab.ariaLabel}
                data-active={tabValue === tab.value ? 'true' : 'false'}
                style={
                  tab.borderColor
                    ? {
                        borderLeft: `2px solid ${tab.borderColor}`,
                        paddingLeft: 'calc(0.375rem + 2px)',
                      }
                    : undefined
                }
                className={tabTriggerClassName}
              >
                {tab.icon}
                {renderTabLabel(tab)}
              </TabsTrigger>
            ))}
          </TabsList>

          {hasOverflowTabs && (
            <div data-slot="tab-strip-more" className="flex shrink-0 items-center">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button type="button" aria-label={overflowTriggerAria} data-active={isOverflowActive ? 'true' : 'false'} className={overflowTriggerClassName}>
                    <span className="truncate">{overflowLabel}</span>
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="min-w-64 max-w-80">
                  {overflowMenuLabel ? <DropdownMenuLabel>{overflowMenuLabel}</DropdownMenuLabel> : null}
                  <DropdownMenuRadioGroup value={tabValue} onValueChange={handleValueChange}>
                    {overflowTabs?.map((tab) => (
                      <DropdownMenuRadioItem key={tab.value} value={tab.value} className="gap-2">
                        {tab.icon}
                        <span className="flex min-w-0 flex-1 items-center gap-2">{renderTabLabel(tab, 180)}</span>
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>
        {endSlot ? (
          <div className="shrink-0" data-slot="tab-strip-end">
            {endSlot}
          </div>
        ) : null}
      </div>

      {/* Content Area */}
      {allTabs.map((tab, index) => (
        <TabsContent
          key={tab.value}
          value={tab.value}
          forceMount={forceMount || tab.forceMount ? true : undefined}
          className="flex-1 m-0 data-[state=active]:flex data-[state=active]:flex-col min-h-0 overflow-hidden data-[state=inactive]:hidden"
        >
          <motion.div
            key={`${tab.value}-${version || 'default'}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: forceMount ? index * 0.1 : 0.1 }}
            className="flex-1 min-h-0 overflow-hidden"
          >
            {tab.content}
          </motion.div>
        </TabsContent>
      ))}
    </Tabs>
  )
}
