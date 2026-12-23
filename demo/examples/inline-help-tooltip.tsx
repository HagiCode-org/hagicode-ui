import { InlineHelpTooltip } from '@hagicode/ui/inline-help-tooltip'

export default function Example() {
  return (
    <span className="flex items-center gap-1 text-sm">
      Context window
      <InlineHelpTooltip label="About the context window" content="The amount of text the model can read at once." />
    </span>
  )
}
