import { ROOMY_DENSITY_QUERY, useRoomyDensity } from '@hagicode/ui/use-roomy-density'

export default function Example() {
  const roomy = useRoomyDensity()
  return (
    <p className="text-sm">
      <code>{ROOMY_DENSITY_QUERY}</code>: <span className="font-medium">{roomy ? 'roomy' : 'compact'}</span>
    </p>
  )
}
