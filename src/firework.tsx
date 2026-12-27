import { cn } from './utils.js'

/** A twinkling sparkle to pin on a corner in a festive theme. Decorative; needs `firework.css`. */
export function Firework({ className }: { className?: string }) {
  return <div data-slot="firework" aria-hidden="true" className={cn('firework relative', className)} />
}
