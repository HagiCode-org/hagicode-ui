// Class names for the glow edge and the sheen of an emphasised action. Wrap the button in an element with `group/emphasis`
// and give the button `group/button relative overflow-hidden`; the sheen runs across on hover or keyboard focus.
export const ACTION_EMPHASIS_EDGE_CLASS_NAME =
  'pointer-events-none absolute -inset-0.5 rounded-[inherit] ring-1 ring-current opacity-40 transition-opacity duration-180 group-hover/emphasis:opacity-80 group-focus-within/emphasis:opacity-80 motion-reduce:transition-none'

export const ACTION_EMPHASIS_SHEEN_CLASS_NAME =
  'pointer-events-none absolute inset-y-1 -left-1/2 w-1/2 skew-x-[-18deg] rounded-full opacity-0 transition-[transform,opacity] duration-300 group-hover/button:translate-x-[220%] group-hover/button:opacity-75 group-focus-visible/button:translate-x-[220%] group-focus-visible/button:opacity-75 group-disabled/button:hidden motion-reduce:hidden'
