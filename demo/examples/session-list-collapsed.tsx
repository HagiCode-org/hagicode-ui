import { SessionListCollapsed } from '@hagicode/ui/session-list-collapsed'
import { Bot } from 'lucide-react'
import { useState } from 'react'

export default function Example() {
  const [active, setActive] = useState('a')
  const item = (id: string, title: string, extra: { isRunning?: boolean; isRecentlyCompleted?: boolean }) => ({ id, title, ariaLabel: title, isActive: active === id, icon: <Bot size={20} />, meta: `#${id}`, ...extra })

  return (
    <div className="flex h-64">
      <SessionListCollapsed items={[item('a', 'Add offline search', {}), item('b', 'Fix the upload test', { isRunning: true }), item('c', 'Write release notes', { isRecentlyCompleted: true })]} onExpand={() => {}} onSelect={setActive} />
    </div>
  )
}
