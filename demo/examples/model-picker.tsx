import { ModelPicker, type ModelPickerMode } from '@hagicode/ui/model-picker'
import { useState } from 'react'

const models = [
  { id: 'opus', name: 'Opus', value: 'claude-opus' },
  { id: 'sonnet', name: 'Sonnet', value: 'claude-sonnet' },
]

export default function Example() {
  const [mode, setMode] = useState<ModelPickerMode>('existing')
  const [selected, setSelected] = useState('opus')
  const [query, setQuery] = useState('')
  const [custom, setCustom] = useState('')

  return (
    <div className="w-full max-w-lg">
      <ModelPicker
        cliSelected
        models={models}
        filteredModels={models.filter((model) => model.value.includes(query.trim().toLowerCase()))}
        mode={mode}
        selectedModelId={selected}
        query={query}
        customModel={custom}
        onModeChange={setMode}
        onModelSelect={(id) => {
          setMode('existing')
          setSelected(id)
        }}
        onQueryChange={setQuery}
        onCustomChange={(value) => {
          setMode('custom')
          setCustom(value)
        }}
      />
    </div>
  )
}
