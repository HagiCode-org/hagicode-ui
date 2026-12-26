import { useEffect, useId, useMemo, useRef, useState, type ReactElement, type RefObject } from 'react'
import { useUiText } from '../ui-text.js'
import { Decoration, Diff, Hunk, type HunkTokens, type FileData, type HunkData } from 'react-diff-view'
import { buildFileDiffTokens } from './file-diff-tokens.js'
import { hiddenLinesBefore, parseFileDiff } from './file-diff-model.js'

export type DiffViewType = 'unified' | 'split'

/** Below this width the split view cannot show both sides legibly, so the unified view is drawn instead. */
export const SPLIT_MIN_WIDTH_PX = 720

export interface FileDiffViewProps {
  /** The file's path, used for the region name and to pick a syntax language. */
  path: string
  /** Unified diff text. */
  diff: string
  /** The view the user chose. Split is drawn as unified when the container is too narrow. */
  viewType: DiffViewType
  /** Wrap long lines inside the diff (default) or let the diff scroll sideways. */
  wrapLines?: boolean
}

/** The width of the container that holds the diff, or null until it is measured (and where ResizeObserver is missing). */
function useContainerWidth(ref: RefObject<HTMLDivElement | null>): number | null {
  const [width, setWidth] = useState<number | null>(null)
  useEffect(() => {
    const element = ref.current
    if (!element) {
      return undefined
    }
    setWidth(element.clientWidth)
    if (typeof ResizeObserver === 'undefined') {
      return undefined
    }
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (entry) {
        setWidth(entry.contentRect.width)
      }
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return width
}

/**
 * Tokens for the hunks of one file, applied once they are ready. Until then, and when the tokenizer gives up, the diff
 * renders without syntax colors and without word marks, which is still a complete diff.
 */
function useFileDiffTokens(hunks: HunkData[] | undefined, path: string): HunkTokens | null {
  const [ready, setReady] = useState<{ source: HunkData[]; tokens: HunkTokens | null } | null>(null)
  useEffect(() => {
    if (!hunks) {
      return undefined
    }
    let cancelled = false
    buildFileDiffTokens(hunks, path)
      .then((tokens) => {
        if (!cancelled) {
          setReady({ source: hunks, tokens })
        }
      })
      .catch(() => {
        if (!cancelled) {
          setReady({ source: hunks, tokens: null })
        }
      })
    return () => {
      cancelled = true
    }
  }, [hunks, path])
  return ready && hunks && ready.source === hunks ? ready.tokens : null
}

/**
 * The unified or split rendering of one file's diff: gutters with line numbers, `+`/`-` signs from the diff text, word
 * marks, syntax colors and a row between hunks that counts the unchanged lines it skips. Styles in `file-diff-view.css`.
 */
export function FileDiffView({ path, diff, viewType, wrapLines = true }: FileDiffViewProps) {
  const t = useUiText()
  const regionId = useId()
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const width = useContainerWidth(scrollRef)
  const file: FileData | null = useMemo(() => parseFileDiff(diff), [diff])
  const tokens = useFileDiffTokens(file?.hunks, path)

  const effectiveView: DiffViewType = viewType === 'split' && (width === null || width >= SPLIT_MIN_WIDTH_PX) ? 'split' : 'unified'

  return (
    <div ref={scrollRef} className="file-diff-scroll" role="region" tabIndex={0} aria-labelledby={regionId} data-view={effectiveView} data-wrap={wrapLines ? 'on' : 'off'}>
      <span id={regionId} className="sr-only">
        {t('chat.sessionDiff.regionLabel', { path })}
      </span>
      {file ? (
        <Diff className="file-diff-table" diffType={file.type} hunks={file.hunks} viewType={effectiveView} gutterType="default" tokens={tokens}>
          {(hunks) =>
            hunks.flatMap((hunk, index) => {
              const hidden = hiddenLinesBefore(hunks, index)
              const rows: ReactElement[] = []
              if (hidden > 0) {
                rows.push(
                  <Decoration key={`gap-${index}`} className="file-diff-gap">
                    {t('chat.sessionDiff.hiddenLines', { count: hidden })}
                  </Decoration>,
                )
              }
              rows.push(<Hunk key={`hunk-${index}`} hunk={hunk} />)
              return rows
            })
          }
        </Diff>
      ) : (
        <p className="file-diff-unreadable">{t('chat.sessionDiff.unreadable')}</p>
      )}
    </div>
  )
}
