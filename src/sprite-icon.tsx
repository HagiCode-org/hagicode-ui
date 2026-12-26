import { useCallback, useSyncExternalStore, type ComponentProps, type CSSProperties } from 'react'
import { cn } from './utils.js'

/** A sheet of equal square cells, laid out row by row with `gutter` pixels between them. */
export interface SpriteSheet {
  url: string
  cellSize: number
  gutter: number
  columns: number
  sheetWidth: number
  sheetHeight: number
}

export type SpriteSheetStatus = 'loading' | 'ready' | 'failed'

interface SheetState {
  status: SpriteSheetStatus
  listeners: Set<() => void>
}

const sheets = new Map<string, SheetState>()

/**
 * Requests a sheet, once per address for the whole page. Call it when a module loads to have the sheet ready before the
 * first icon renders; an icon asks for its sheet by itself otherwise.
 */
export function preloadSpriteSheet(url: string): void {
  if (sheets.has(url) || typeof Image === 'undefined') return

  const state: SheetState = { status: 'loading', listeners: new Set() }
  sheets.set(url, state)
  const settle = (status: SpriteSheetStatus) => {
    state.status = status
    state.listeners.forEach((listener) => listener())
  }
  const preload = new Image()
  preload.onload = () => settle('ready')
  preload.onerror = () => settle('failed')
  preload.src = url
}

/** The load status of a sheet, so a caller can show its own fallback until the sheet is `ready`. */
export function useSpriteSheetStatus(url: string): SpriteSheetStatus {
  const subscribe = useCallback(
    (listener: () => void) => {
      preloadSpriteSheet(url)
      const listeners = sheets.get(url)?.listeners
      listeners?.add(listener)
      return () => {
        listeners?.delete(listener)
      }
    },
    [url],
  )
  const getStatus = () => sheets.get(url)?.status ?? 'loading'
  return useSyncExternalStore(subscribe, getStatus, getStatus)
}

function cellPosition(sheet: SpriteSheet, index: number) {
  if (index < 0) throw new Error(`No sprite cell at ${index}.`)
  return { column: index % sheet.columns, row: Math.floor(index / sheet.columns), stride: sheet.cellSize + sheet.gutter }
}

/**
 * Inline style that shows one cell of the sheet scaled to `size` pixels square. The sheet is scaled by the same factor
 * as the cell, so the cell fills the box and the gutter after it falls outside.
 */
export function spriteCellStyle(sheet: SpriteSheet, index: number, size: number): CSSProperties {
  const { column, row, stride } = cellPosition(sheet, index)
  const scale = size / sheet.cellSize
  const scaledStride = stride * scale

  return {
    width: size,
    height: size,
    backgroundImage: `url("${sheet.url}")`,
    backgroundRepeat: 'no-repeat',
    backgroundSize: `${sheet.sheetWidth * scale}px ${sheet.sheetHeight * scale}px`,
    backgroundPosition: `${-column * scaledStride}px ${-row * scaledStride}px`,
  }
}

/**
 * Inline style that shows one cell of the sheet in a box whose size comes from CSS. Background size and position are
 * percentages of the box, so the same cell fills the box at any size and the gutter after it falls outside.
 */
export function spriteCellFillStyle(sheet: SpriteSheet, index: number): CSSProperties {
  const { column, row, stride } = cellPosition(sheet, index)
  const { cellSize, sheetWidth, sheetHeight } = sheet

  return {
    backgroundImage: `url("${sheet.url}")`,
    backgroundRepeat: 'no-repeat',
    backgroundSize: `${(sheetWidth / cellSize) * 100}% ${(sheetHeight / cellSize) * 100}%`,
    backgroundPosition: `${((column * stride) / (sheetWidth - cellSize)) * 100}% ${((row * stride) / (sheetHeight - cellSize)) * 100}%`,
  }
}

export interface SpriteIconProps extends Omit<ComponentProps<'div'>, 'children'> {
  sheet: SpriteSheet
  /** Zero-based position of the cell in the sheet. */
  index: number
  /** Edge length in pixels. Leave it out to fill the box that `className` sizes, for slots whose size comes from CSS. */
  size?: number
  /** Accessible name. Leave it out for a decorative icon that repeats text already on screen. */
  label?: string
}

/**
 * One square cell of a sprite sheet. While the sheet is loading, or after it fails, the same box shows a neutral fill,
 * so the layout does not move.
 */
export function SpriteIcon({ sheet, index, size, label, className, style, ...props }: SpriteIconProps) {
  const status = useSpriteSheetStatus(sheet.url)
  const cell = size === undefined ? spriteCellFillStyle(sheet, index) : spriteCellStyle(sheet, index, size)
  const decorative = label === undefined
  const sheetReady = status === 'ready'

  return (
    <div
      {...props}
      role={decorative ? undefined : 'img'}
      aria-label={label}
      aria-hidden={decorative ? true : undefined}
      className={cn('inline-block shrink-0', size === undefined && 'aspect-square', !sheetReady && 'bg-muted', className)}
      style={{
        ...cell,
        ...(sheetReady ? null : { backgroundImage: 'none' }),
        ...style,
      }}
    />
  )
}
