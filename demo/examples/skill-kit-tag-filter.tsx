import { SkillKitTagFilter, toggleKitTag } from '@hagicode/ui/skill-kit-tag-filter'
import { useState } from 'react'

const tags = ['backend', 'frontend', 'ops']
const counts = new Map([['backend', 3], ['frontend', 5], ['ops', 1]])

export default function Example() {
  const [selected, setSelected] = useState<string[]>([])

  return <SkillKitTagFilter availableTags={tags} selectedTags={selected} tagCounts={counts} onToggleTag={(tag) => setSelected((current) => toggleKitTag(current, tag))} onClearTags={() => setSelected([])} />
}
