import { HeroAvatar } from '@hagicode/ui/hero-avatar'
import { captureHeroCommit, flyHeroToNewSessionCard, HERO_LOCK_MS, type HeroFlightTarget } from '@hagicode/ui/hero-commit-motion'
import { HeroSelectionCard } from '@hagicode/ui/hero-selection-card'
import { useEffect, useRef, useState } from 'react'

const heroes = [
  { id: 'aya', name: 'Aya', icon: 'sparkles' },
  { id: 'ren', name: 'Ren', icon: 'shield' },
]

export default function Example() {
  const list = useRef<HTMLUListElement>(null)
  const timer = useRef(0)
  const [sessions, setSessions] = useState<{ id: string; hero: (typeof heroes)[number] }[]>([])
  const [committed, setCommitted] = useState<string | null>(null)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // The app says how its list marks a session and where the hero sits on the card.
  const target: HeroFlightTarget = {
    findCards: (id) => list.current?.querySelectorAll<HTMLElement>(`[data-demo-session="${id}"]`) ?? [],
    findAvatarSlot: (card) => card.querySelector<HTMLElement>('[data-demo-hero-slot]'),
  }

  const start = (hero: (typeof heroes)[number]) => {
    captureHeroCommit(hero.id)
    setCommitted(hero.id)
    // Stands in for the request that creates the session.
    timer.current = window.setTimeout(() => {
      const id = `${hero.id}-${Date.now()}`
      setSessions((current) => [{ id, hero }, ...current].slice(0, 3))
      // The new card is not rendered yet: the flight waits for it.
      void flyHeroToNewSessionCard(id, target).finally(() => setCommitted(null))
    }, HERO_LOCK_MS)
  }

  return (
    <div className="flex w-full max-w-md items-start gap-4">
      <div className="flex gap-2">
        {heroes.map((hero) => (
          <HeroSelectionCard
            key={hero.id}
            heroId={hero.id}
            name={hero.name}
            variant="avatar-only"
            disabled={committed !== null}
            committed={committed === hero.id}
            onClick={() => start(hero)}
            renderAvatar={({ size, className }) => <HeroAvatar legacyIcon={hero.icon} size={size} className={className} />}
          />
        ))}
      </div>
      <ul ref={list} className="min-w-0 flex-1 space-y-2">
        {sessions.length === 0 ? <li className="text-sm text-muted-foreground">Pick a hero to start a session.</li> : null}
        {sessions.map((session) => (
          <li key={session.id} data-demo-session={session.id} className="flex items-center gap-2 rounded-lg border border-border/60 px-3 py-2 text-sm">
            <span data-demo-hero-slot="" className="inline-flex shrink-0">
              <HeroAvatar legacyIcon={session.hero.icon} size="sm" />
            </span>
            <span className="truncate">{session.hero.name}'s session</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
