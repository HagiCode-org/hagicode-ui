import { QuotaNotificationCard } from '@hagicode/ui/conversation/quota-notification-card'

export default function Example() {
  return (
    <div className="w-full max-w-md">
      <QuotaNotificationCard
        quotaState={{ state: 'Warning', profileId: 'standard', pendingNotification: { kind: 'warning', message: '', remainingPercent: 18, resetAtUtc: '2026-12-01T15:00:00Z' } }}
        profiles={[
          { id: 'standard', name: 'Standard' },
          { id: 'priority', name: 'Priority' },
          { id: 'unlimited', name: 'Unlimited' },
        ]}
      />
    </div>
  )
}
