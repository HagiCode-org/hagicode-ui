import { HeroAvatar } from '@hagicode/ui/hero-avatar'
import { HeroSelectionCard } from '@hagicode/ui/hero-selection-card'
import { COMPACT_HERO_CARD_STYLE } from '@hagicode/ui/hero-selection-card-layout'
import { useState } from 'react'

const heroes = [
  { id: 'aya', name: 'Aya', icon: 'sparkles', model: 'opus' },
  { id: 'ren', name: 'Ren', icon: 'shield', model: 'gpt-5' },
]

export default function Example() {
  const [selected, setSelected] = useState('aya')

  return (
    <div className="flex w-full max-w-md items-stretch gap-2">
      {heroes.map((hero) => (
        <HeroSelectionCard
          key={hero.id}
          heroId={hero.id}
          name={hero.name}
          variant="agent-cli-model-pair"
          secondaryLabel={hero.model}
          selected={selected === hero.id}
          spotlight={hero.id === 'aya' ? 'default' : null}
          onClick={() => setSelected(hero.id)}
          renderAvatar={({ size, className }) => <HeroAvatar legacyIcon={hero.icon} size={size} className={className} />}
        />
      ))}
      <div className="shrink-0">
        <HeroSelectionCard
          name="Busy"
          variant="avatar-only"
          loading
          style={COMPACT_HERO_CARD_STYLE}
          renderAvatar={({ size }) => <HeroAvatar legacyIcon="bot" size={size} />}
        />
      </div>
    </div>
  )
}
