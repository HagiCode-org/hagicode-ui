import { ToolCallImageRow } from '@hagicode/ui/conversation/tool-call-image-row'
import { useState } from 'react'

const shot = (color: string) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="${color}"/></svg>`)}`

const IMAGES = ['slategray', 'cadetblue', 'darkseagreen', 'rosybrown', 'tan', 'plum'].map((color) => ({ src: shot(color) }))

export default function Example() {
  const [opened, setOpened] = useState('')

  return (
    <div className="flex flex-col items-start gap-2">
      <ToolCallImageRow
        icon="R"
        iconColor="var(--command-blue)"
        title="Read"
        fileName="dashboard.png"
        meta={['10:00', '320 × 200', '12 KB']}
        openDetailsLabel="Open details for Read"
        images={IMAGES}
        onOpenDetails={() => setOpened('details')}
        onOpenImage={(index) => setOpened(`image ${index + 1}`)}
      />
      <p className="text-xs text-muted-foreground">{opened ? `Opened ${opened}` : 'Nothing opened'}</p>
    </div>
  )
}
