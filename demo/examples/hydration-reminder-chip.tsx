import { useState } from 'react'
import { HydrationPopover } from '@hagicode/ui/hydration-popover'
import { HydrationReminderChip } from '@hagicode/ui/hydration-reminder-chip'
import { TooltipProvider } from '@hagicode/ui/tooltip'

export default function Example() {
  const [open, setOpen] = useState(false)
  const [cups, setCups] = useState(2)
  return (
    <TooltipProvider>
      <div className="flex items-center gap-3 text-sm">
        <HydrationReminderChip
          className="rounded-lg border border-border p-2"
          level={0.4}
          emphasis="quiet"
          label="Break reminder, 40% left"
          open={open}
          onOpenChange={setOpen}
          summary={<HydrationPopover minutes={12} seconds={5} todayCount={cups} nextReminderTime="2026-01-01T10:00:00Z" themeName="Basic" previewMessage="Time for a short break." previewBody="Stand up and drink some water." />}
          reminder={{ title: 'Break Reminder', message: 'Time for a short break.', body: 'Stand up and drink some water.', themeName: 'Basic', primaryAction: 'Drink now', secondaryAction: 'Later' }}
          onPrimaryAction={() => {
            setCups(cups + 1)
            setOpen(false)
          }}
          onSecondaryAction={() => setOpen(false)}
        />
        <span className="text-muted-foreground">{cups} cups today</span>
      </div>
    </TooltipProvider>
  )
}
