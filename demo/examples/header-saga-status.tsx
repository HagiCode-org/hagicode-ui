import { HeaderSagaStatus } from '@hagicode/ui/header-saga-status'
import { SagaStatusRow } from '@hagicode/ui/saga-status-row'

const groups = [
  {
    projectId: 'orbit',
    projectName: 'Orbit Notes',
    entries: [
      { key: 'ship-login-flow', group: 'running', state: 'running' as const, counts: { done: 2, total: 5, blocked: 1 } },
      { key: 'tidy-settings', group: 'paused', state: 'paused' as const, counts: { done: 3, total: 4, blocked: 0 } },
    ],
  },
]

export default function Example() {
  return (
    <HeaderSagaStatus
      count={2}
      badgeText="2"
      groups={groups}
      onRefresh={() => {}}
      renderEntry={(entry, _group, close) => <SagaStatusRow sagaId={entry.key} kind="snapshot" state={entry.state} counts={entry.counts} density="compact" onChoose={close} />}
    />
  )
}
