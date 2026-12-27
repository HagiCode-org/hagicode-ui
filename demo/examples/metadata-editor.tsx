import { MetadataEditor, type MetadataEntry } from '@hagicode/ui/metadata-editor'
import { useState } from 'react'

export default function Example() {
  const [entries, setEntries] = useState<MetadataEntry[]>([{ key: 'owner', valueKind: 'string', value: 'platform' }])

  return (
    <div className="w-full max-w-md">
      <MetadataEditor entries={entries} errors={{}} suggestions={[{ key: 'github.public', valueKind: 'boolean', value: 'false' }]} onChange={setEntries} />
    </div>
  )
}
