import { FavoritesListPopover } from '@hagicode/ui/favorites-list-popover'
import { useState } from 'react'

export default function Example() {
  const [open, setOpen] = useState(false)
  const [loaded, setLoaded] = useState('')

  return (
    <div className="flex flex-col items-start gap-2">
      <FavoritesListPopover
        favorites={[{ id: 'a', name: 'Weekly review', createdAt: '2026-01-12T00:00:00Z' }]}
        open={open}
        onOpenChange={setOpen}
        onLoad={(id) => {
          setLoaded(id)
          setOpen(false)
        }}
        onDelete={() => undefined}
        triggerLabel="Favorites"
        title="Saved setups"
        emptyLabel="Nothing saved yet."
      />
      <p className="text-xs text-muted-foreground">{loaded ? `Loaded ${loaded}` : 'Nothing loaded'}</p>
    </div>
  )
}
