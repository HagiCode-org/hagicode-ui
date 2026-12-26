import { AllScopeOption, type AllScopeAccess } from '@hagicode/ui/all-scope-option'
import { Boxes, Database, Globe, Server, Smartphone, Terminal } from 'lucide-react'
import { useState } from 'react'

const icons = [Globe, Server, Database, Terminal, Smartphone, Boxes]
const items = Array.from({ length: 12 }, (_, index) => {
  const Icon = icons[index % icons.length]
  return { flightKey: `repo-${index}`, name: `repo-${index + 1}`, icon: <Icon size={22} /> }
})

export default function Example() {
  const [access, setAccess] = useState<AllScopeAccess | null>(null)

  return (
    <div className="flex h-96 w-full max-w-md flex-col gap-1">
      <AllScopeOption
        access={access}
        onChange={setAccess}
        title="All"
        description="The project root and every repository under it"
        items={items}
        coveredLabel={`${items.length} repositories, all included`}
      />
      {access === null ? (
        <ul className="flex flex-col gap-1 overflow-y-auto">
          {items.map((item) => (
            <li key={item.flightKey} className="flex items-center gap-2 rounded-md px-2 py-1 text-sm">
              <span className="inline-flex" data-flight-key={item.flightKey}>
                {item.icon}
              </span>
              {item.name}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
