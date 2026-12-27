import { DropletIcon } from '@hagicode/ui/droplet-icon'

export default function Example() {
  return (
    <div className="flex items-center gap-4">
      {[1, 0.6, 0.2, 0].map((level) => (
        <DropletIcon key={level} waterLevel={level} color="var(--status-info)" size={32} ariaLabel={`Level ${level * 100}%`} />
      ))}
      <DropletIcon waterLevel={0.5} color="var(--status-info)" size={32} iconToken="coffee" />
      <DropletIcon waterLevel={0.5} color="var(--status-info)" size={32} isDisabled />
    </div>
  )
}
