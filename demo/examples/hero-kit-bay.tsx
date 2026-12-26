import { HeroKitBay, type HeroKitEntry, type HeroKitSkill, type HeroSkillKitOption } from '@hagicode/ui/hero-kit-bay'
import { useState } from 'react'

const skill = (slug: string, name: string, active = true): HeroKitSkill => ({ id: slug, slug, name, active })

const coreKit: HeroSkillKitOption = { id: 'core', name: 'Core Skill Kit', builtIn: true }
const kits: HeroSkillKitOption[] = [
  { id: 'web', name: 'Web frontend', builtIn: true, tags: ['frontend'] },
  { id: 'release', name: 'Release', tags: ['ops'] },
  { id: 'docs', name: 'Writing', loadsForEveryHero: true },
]
const skills: Record<string, HeroKitSkill[]> = {
  core: [skill('git', 'Git basics'), skill('search', 'Code search')],
  web: [skill('react', 'React patterns'), skill('css', 'Stylesheets', false), skill('search', 'Code search')],
  release: [skill('notes', 'Release notes'), skill('npm', 'npm publishing')],
  docs: [skill('prose', 'Plain writing')],
}

export default function Example() {
  const [bound, setBound] = useState(['web'])
  const entries = [coreKit, ...kits].map<HeroKitEntry>((kit) => ({
    id: kit.id,
    name: kit.name,
    builtIn: Boolean(kit.builtIn),
    scan: false,
    core: kit === coreKit,
    global: kit === coreKit || Boolean(kit.loadsForEveryHero),
    slot: bound.includes(kit.id) ? bound.indexOf(kit.id) + 1 : null,
    total: skills[kit.id]!.length,
    tags: kit.tags,
    skills: skills[kit.id]!,
  }))
  const move = (id: string, step: number) =>
    setBound((current) => {
      const next = current.filter((item) => item !== id)
      next.splice(current.indexOf(id) + step, 0, id)
      return next
    })

  return (
    <div className="w-full [&_.hero-station]:flex [&_.hero-station]:flex-col [&_.hero-station]:gap-3" style={{ containerName: 'hero-loadout', containerType: 'inline-size' }}>
      <HeroKitBay
        readOnly={false}
        entries={entries}
        sections={null}
        skillKit={{
          value: bound,
          kits,
          coreKit,
          loaded: true,
          onAdd: (id) => setBound((current) => [...current, id]),
          onRemove: (id) => setBound((current) => current.filter((item) => item !== id)),
          onMove: (id, direction) => move(id, direction === 'up' ? -1 : 1),
        }}
      />
    </div>
  )
}
