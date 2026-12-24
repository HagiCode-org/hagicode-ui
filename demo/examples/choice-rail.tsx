import { ChoiceRail } from '@hagicode/ui/choice-rail'
import { useState } from 'react'

const items = ['web', 'hagicode-core', 'hagicode-desktop', 'hagicode-ui', 'docs', 'site'].map((id) => ({ id, label: id }))

export default function Example() {
  const [value, setValue] = useState('web')
  return <ChoiceRail items={items} value={value} onChange={setValue} groupLabel="Repository" moreLabel={(hidden) => `${hidden} more repositories`} emptyLabel="No repositories" />
}
