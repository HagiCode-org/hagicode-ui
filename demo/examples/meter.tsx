import { CountUp } from '@hagicode/ui/count-up'
import { Meter, SegmentedMeter } from '@hagicode/ui/meter'

export default function Example() {
  return (
    <div className="grid w-full max-w-sm gap-3">
      <CountUp value={12480} format={(value) => Math.round(value).toLocaleString('en-US')} className="text-2xl font-semibold" />
      <Meter share={0.72} mark={0.55} barClassName="bg-primary" />
      <SegmentedMeter
        segments={[
          { key: 'done', share: 0.5, barClassName: 'bg-primary' },
          { key: 'open', share: 0.3, barClassName: 'bg-primary/50' },
        ]}
      />
    </div>
  )
}
