import { Button } from '@hagicode/ui/button'
import { Swimlane } from '@hagicode/ui/swimlane'
import { useState } from 'react'

export default function Example() {
  const [cards, setCards] = useState(['Draft the release notes', 'Fix the login redirect'])

  return (
    <div className="flex w-full max-w-xs flex-col gap-2 @container/kanban">
      <Button variant="outline" size="sm" className="self-start" onClick={() => setCards((current) => [`Session ${current.length + 1}`, ...current])}>
        Add a card
      </Button>
      <div className="h-64">
        <Swimlane title="In progress" subtitle="Sessions that are running" tone="execution" count={cards.length}>
          {cards.map((card) => (
            <div key={card} className="rounded-lg border bg-card px-3 py-2 text-sm">
              {card}
            </div>
          ))}
        </Swimlane>
      </div>
    </div>
  )
}
