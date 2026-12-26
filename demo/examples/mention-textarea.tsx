import { useState } from 'react'
import { MentionTextarea, type MentionPickerProps } from '@hagicode/ui/mention-textarea'
import { Button } from '@hagicode/ui/button'

const FILES = ['README.md', 'package.json', 'src/index.ts']

// The app's picker: it lists what can be mentioned and hands the chosen token back.
function Picker({ open, query, onSelect, onClose }: MentionPickerProps) {
  if (!open) return null

  return (
    <div className="mt-1 flex flex-wrap gap-1 rounded-lg border bg-popover p-1" onKeyDown={(event) => event.key === 'Escape' && onClose('escape')}>
      {FILES.filter((file) => file.toLowerCase().includes(query.toLowerCase())).map((file) => (
        <Button key={file} size="xs" variant="ghost" onClick={() => onSelect({ id: `${file}-${Date.now()}`, displayValue: file })}>
          {file}
        </Button>
      ))}
    </div>
  )
}

export default function Example() {
  const [value, setValue] = useState('')

  return (
    <div className="w-full max-w-sm">
      <MentionTextarea value={value} onChange={setValue} placeholder="Type @ to mention a file" renderPicker={(picker) => <Picker {...picker} />} />
    </div>
  )
}
