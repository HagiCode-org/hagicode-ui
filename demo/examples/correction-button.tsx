import { CorrectionButton } from '@hagicode/ui/correction-button'

export default function Example() {
  return (
    <div className="flex items-center gap-3">
      <CorrectionButton tone="normal" />
      <CorrectionButton tone="warning" />
      <CorrectionButton tone="repair" />
      <CorrectionButton tone="warning" disabled />
    </div>
  )
}
