import { useCallback, useEffect, useRef, useState } from 'react'

/** How long each storyboard step stays before the next one plays. */
export const STORYBOARD_STEP_MS = 1100

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export interface StoryboardPlayback {
  /** 0 is the empty frame, `stepCount` is the finished view. */
  step: number
  playing: boolean
  direction: 'forward' | 'back'
  /** Pauses, or plays on from here, or from the start when the story is already finished. */
  togglePlay: () => void
  /** Jumps to a step and pauses there, so a person can read it. */
  goTo: (next: number) => void
}

/**
 * The storyboard clock of the view-switcher stage. The stage is mounted once per focused view, so a view always starts from the
 * empty frame and plays through. Under reduced motion nothing plays by itself: the stage opens on the finished view and each step
 * is a click away, with no transition between them (layout-switcher.css), so the state still reads without motion.
 * `startHoldMs` is how long the empty frame is held before step 1 (longer while the drawer is still sliding in).
 */
export function useStoryboardPlayback(stepCount: number, startHoldMs: number): StoryboardPlayback {
  const [reduced] = useState(prefersReducedMotion)
  const [step, setStep] = useState(reduced ? stepCount : 0)
  const [playing, setPlaying] = useState(!reduced)
  const [direction, setDirection] = useState<'forward' | 'back'>('forward')
  const startHoldRef = useRef(startHoldMs)

  useEffect(() => {
    if (!playing) return undefined
    if (step >= stepCount) {
      setPlaying(false)
      return undefined
    }
    const timer = window.setTimeout(
      () => {
        setDirection('forward')
        setStep(step + 1)
      },
      step === 0 ? startHoldRef.current : STORYBOARD_STEP_MS,
    )
    return () => window.clearTimeout(timer)
  }, [playing, step, stepCount])

  const togglePlay = useCallback(() => {
    if (playing) {
      setPlaying(false)
      return
    }
    if (step >= stepCount) {
      setDirection('back')
      setStep(0)
    }
    setPlaying(true)
  }, [playing, step, stepCount])

  const goTo = useCallback(
    (next: number) => {
      setPlaying(false)
      setDirection(next < step ? 'back' : 'forward')
      setStep(next)
    },
    [step],
  )

  return { step, playing, direction, togglePlay, goTo }
}
