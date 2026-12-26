import type { CSSProperties } from 'react'

export const COMPACT_HERO_CARD_WIDTH = '5.25rem'
export const COMPACT_HERO_CARD_WIDTH_CLASS = 'w-[5.25rem]'
export const COMPACT_HERO_CARD_STYLE = {
  width: COMPACT_HERO_CARD_WIDTH,
} satisfies CSSProperties
export const COMPACT_HERO_CARD_RAIL_TEMPLATE = `repeat(auto-fill, minmax(${COMPACT_HERO_CARD_WIDTH}, ${COMPACT_HERO_CARD_WIDTH}))`
