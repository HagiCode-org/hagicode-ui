import { FolderSelector } from '@hagicode/ui/folder-selector'
import { useState } from 'react'

export default function Example() {
  const [path, setPath] = useState('')

  return <FolderSelector className="w-full max-w-md" value={path} onChange={setPath} />
}
