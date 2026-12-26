import { Check, CloudUpload, TriangleAlert } from 'lucide-react'
import { useState } from 'react'

import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.js'

export type HeroPortraitStatusProps = {
  /** The last save or upload failed. */
  failed?: boolean
  /** A save or upload is running. An arc turns around the portrait. */
  busy?: boolean
  /** What the state is, in words. Announced to screen readers, shown in the tooltip and used as the button's name. */
  label: string
  /** A second tooltip line, such as the time of the last save. */
  detail?: string | null
}

/**
 * The save state on the edge of a portrait frame. Both layers are positioned against the parent, which must be
 * `position: relative` and round; the styles are in `hero-loadout.css`. It takes no space from the editor around it.
 */
export function HeroPortraitStatus({ failed = false, busy = false, label, detail }: HeroPortraitStatusProps) {
  const [open, setOpen] = useState(false)
  const phase = failed ? 'failed' : busy ? 'saving' : 'synced'

  return (
    <>
      {busy ? <span className="hero-portrait-orbit animate-spin" aria-hidden="true" /> : null}
      <span role="status" aria-atomic="true" className="sr-only">
        {label}
      </span>
      <Tooltip open={open} onOpenChange={setOpen}>
        <TooltipTrigger asChild>
          <button
            type="button"
            className="hero-portrait-status focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            data-phase={phase}
            aria-label={label}
            onClick={(event) => {
              // A tap can inspect the last save without triggering what is under the portrait.
              event.preventDefault()
              setOpen(true)
            }}
          >
            <Check className="hero-portrait-check" aria-hidden="true" strokeWidth={3} />
            {failed ? <TriangleAlert aria-hidden="true" /> : busy ? <CloudUpload aria-hidden="true" /> : null}
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom" sideOffset={6} className="flex-col items-start">
          <span className="max-w-full [overflow-wrap:anywhere]">{label}</span>
          {detail ? <span>{detail}</span> : null}
        </TooltipContent>
      </Tooltip>
    </>
  )
}
