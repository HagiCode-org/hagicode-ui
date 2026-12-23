import { Check, ChevronDownIcon, ChevronUpIcon, CircleCheckIcon, Copy, InfoIcon, Maximize2, Minimize2, OctagonXIcon, Send, TriangleAlertIcon, type LucideIcon } from 'lucide-react'
import type { MorphGlyph, MorphIconProps } from './morph-icon.js'

/*
 * Glyph pairs for the morphing controls. All glyphs are lucide icon data,
 * copied from the lucide-react 1.x icon definitions, so
 * a morph starts and ends on the same shapes the static icons used.
 *
 * Keep each map at module scope. MorphIcon compares glyphs by reference, so a
 * map rebuilt per render would replay the morph.
 */

export type ChevronState = 'closed' | 'open'
export type FullscreenState = 'enter' | 'exit'
export type CopyState = 'copy' | 'done'
/** The Send control: the send glyph rests, the check shows once when the backend has accepted the message. */
export type SendState = 'send' | 'sent'
/** The four final toast statuses. The loading status is a busy indicator, not a morph. */
export type ToastGlyphStatus = 'success' | 'info' | 'warning' | 'error'

export const CHEVRON_GLYPHS: Record<ChevronState, MorphGlyph> = {
  closed: [['path', { d: 'm6 9 6 6 6-6' }]],
  open: [['path', { d: 'm18 15-6-6-6 6' }]],
}

export const FULLSCREEN_GLYPHS: Record<FullscreenState, MorphGlyph> = {
  enter: [
    ['path', { d: 'M15 3h6v6' }],
    ['path', { d: 'm21 3-7 7' }],
    ['path', { d: 'm3 21 7-7' }],
    ['path', { d: 'M9 21H3v-6' }],
  ],
  exit: [
    ['path', { d: 'm14 10 7-7' }],
    ['path', { d: 'M20 10h-6V4' }],
    ['path', { d: 'm3 21 7-7' }],
    ['path', { d: 'M4 14h6v6' }],
  ],
}

export const COPY_GLYPHS: Record<CopyState, MorphGlyph> = {
  copy: [
    ['rect', { width: 14, height: 14, x: 8, y: 8, rx: 2, ry: 2 }],
    ['path', { d: 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2' }],
  ],
  done: [['path', { d: 'M20 6 9 17l-5-5' }]],
}

export const SEND_GLYPHS: Record<SendState, MorphGlyph> = {
  send: [
    ['path', { d: 'M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z' }],
    ['path', { d: 'm21.854 2.147-10.94 10.939' }],
  ],
  sent: [['path', { d: 'M20 6 9 17l-5-5' }]],
}

export const TOAST_STATUS_GLYPHS: Record<ToastGlyphStatus, MorphGlyph> = {
  success: [
    ['circle', { cx: 12, cy: 12, r: 10 }],
    ['path', { d: 'm16 9-5.5 5.5L8 12' }],
  ],
  info: [
    ['circle', { cx: 12, cy: 12, r: 10 }],
    ['path', { d: 'M12 16v-4' }],
    ['path', { d: 'M12 8h.01' }],
  ],
  warning: [
    ['path', { d: 'm21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3' }],
    ['path', { d: 'M12 9v4' }],
    ['path', { d: 'M12 17h.01' }],
  ],
  error: [
    ['path', { d: 'm15 9-6 6' }],
    [
      'path',
      {
        d: 'M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z',
      },
    ],
    ['path', { d: 'm9 9 6 6' }],
  ],
}

/**
 * Disclosure chevrons settle in about 146 ms (critically damped, ω = 70 rad/s),
 * inside a 160 ms ceiling.
 */
export const CHEVRON_MORPH_SPRING: MorphIconProps<ChevronState>['spring'] = {
  stiffness: 4900,
  damping: 140,
}

/*
 * Static lucide glyphs drawn when a state has no morph glyph. They are the
 * icons these controls drew before the morph, so the fallback looks the same.
 */
export const CHEVRON_FALLBACK: Record<ChevronState, LucideIcon> = {
  closed: ChevronDownIcon,
  open: ChevronUpIcon,
}

export const FULLSCREEN_FALLBACK: Record<FullscreenState, LucideIcon> = {
  enter: Maximize2,
  exit: Minimize2,
}

export const COPY_FALLBACK: Record<CopyState, LucideIcon> = {
  copy: Copy,
  done: Check,
}

export const SEND_FALLBACK: Record<SendState, LucideIcon> = {
  send: Send,
  sent: Check,
}

export const TOAST_STATUS_FALLBACK: Record<ToastGlyphStatus, LucideIcon> = {
  success: CircleCheckIcon,
  info: InfoIcon,
  warning: TriangleAlertIcon,
  error: OctagonXIcon,
}
