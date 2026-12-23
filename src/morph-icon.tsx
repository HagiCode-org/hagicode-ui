import * as React from 'react'
import type { LucideIcon, LucideProps } from 'lucide-react'
import { MorphIcon as MorphiconsIcon, type MorphOptions } from 'morphicons/react'

/**
 * The only module that imports Morphicons. Everything else uses `MorphIcon`
 * below, so the library can be swapped in one place. `morphicons` is an optional peer.
 */

/** Glyph data in lucide's IconNode form: `[tag, attributes]` pairs on a 24 grid. */
export type MorphGlyph = [string, Record<string, string | number>][]

/**
 * Critically damped spring (no overshoot). Settles in roughly 170 ms, inside
 * a 200 ms ceiling. Keep glyph maps at module scope:
 * the library detects a change by reference, so a new array would replay.
 */
export const MORPH_SPRING: MorphOptions = { stiffness: 3600, damping: 120 }

export interface MorphIconProps<S extends string> extends Omit<React.SVGProps<SVGSVGElement>, 'ref' | 'fill' | 'stroke' | 'color' | 'from' | 'to'> {
  /** Current state. A change plays one morph from the previous glyph. */
  state: S
  /** Morph glyph per state. A state without a glyph draws its static fallback. */
  glyphs: Partial<Record<S, MorphGlyph>>
  /** Static lucide glyph per state, drawn when the state has no morph glyph. */
  fallback: Record<S, LucideIcon>
  /** Morph timing. Defaults to `MORPH_SPRING`. */
  spring?: MorphOptions
  /** Drawn size. Defaults to `1em`, so the glyph follows the parent's font size. */
  size?: number | string
}

/**
 * A two-state (or few-state) glyph that morphs once when its state changes,
 * then rests. Draws with `currentColor` and takes its size from the parent
 * (`1em` unless a class sets it). Decorative: `aria-hidden` is always set,
 * and the host control owns the accessible name.
 *
 * - First mount draws the settled glyph with no morph.
 * - Under `prefers-reduced-motion` the glyph swaps at once (`reducedMotion="user"`).
 * - A change during a morph retargets from the current frame.
 */
export function MorphIcon<S extends string>({ state, glyphs, fallback, spring = MORPH_SPRING, size = '1em', ...svgProps }: MorphIconProps<S>) {
  const glyph = glyphs[state]

  if (glyph === undefined) {
    const Fallback: LucideIcon = fallback[state]
    return <Fallback {...(svgProps as LucideProps)} size={size} aria-hidden="true" />
  }

  return <MorphiconsIcon strokeLinecap="round" strokeLinejoin="round" {...svgProps} icon={glyph} spring={spring} reducedMotion="user" color="currentColor" size={size} aria-hidden="true" />
}
