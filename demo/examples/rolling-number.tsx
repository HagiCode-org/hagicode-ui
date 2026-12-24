import { Button } from '@hagicode/ui/button'
import { RollingNumber } from '@hagicode/ui/rolling-number'
import { useState } from 'react'

export default function Example() {
  const [tokens, setTokens] = useState(12800)
  return (
    <div className="flex items-center gap-4">
      <Button variant="outline" onClick={() => setTokens((value) => value + 48213)}>
        Add tokens
      </Button>
      <RollingNumber value={tokens} format={(value) => Math.round(value).toLocaleString('en-US')} className="text-2xl font-semibold" />
    </div>
  )
}
