import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { heroAvatarSizeMap, type HeroAvatarSize } from './hero-avatar.js'
import { cn } from './utils.js'

/** The props the real avatar takes so that it fills the frame the placeholder held. */
export interface ViewportLazyHeroAvatarFrame {
  size: HeroAvatarSize
  fitContainer: true
  className: string
}

export interface ViewportLazyHeroAvatarProps {
  /** Renders the avatar, once the frame has come into view. */
  children: (frame: ViewportLazyHeroAvatarFrame) => ReactNode
  size?: HeroAvatarSize
  fitContainer?: boolean
  className?: string
  placeholderClassName?: string
  /** The scroll container that decides what is in view. The viewport when omitted. */
  rootRef?: RefObject<HTMLElement | null>
  rootMargin?: string
  /** With `activationCacheKey`, remembers that a tile has been shown, so it mounts at once the next time. */
  activationSessionKey?: string
  activationCacheKey?: string
}

const DEFAULT_ROOT_MARGIN = '40px 0px'
const activatedTilesBySession = new Map<string, Set<string>>()

const hasActivatedTile = (sessionKey?: string, cacheKey?: string): boolean => {
  if (!sessionKey || !cacheKey) {
    return false
  }

  return activatedTilesBySession.get(sessionKey)?.has(cacheKey) ?? false
}

const markActivatedTile = (sessionKey?: string, cacheKey?: string) => {
  if (!sessionKey || !cacheKey) {
    return
  }

  const cachedTiles = activatedTilesBySession.get(sessionKey) ?? new Set<string>()
  cachedTiles.add(cacheKey)
  activatedTilesBySession.set(sessionKey, cachedTiles)
}

/** A hero avatar that shows a quiet placeholder until it scrolls into view, and then stays mounted. */
export function ViewportLazyHeroAvatar({
  children,
  rootRef,
  rootMargin = DEFAULT_ROOT_MARGIN,
  size = 'md',
  fitContainer = false,
  className,
  placeholderClassName,
  activationSessionKey,
  activationCacheKey,
}: ViewportLazyHeroAvatarProps) {
  const [isActivated, setIsActivated] = useState(() => hasActivatedTile(activationSessionKey, activationCacheKey) || typeof IntersectionObserver === 'undefined')
  const containerRef = useRef<HTMLDivElement | null>(null)
  const frameClassName = cn('shrink-0 rounded-[inherit]', fitContainer ? 'h-full w-full' : heroAvatarSizeMap[size].avatar, className)

  useEffect(() => {
    if (isActivated) {
      return
    }

    const element = containerRef.current
    if (!element) {
      return
    }

    if (typeof IntersectionObserver === 'undefined') {
      return
    }

    // Once a tile enters its scroll root, keep the real avatar mounted to avoid
    // repeated placeholder/image swaps while the user scrolls back and forth.
    const observer = new IntersectionObserver(
      (entries) => {
        // A row that is re-measured moves under the observer, so one callback can queue a stale "outside" entry ahead
        // of the "inside" one; any entry that reached the root counts.
        if (entries.some((entry) => entry.isIntersecting || entry.intersectionRatio > 0)) {
          markActivatedTile(activationSessionKey, activationCacheKey)
          setIsActivated(true)
          observer.disconnect()
        }
      },
      {
        root: rootRef?.current ?? null,
        rootMargin,
      },
    )

    observer.observe(element)

    return () => observer.disconnect()
  }, [activationCacheKey, activationSessionKey, isActivated, rootMargin, rootRef])

  return (
    <div ref={containerRef} data-avatar-state={isActivated ? 'active' : 'placeholder'} className={frameClassName}>
      {isActivated ? (
        children({ size, fitContainer: true, className: 'h-full w-full rounded-[inherit]' })
      ) : (
        <div aria-hidden="true" className={cn('h-full w-full', 'rounded-[inherit] border border-border/70 bg-[linear-gradient(135deg,var(--fx-slate-12),var(--fx-slate-24))]', placeholderClassName)} />
      )}
    </div>
  )
}
