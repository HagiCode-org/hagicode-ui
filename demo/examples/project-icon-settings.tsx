import { ProjectIconSettings } from '@hagicode/ui/project-icon-settings'
import { useState } from 'react'

const modes = [
  { value: 'text', label: 'Initials', id: 'demo-text-mode' },
  { value: 'image', label: 'Image', id: 'demo-image-mode' },
]

export default function Example() {
  const [mode, setMode] = useState('text')

  return (
    <ProjectIconSettings
      className="w-full max-w-md"
      modeLabel="Icon"
      modes={modes}
      mode={mode}
      onModeChange={setMode}
      previewLabel="Preview"
      preview={<span className="flex size-16 items-center justify-center rounded-full border bg-muted text-lg font-semibold">ON</span>}
      detail={mode === 'text' ? { summary: 'The project’s initials', actions: [{ label: 'Choose image', onClick: () => setMode('image') }] } : { hint: 'PNG, JPEG or WebP.', actions: [{ label: 'Remove image', onClick: () => setMode('text') }] }}
    />
  )
}
