import { useEffect, useState } from 'react'
import { useDocumentVisibility } from '@hagicode/ui/use-document-visibility'

export default function Example() {
  const visible = useDocumentVisibility()
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (!visible) return undefined
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000)
    return () => clearInterval(timer)
  }, [visible])

  return <p className="text-sm tabular-nums">Counted while this page was visible: {seconds}s</p>
}
