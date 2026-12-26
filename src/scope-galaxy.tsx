import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { Pause, Play } from 'lucide-react'
import { galaxyFit, galaxyOrbits, galaxyPlacement, galaxyRadii } from './scope-galaxy-orbits.js'

/** Icons that orbit. The rest are counted in one trailing tile. */
const MAX_BODIES = 64
const TILE_PX = 44

/** Fixed dust of the sky: position in percent and size in px, spread by the golden angle so it never looks like a grid. */
const STARS = Array.from({ length: 42 }, (_, index) => {
  const angle = index * 2.399963
  const reach = Math.sqrt((index + 0.5) / 42) * 49
  return { left: 50 + Math.cos(angle) * reach, top: 50 + Math.sin(angle) * reach, size: 1.5 + (index % 3) }
})

/** One thing the All scope covers, drawn as an icon tile that orbits on the overview card. */
export interface AllScopeItem {
  /** The `data-flight-key` of the list row that stands for the same thing, so its icon can travel to the tile and back. */
  flightKey: string
  name: string
  icon: ReactNode
}

export interface ScopeGalaxyProps {
  items: readonly AllScopeItem[]
  /** The line under the galaxy that says how much is covered. */
  coveredLabel: string
  /** Names of the button that stops and restarts the galaxy. */
  pauseLabel?: string
  playLabel?: string
}

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

/**
 * Needs `all-scope.css`.
 *
 * Everything the All scope covers, turning slowly around its count. The motion is decoration on top of a list: it holds
 * still under the pointer so an icon can be read, stops with the pause button, and never starts for reduced motion.
 */
export function ScopeGalaxy({ items, coveredLabel, pauseLabel = 'Pause animation', playLabel = 'Play animation' }: ScopeGalaxyProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const bodyRefs = useRef<(HTMLLIElement | null)[]>([])
  const secondsRef = useRef(0)
  const hoveringRef = useRef(false)
  const [reducedMotion] = useState(prefersReducedMotion)
  const [paused, setPaused] = useState(false)

  const bodies = items.slice(0, MAX_BODIES)
  const hiddenCount = items.length - bodies.length
  const orbits = useMemo(() => galaxyOrbits(bodies.length + (hiddenCount > 0 ? 1 : 0)), [bodies.length, hiddenCount])

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) {
      return
    }
    const measure = () => {
      const fit = galaxyFit(stage.clientWidth, stage.clientHeight, orbits.length)
      return { fit, radii: galaxyRadii(stage.clientWidth, stage.clientHeight, TILE_PX * fit) }
    }
    let { fit, radii } = measure()

    // The radii change only on resize: writing them per frame would restyle the whole subtree every frame.
    const writeRadii = () => {
      stage.style.setProperty('--galaxy-x', `${radii.x}px`)
      stage.style.setProperty('--galaxy-y', `${radii.y}px`)
    }
    const place = () => {
      orbits.forEach((orbit, index) => {
        const body = bodyRefs.current[index]
        if (!body) {
          return
        }
        const { x, y, scale, opacity, near } = galaxyPlacement(orbit, radii, secondsRef.current)
        body.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale * fit})`
        body.style.opacity = String(opacity)
        body.style.zIndex = near ? '3' : '1'
      })
    }
    // Before paint, so the icons flying in from the list measure where they really land.
    writeRadii()
    place()

    const resize =
      typeof ResizeObserver === 'function'
        ? new ResizeObserver(() => {
            ;({ fit, radii } = measure())
            writeRadii()
            place()
          })
        : null
    resize?.observe(stage)

    let frame = 0
    let previous: number | null = null
    let speed = 1
    let inView = true
    const turn = (now: number) => {
      // A long gap (hidden tab, busy thread) must not jump the sky forward.
      const elapsed = previous === null ? 0 : Math.min(now - previous, 100) / 1000
      previous = now
      speed += ((hoveringRef.current ? 0 : 1) - speed) * Math.min(1, elapsed * 6)
      secondsRef.current += elapsed * speed
      place()
      frame = window.requestAnimationFrame(turn)
    }
    // The loop runs only while the sky can be seen: not paused, not reduced-motion, on screen and in a visible document.
    const sync = () => {
      const shouldRun = !reducedMotion && !paused && inView && !document.hidden
      if (shouldRun && frame === 0) {
        previous = null
        frame = window.requestAnimationFrame(turn)
      } else if (!shouldRun && frame !== 0) {
        window.cancelAnimationFrame(frame)
        frame = 0
      }
    }
    const visibility =
      typeof IntersectionObserver === 'function'
        ? new IntersectionObserver((entries) => {
            inView = entries[entries.length - 1]?.isIntersecting ?? true
            sync()
          })
        : null
    visibility?.observe(stage)
    document.addEventListener('visibilitychange', sync)
    sync()

    return () => {
      window.cancelAnimationFrame(frame)
      frame = 0
      visibility?.disconnect()
      document.removeEventListener('visibilitychange', sync)
      resize?.disconnect()
    }
  }, [orbits, paused, reducedMotion])

  const rings = [...new Set(orbits.map((orbit) => orbit.reach))]
  // The sky stops under the pointer, so the drawn size is stable: the name label undoes it to stay readable.
  const hold = (event: PointerEvent<HTMLLIElement>) => {
    hoveringRef.current = true
    const element = event.currentTarget
    const drawn = element.offsetWidth > 0 ? element.getBoundingClientRect().width / element.offsetWidth : 1
    element.style.setProperty('--galaxy-unscale', String(1 / (drawn || 1)))
  }
  const release = () => {
    hoveringRef.current = false
  }
  // A hovered icon removed with its list never gets pointerleave, so the sky would stay held: clear it on each change.
  useEffect(() => {
    hoveringRef.current = false
    return () => {
      hoveringRef.current = false
    }
  }, [items])

  const body = (index: number, content: ReactNode, key: string) => (
    <li
      key={key}
      ref={(element) => {
        bodyRefs.current[index] = element
      }}
      className="all-scope__body"
      onPointerEnter={hold}
      onPointerLeave={release}
    >
      {content}
    </li>
  )

  return (
    <div className="flex flex-1 flex-col">
      <div ref={stageRef} className="all-scope__sky">
        <div aria-hidden="true">
          {STARS.map((star, index) => (
            <span key={index} className="all-scope__star" style={{ left: `${star.left}%`, top: `${star.top}%`, width: star.size, height: star.size }} />
          ))}
          {rings.map((reach) => (
            <span key={reach} className="all-scope__ring" style={{ '--ring-reach': reach } as CSSProperties} />
          ))}
          <span className="all-scope__core">{items.length}</span>
        </div>

        <ul aria-label={coveredLabel}>
          {bodies.map((item, index) =>
            body(
              index,
              <>
                <span className="all-scope__tile" data-flight-key={item.flightKey}>
                  {item.icon}
                </span>
                <span className="all-scope__name">{item.name}</span>
              </>,
              item.flightKey,
            ),
          )}
          {hiddenCount > 0
            ? body(
                bodies.length,
                <>
                  <span className="all-scope__tile text-xs font-semibold tabular-nums">+{hiddenCount}</span>
                  <span aria-hidden="true" className="all-scope__name whitespace-pre">
                    {items
                      .slice(MAX_BODIES)
                      .map((item) => item.name)
                      .join('\n')}
                  </span>
                </>,
                'more',
              )
            : null}
        </ul>
      </div>

      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <p className="min-w-0 text-sm font-medium text-foreground">{coveredLabel}</p>
        {reducedMotion ? null : (
          <button
            type="button"
            className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={paused ? playLabel : pauseLabel}
            title={paused ? playLabel : pauseLabel}
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
          </button>
        )}
      </div>
    </div>
  )
}
