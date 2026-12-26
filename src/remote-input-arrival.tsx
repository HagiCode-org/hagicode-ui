import { useEffect, useState } from 'react'
import { Smartphone } from 'lucide-react'
import { cn } from './utils.js'

const ARRIVAL_MS = 1800

/**
 * Whether the marks of arrival number `arrival` are still up. `arrival` counts the texts that landed, 0 for none; a
 * new number shows the marks at once and they leave after 1.8s.
 */
export function useRemoteArrivalVisible(arrival: number): boolean {
  const [expired, setExpired] = useState(0)

  useEffect(() => {
    if (arrival === 0) {
      return
    }
    const timer = setTimeout(() => setExpired(arrival), ARRIVAL_MS)
    return () => clearTimeout(timer)
  }, [arrival])

  return arrival !== 0 && expired !== arrival
}

/** The ring the control that carried the text rings once, in its own colour. Key it by the arrival number. */
export function RemoteArrivalRing({ className }: { className?: string }) {
  return <span aria-hidden="true" data-tone="link" className={cn('remote-arrival remote-arrival-ring absolute inset-0 rounded-[inherit]', className)} />
}

/**
 * The marks text from another device leaves on the field it landed in. Key it by the arrival number, so a new text
 * restarts the cue. Import `remote-input-arrival.css` once. The parent is positioned.
 */
export function RemoteInputArrival({ chip = true }: { chip?: boolean }) {
  return (
    <div aria-hidden="true" className="remote-arrival absolute inset-0 z-10">
      <span className="remote-arrival-wash absolute inset-0 rounded-lg" />
      <span className="remote-arrival-edge absolute inset-0 rounded-lg" />
      <span className="remote-arrival-lap absolute rounded-lg" />
      <span data-tone="field" className="remote-arrival-ring absolute inset-0 rounded-lg" />
      {chip ? (
        <span className="remote-arrival-chip absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Smartphone className="h-3 w-3" />
        </span>
      ) : null}
    </div>
  )
}
