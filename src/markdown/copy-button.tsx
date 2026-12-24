import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useUiText } from '../ui-text.js'
import { Button } from '../button.js'
import { MorphIcon } from '../morph-icon.js'
import { COPY_FALLBACK, COPY_GLYPHS, type CopyState } from '../morph-glyphs.js'
import { cn } from '../utils.js'

type CopyButtonVariant = 'default' | 'code-block'

interface CopyButtonProps {
  content: string
  className?: string
  variant?: CopyButtonVariant
  copyLabel?: string
  copiedLabel?: string
}

const COPY_RESET_DELAY_MS = 2000

export const CopyButton: React.FC<CopyButtonProps> = ({ content, className = '', variant = 'default', copyLabel, copiedLabel }) => {
  const t = useUiText()
  const [copied, setCopied] = useState(false)
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const resetCopiedState = useCallback(() => {
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current)
    }

    resetTimerRef.current = setTimeout(() => {
      setCopied(false)
      resetTimerRef.current = null
    }, COPY_RESET_DELAY_MS)
  }, [])

  const markCopied = useCallback(() => {
    setCopied(true)
    resetCopiedState()
  }, [resetCopiedState])

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current)
      }
    }
  }, [])

  const handleCopy = useCallback(async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(content)
        markCopied()
        return
      }

      throw new Error('Clipboard API unavailable')
    } catch {
      // Keep the legacy textarea fallback so code-block copy still works in older browsers.
      const textArea = document.createElement('textarea')
      textArea.value = content
      textArea.setAttribute('readonly', '')
      textArea.style.position = 'fixed'
      textArea.style.opacity = '0'
      document.body.appendChild(textArea)
      textArea.focus()
      textArea.select()

      try {
        const fallbackSucceeded = document.execCommand('copy')
        if (fallbackSucceeded) {
          markCopied()
        } else {
          console.error('Failed to copy')
        }
      } catch {
        console.error('Failed to copy')
      } finally {
        document.body.removeChild(textArea)
      }
    }
  }, [content, markCopied])

  const isCodeBlockVariant = variant === 'code-block'
  const resolvedCopyLabel = copyLabel ?? (isCodeBlockVariant ? t('chat.copyActions.copyCodeBlock') : t('chat.copyActions.copyText'))
  const resolvedCopiedLabel = copiedLabel ?? (isCodeBlockVariant ? t('chat.copyActions.copiedCodeBlock') : t('chat.copyActions.copied'))
  const label = copied ? resolvedCopiedLabel : resolvedCopyLabel
  const copyState: CopyState = copied ? 'done' : 'copy'

  return (
    <Button
      variant="ghost"
      size={isCodeBlockVariant ? 'icon-xs' : 'sm'}
      type="button"
      onClick={handleCopy}
      className={cn(
        'text-muted-foreground hover:text-foreground',
        // Touch tier: the visible 24px control keeps its size, an invisible pseudo-element widens the hit area to 44px.
        '',
        isCodeBlockVariant ? 'h-6 w-6 rounded-md border border-border/60 bg-background/80 backdrop-blur-sm' : 'h-6 px-2 text-xs',
        className,
      )}
      title={label}
      aria-label={label}
    >
      <MorphIcon state={copyState} glyphs={COPY_GLYPHS} fallback={COPY_FALLBACK} className="h-3 w-3" />
    </Button>
  )
}
