import { ConnectionTestPanel, type ConnectionTestStatus } from '@hagicode/ui/connection-test-panel'
import { useEffect, useState } from 'react'

export default function Example() {
  const [status, setStatus] = useState<ConnectionTestStatus>('idle')
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (status !== 'running') return undefined
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000)
    return () => window.clearInterval(timer)
  }, [status])

  useEffect(() => {
    if (status === 'running' && seconds >= 3) setStatus('success')
  }, [seconds, status])

  return (
    <div className="w-full max-w-lg">
      <ConnectionTestPanel
        status={status}
        elapsedSeconds={seconds}
        progress={seconds / 30}
        probeLimitSeconds={30}
        checkedModel="opus"
        reason={null}
        canRun
        onRun={() => {
          setSeconds(0)
          setStatus('running')
        }}
        onCancel={() => setStatus('idle')}
      />
    </div>
  )
}
