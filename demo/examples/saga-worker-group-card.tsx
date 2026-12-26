import { useState } from 'react'
import { AgentAvatar } from '@hagicode/ui/agent-avatar'
import { SagaWorkerGroupCard } from '@hagicode/ui/saga-worker-group-card'

export default function Example() {
  const [current, setCurrent] = useState(false)
  return (
    <div className="w-full max-w-sm">
      <SagaWorkerGroupCard
        sagaId="ship-login-flow"
        goal="Ship the login flow with email verification."
        items={{ done: 2, total: 5, blocked: 1 }}
        total={9}
        master={{ bucket: 'waiting', label: 'Orchestrator: Waiting for reply' }}
        buckets={[
          { bucket: 'running', label: 'Running', count: 3 },
          { bucket: 'completed', label: 'Completed', count: 4 },
          { bucket: 'archived', label: 'Archived', count: 2 },
        ]}
        stack={['Claude', 'Codex', 'Gemini']}
        renderAvatar={(name, props) => (
          <span className={props.className} style={{ ...props.style, width: props.size, height: props.size }}>
            <AgentAvatar name={name} />
          </span>
        )}
        projectName="Orbit Notes"
        time="2h"
        isCurrent={current}
        onOpen={() => setCurrent((value) => !value)}
      />
    </div>
  )
}
