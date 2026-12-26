import { SKILL_GALLERY_GRID_CLASS, SkillCard, SkillCardBadge } from '@hagicode/ui/skill-card'
import { Switch } from '@hagicode/ui/switch'
import { useState } from 'react'

export default function Example() {
  const [on, setOn] = useState(true)
  const [picked, setPicked] = useState(false)

  return (
    <ul className={`${SKILL_GALLERY_GRID_CLASS} w-full`}>
      <SkillCard
        name="Code review"
        origin="Built-in"
        summary="Reads a diff and reports bugs before they are merged."
        dimmed={!on}
        kitNames={['Web frontend', 'Release']}
        action={<Switch size="sm" checked={on} onCheckedChange={setOn} aria-label="Code review" />}
        onClick={() => {}}
      />
      <SkillCard name="Browser automation" origin="team-skills" summary="The browser binary is missing." attention badges={<SkillCardBadge variant="warning">Not ready</SkillCardBadge>} onClick={() => {}} />
      <SkillCard name="Release notes" origin="Built-in" checked={picked} onClick={() => setPicked((value) => !value)} />
    </ul>
  )
}
