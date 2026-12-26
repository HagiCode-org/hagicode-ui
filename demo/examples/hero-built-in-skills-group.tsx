import { HeroBuiltInSkillsGroup, type HeroBuiltInSkillState } from '@hagicode/ui/hero-built-in-skills-group'
import { useState } from 'react'

const rows = [
  { slug: 'review', name: 'Code review', globalEnabled: true },
  { slug: 'browser', name: 'Browser automation', globalEnabled: false, source: 'skill-base' as const, sourceLabel: 'team-skills' },
]

export default function Example() {
  const [value, setValue] = useState<Record<string, HeroBuiltInSkillState>>({ browser: 'enabled' })

  return (
    <div className="w-full" style={{ containerName: 'hero-loadout', containerType: 'inline-size' }}>
      <HeroBuiltInSkillsGroup
        heroName="Ada"
        rows={rows}
        loading={false}
        readOnly={false}
        value={value}
        onChange={(slug, choice) =>
          setValue((current) => {
            const { [slug]: _previous, ...rest } = current
            return choice === 'followGlobal' ? rest : { ...rest, [slug]: choice }
          })
        }
      />
    </div>
  )
}
