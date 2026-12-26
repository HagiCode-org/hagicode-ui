import { useState } from 'react'
import { TodoList } from '@hagicode/ui/conversation/todo-list'

export default function Example() {
  const [open, setOpen] = useState(true)
  return (
    <div className="w-full max-w-md">
      <TodoList
        variant="card"
        isExpanded={open}
        onToggleExpand={() => setOpen(!open)}
        summary={{ total: 3, completed: 1, runningTask: 'Writing tests' }}
        tasks={[
          { activeForm: 'Reading the code', status: 'completed' },
          { activeForm: 'Writing tests', status: 'in_progress' },
          { activeForm: 'Publishing', status: 'pending' },
        ]}
      />
    </div>
  )
}
