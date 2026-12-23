import { Badge } from '@hagicode/ui/badge'

const VARIANTS = ['default', 'secondary', 'neutral', 'outline', 'info', 'success', 'warning', 'destructive'] as const

export default function BadgeExample() {
  return (
    <div className="flex flex-wrap gap-2">
      {VARIANTS.map((variant) => (
        <Badge key={variant} variant={variant}>
          {variant}
        </Badge>
      ))}
    </div>
  )
}
