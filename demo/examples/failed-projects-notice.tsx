import { FailedProjectsNotice } from '@hagicode/ui/failed-projects-notice'
import { useState } from 'react'

export default function Example() {
  const [retrying, setRetrying] = useState(false)

  return (
    <div className="w-full max-w-md">
      <FailedProjectsNotice
        projects={[{ name: 'orbit-notes' }, { name: 'ledger-api' }]}
        isRetrying={retrying}
        onRetry={() => {
          setRetrying(true)
          setTimeout(() => setRetrying(false), 1200)
        }}
      />
    </div>
  )
}
