import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from '@hagicode/ui/combobox'

const agents = ['Claude Code', 'Codex', 'Copilot', 'OpenCode']

export default function Example() {
  return (
    <Combobox items={agents}>
      <ComboboxInput placeholder="Pick an agent" triggerLabel="Show agents" className="max-w-xs" />
      <ComboboxContent>
        <ComboboxEmpty>No agent found.</ComboboxEmpty>
        <ComboboxList>
          {(agent: string) => (
            <ComboboxItem key={agent} value={agent}>
              {agent}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
