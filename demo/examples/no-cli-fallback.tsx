import { NoCliFallback } from '@hagicode/ui/no-cli-fallback'
import { useState } from 'react'

export default function Example() {
  const [redetecting, setRedetecting] = useState(false)

  return (
    <div className="w-full max-w-lg">
      <NoCliFallback
        installGuides={[{ id: 'claude', label: 'Claude Code', url: 'https://docs.claude.com/en/docs/claude-code' }]}
        redetecting={redetecting}
        onRedetect={() => {
          setRedetecting(true)
          window.setTimeout(() => setRedetecting(false), 1500)
        }}
        onSkip={() => {}}
      />
    </div>
  )
}
