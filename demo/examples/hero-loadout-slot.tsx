import { HeroLoadoutSlot } from '@hagicode/ui/hero-loadout-slot'
import { KitSlotMeter } from '@hagicode/ui/kit-parts'
import { Tabs } from '@hagicode/ui/tabs'
import { Cpu, Sparkles, SquareTerminal } from 'lucide-react'
import { Tabs as TabsPrimitive } from 'radix-ui'
import { useState, type CSSProperties } from 'react'

const models = ['Opus', 'Sonnet', 'Haiku']

export default function Example() {
  const [model, setModel] = useState(0)

  return (
    <div className="w-full max-w-2xl space-y-6" style={{ containerName: 'hero-loadout', containerType: 'inline-size' }}>
      <Tabs defaultValue="model">
        <TabsPrimitive.List className="hero-equipment-rail grid w-full grid-cols-3 gap-3 p-4" style={{ '--rail-pad': '1rem' } as CSSProperties}>
          <HeroLoadoutSlot slot="cli" label="Engine" summary="Claude Code" status="ready" statusLabel="Ready" equippedId="claude" icon={<SquareTerminal size={22} />} />
          <HeroLoadoutSlot slot="model" label="Model" summary={models[model]!} status="ready" statusLabel="Ready" equippedId={models[model]!} icon={<Cpu size={22} />} />
          <HeroLoadoutSlot slot="kits" label="Kits" summary="None" status="empty" statusLabel="Empty" equippedId="" icon={<Sparkles size={22} />} meter={<KitSlotMeter used={2} compact />} />
        </TabsPrimitive.List>
      </Tabs>
      <button type="button" className="text-sm underline underline-offset-4" onClick={() => setModel((value) => (value + 1) % models.length)}>
        Swap the model
      </button>
    </div>
  )
}
