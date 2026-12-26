import { TabErrorFallback } from '@hagicode/ui/tab-error-fallback'
import { Bell } from 'lucide-react'

export default function Example() {
  return <TabErrorFallback tabIcon={Bell} message="Notifications could not be shown." details="Error: missing settings" onRetry={() => {}} />
}
