import { SagaStatusRow } from '@hagicode/ui/saga-status-row'

export default function Example() {
  return (
    <ul className="flex w-full max-w-sm flex-col gap-1">
      <SagaStatusRow sagaId="ship-login-flow" kind="snapshot" state="running" counts={{ done: 2, total: 5, blocked: 1 }} goal="Ship the login flow with email verification." stale revisionText="Revision 7 · Updated 07:00" onOpenSession={() => {}} />
      <SagaStatusRow sagaId="plan-billing-export" kind="no-snapshot" goal="Plan a CSV export of monthly billing rows…" />
      <SagaStatusRow sagaId="broken-report" kind="error" errorText="Its state file is malformed." />
    </ul>
  )
}
