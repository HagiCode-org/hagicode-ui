import * as React from 'react'
import { CollapsibleOpenContext } from './collapsible.js'
import { CHEVRON_FALLBACK, CHEVRON_GLYPHS, CHEVRON_MORPH_SPRING, type ChevronState } from './morph-glyphs.js'
import { MorphIcon } from './morph-icon.js'

/**
 * Disclosure chevron that morphs from closed to open when its collapsible opens or closes.
 * Use it inside a `Collapsible`; triggers that draw no chevron are unchanged.
 * A module of its own, so `collapsible` alone does not need `morphicons`.
 */
export function CollapsibleChevron({ className }: { className?: string }) {
  const isOpen = React.useContext(CollapsibleOpenContext)
  const chevronState: ChevronState = isOpen ? 'open' : 'closed'
  return <MorphIcon data-slot="collapsible-chevron" className={className} state={chevronState} glyphs={CHEVRON_GLYPHS} fallback={CHEVRON_FALLBACK} spring={CHEVRON_MORPH_SPRING} />
}
