import { formatCompactRecency, formatFullDate, formatRelativeTime, formatSmartTimestamp } from '@hagicode/ui/timestamp'

const threeHoursAgo = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()

export default function Example() {
  const rows = [
    ['formatRelativeTime', formatRelativeTime(threeHoursAgo, 'en')],
    ['narrow', formatRelativeTime(threeHoursAgo, 'en', { style: 'narrow' })],
    ['formatCompactRecency', formatCompactRecency(threeHoursAgo, 'en')],
    ['formatFullDate', formatFullDate(threeHoursAgo, 'en')],
    ['formatSmartTimestamp', formatSmartTimestamp(threeHoursAgo)?.display],
  ]
  return (
    <dl className="grid grid-cols-[auto_auto] gap-x-4 gap-y-1 text-sm">
      {rows.map(([name, value]) => (
        <div key={name} className="contents">
          <dt className="text-muted-foreground">{name}</dt>
          <dd className="tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
