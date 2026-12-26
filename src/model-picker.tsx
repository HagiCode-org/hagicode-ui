import { Input } from './input.js'
import { RadioGroup, RadioGroupItem } from './radio-group.js'
import { SearchInput } from './search-input.js'
import { cn } from './utils.js'

const CUSTOM_RADIO_VALUE = '__custom__'

export type ModelPickerMode = 'existing' | 'custom'

/** One model: `value` is what is sent, `name` is shown under it when it says something else. */
export type ModelPickerOption = { id: string; name: string; value: string }

export type ModelPickerLabels = {
  title: string
  /** Shown instead of the list while there is no CLI to list models for. */
  selectCliFirst: string
  search: string
  searchPlaceholder: string
  searchEmpty: string
  customTitle: string
  customPlaceholder: string
  customHint: string
}

const LABELS: ModelPickerLabels = {
  title: 'Choose your primary model',
  selectCliFirst: 'Choose a detected CLI first. The model list then narrows to it.',
  search: 'Search models',
  searchPlaceholder: 'Search by name or model ID',
  searchEmpty: 'No compatible models match your search.',
  customTitle: 'Enter a custom model',
  customPlaceholder: 'For example: gpt-5.5, glm-5.1, claude-opus-4-7',
  customHint: 'When you create the agent, a matching model template is reused or created.',
}

/**
 * A searchable model list plus a custom model field, as one radio group. Each option is labelled through `htmlFor`
 * only; the label has no click handler of its own, so one click selects once. The inputs have fixed ids, so a page
 * holds one of these.
 */
export function ModelPicker({
  cliSelected,
  models,
  filteredModels,
  mode,
  selectedModelId,
  query,
  customModel,
  onModeChange,
  onModelSelect,
  onQueryChange,
  onCustomChange,
  labels,
}: {
  cliSelected: boolean
  /** Every model of the CLI. With none, the search is disabled. */
  models: readonly ModelPickerOption[]
  /** The models the query matches. */
  filteredModels: readonly ModelPickerOption[]
  mode: ModelPickerMode
  selectedModelId: string
  query: string
  customModel: string
  onModeChange: (mode: ModelPickerMode) => void
  onModelSelect: (modelId: string) => void
  onQueryChange: (query: string) => void
  onCustomChange: (value: string) => void
  labels?: Partial<ModelPickerLabels>
}) {
  const text = { ...LABELS, ...labels }
  const groupLabel = text.title

  if (!cliSelected) {
    return (
      <div data-slot="hagicoder-model-picker" className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">{groupLabel}</h3>
        <p className="rounded-xl border border-dashed border-border/70 px-3 py-4 text-center text-xs text-muted-foreground">{text.selectCliFirst}</p>
      </div>
    )
  }

  return (
    <div data-slot="hagicoder-model-picker" className="space-y-3">
      <h3 className="text-sm font-semibold text-foreground">{groupLabel}</h3>

      <SearchInput
        density="default"
        iconSize="md"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder={text.searchPlaceholder}
        aria-label={text.search}
        disabled={models.length === 0}
        inputClassName="h-10"
      />

      <RadioGroup
        value={mode === 'custom' ? CUSTOM_RADIO_VALUE : selectedModelId}
        onValueChange={(value) => {
          if (value === CUSTOM_RADIO_VALUE) {
            onModeChange('custom')
            return
          }

          onModelSelect(value)
        }}
        aria-label={groupLabel}
        className="gap-2"
      >
        <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
          {filteredModels.map((item) => {
            const modelValue = item.value
            const inputId = `wizard-hagicoder-model-${item.id}`
            const selected = mode === 'existing' && selectedModelId === item.id
            return (
              <div
                key={item.id}
                className={cn(
                  'flex items-start gap-3 rounded-xl border px-3 py-3 transition-colors',
                  selected ? 'border-primary/50 bg-primary/10' : 'border-border/70 bg-background hover:bg-muted/60',
                )}
              >
                <RadioGroupItem id={inputId} value={item.id} className="mt-0.5 shrink-0" />
                <label htmlFor={inputId} className="min-w-0 flex-1 cursor-pointer">
                  <span className="block break-all text-sm font-medium text-foreground">{modelValue}</span>
                  {item.name !== modelValue ? <span className="mt-1 block text-xs text-muted-foreground">{item.name}</span> : null}
                </label>
              </div>
            )
          })}
          {filteredModels.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border/70 px-3 py-4 text-center text-xs text-muted-foreground">{text.searchEmpty}</p>
          ) : null}
        </div>

        <div className={cn('flex flex-row items-center gap-2 rounded-xl border px-3 py-3', mode === 'custom' ? 'border-primary/50 bg-primary/10' : 'border-border/70 bg-background')}>
          <div className="flex shrink-0 items-center gap-3">
            <RadioGroupItem id="wizard-hagicoder-model-custom" value={CUSTOM_RADIO_VALUE} className="shrink-0" />
            <label htmlFor="wizard-hagicoder-model-custom" className="cursor-pointer text-sm font-medium text-foreground">
              {text.customTitle}
            </label>
          </div>
          <Input
            id="wizard-hagicoder-model"
            value={customModel}
            onChange={(event) => onCustomChange(event.target.value)}
            placeholder={text.customPlaceholder}
            aria-label={text.customTitle}
            className="h-10 min-w-0 flex-1 font-mono text-sm"
          />
        </div>
      </RadioGroup>
      <p className="text-xs leading-5 text-muted-foreground">{text.customHint}</p>
    </div>
  )
}
