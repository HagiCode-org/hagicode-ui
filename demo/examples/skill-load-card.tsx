import { InvokedSkillCard, SkillContentPanel, SkillLoadCard } from '@hagicode/ui/conversation/skill-load-card'
import { useState } from 'react'

export default function Example() {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex w-full max-w-md flex-col gap-1.5">
      <div className="flex flex-wrap gap-1.5">
        <SkillLoadCard name="impeccable" source="native" status="completed" fresh expanded={open} panelId="skill-text" onClick={() => setOpen(!open)} />
        <SkillLoadCard name="repo-workflow" source="file" status="running" index={1} onClick={() => undefined} />
        <SkillLoadCard name="unknown" source="native" status="failed" errorLine="Skill not found" index={2} onClick={() => undefined} />
      </div>
      {open ? (
        <SkillContentPanel id="skill-text" onOpenCall={() => undefined}>
          <p className="text-sm">The skill's text.</p>
        </SkillContentPanel>
      ) : null}
      <InvokedSkillCard name="ponytail" />
    </div>
  )
}
