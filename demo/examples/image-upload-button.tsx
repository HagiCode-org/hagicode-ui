import { ImageUploadButton } from '@hagicode/ui/image-upload-button'
import { useState } from 'react'

export default function Example() {
  const [names, setNames] = useState('')

  return (
    <div className="flex flex-col items-start gap-2">
      <ImageUploadButton onSelectFiles={(files) => setNames(files.map((file) => file.name).join(', '))} />
      <p className="text-xs text-muted-foreground">{names || 'Nothing picked yet'}</p>
    </div>
  )
}
