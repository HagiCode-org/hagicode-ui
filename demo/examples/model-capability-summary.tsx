import { ModelCapabilitySummary } from '@hagicode/ui/model-capability-summary'

export default function Example() {
  return (
    <div className="w-full max-w-xs">
      <ModelCapabilitySummary known={['Image input', 'Tool calling', 'Context 200K']} full="Image input: supported · Tool calling: supported · Reasoning: unknown · Context: 200000" />
    </div>
  )
}
