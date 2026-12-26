import { RepositoryIcon } from '@hagicode/ui/repository-icon'
import { Boxes, Globe, Terminal } from 'lucide-react'

const image = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="14" fill="#2b6f8f"/><circle cx="32" cy="32" r="16" fill="#cfe8f3"/></svg>')}`

export default function Example() {
  return (
    <div className="flex items-center gap-3">
      <RepositoryIcon label="web" glyph={Globe} glyphColor="color-mix(in oklab, var(--primary) 70%, var(--foreground))" />
      <RepositoryIcon label="cli" glyph={Terminal} />
      <RepositoryIcon label="docs" text="📚" />
      <RepositoryIcon label="site" imageUrl={image} glyph={Boxes} />
      {/* The glyph stands in once an image has failed. */}
      <RepositoryIcon label="libs" imageUrl="data:image/png;base64,broken" glyph={Boxes} />
    </div>
  )
}
