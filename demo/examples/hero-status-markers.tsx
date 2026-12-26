import { HeroStatusMarkers } from '@hagicode/ui/hero-status-markers'

export default function Example() {
  return (
    <div className="relative h-16 w-48 rounded-xl border border-border/70 bg-background">
      <HeroStatusMarkers
        markers={[
          { kind: 'default', label: 'The default hero', testId: 'demo-default' },
          { kind: 'quick-submit', label: 'Ctrl+Enter starts with this hero', testId: 'demo-quick' },
        ]}
      />
    </div>
  )
}
