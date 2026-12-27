import { Plus, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from './button.js'
import { Input } from './input.js'
import { Label } from './label.js'
import { Switch } from './switch.js'

/** The kinds a value can have. `raw` values are read-only and written back unchanged. */
export type MetadataValueKind = 'string' | 'boolean' | 'number' | 'raw'

export interface MetadataEntry {
  key: string
  valueKind: MetadataValueKind
  value: string
}

export interface MetadataEditorLabels {
  suggestions: string
  emptyTitle: string
  emptyDescription: string
  add: string
  key: string
  value: string
  keyPlaceholder: string
  valuePlaceholder: string
  rawNote: string
  remove: string
}

export const metadataEditorLabels: MetadataEditorLabels = {
  suggestions: 'Suggestions',
  emptyTitle: 'No metadata',
  emptyDescription: 'Add keys and values to describe it.',
  add: 'Add entry',
  key: 'Key',
  value: 'Value',
  keyPlaceholder: 'key',
  valuePlaceholder: 'value',
  rawNote: 'Kept as it is in the file.',
  remove: 'Remove entry',
}

export interface MetadataEditorProps {
  entries: MetadataEntry[]
  /** Messages keyed by field path, for example `metadata[2].key`. */
  errors: Record<string, string>
  disabled?: boolean
  /** Prefix for input ids, so two editors on one page do not share ids. */
  idPrefix?: string
  /** Field path of the entries. */
  fieldPrefix?: string
  /** Keys offered as buttons while they are unused. */
  suggestions?: readonly MetadataEntry[]
  /**
   * Receives the next entries and the error fields that no longer apply to them. An edit clears its own field; adding or
   * removing a row clears every field under the prefix, because row indexes shift.
   */
  onChange: (entries: MetadataEntry[], clearedFields: string[]) => void
  labels?: MetadataEditorLabels
}

/** Edits a list of key and value pairs. */
export function MetadataEditor({ entries, errors, disabled = false, idPrefix = 'metadata', fieldPrefix = 'metadata', suggestions = [], onChange, labels = metadataEditorLabels }: MetadataEditorProps) {
  const keyInputRefs = useRef<Array<HTMLInputElement | null>>([])
  const [focusIndex, setFocusIndex] = useState<number | null>(null)

  useEffect(() => {
    if (focusIndex === null) {
      return
    }

    keyInputRefs.current[focusIndex]?.focus()
    setFocusIndex(null)
  }, [focusIndex, entries.length])

  const keyField = (index: number) => `${fieldPrefix}[${index}].key`
  const valueField = (index: number) => `${fieldPrefix}[${index}].value`
  const errorFields = Object.keys(errors).filter((field) => field.startsWith(`${fieldPrefix}[`))
  const usedKeys = new Set(entries.map((entry) => entry.key.trim()))
  const availableSuggestions = suggestions.filter((suggestion) => !usedKeys.has(suggestion.key))

  const addEntry = (entry: MetadataEntry = { key: '', valueKind: 'string', value: '' }) => {
    const nextEntries = [...entries, { key: entry.key, valueKind: entry.valueKind, value: entry.value }]
    onChange(nextEntries, errorFields)
    setFocusIndex(nextEntries.length - 1)
  }

  const updateEntry = (index: number, patch: Partial<MetadataEntry>, field: string) => {
    onChange(
      entries.map((entry, entryIndex) => (entryIndex === index ? { ...entry, ...patch } : entry)),
      [field],
    )
  }

  const removeEntry = (index: number) => {
    onChange(
      entries.filter((_, entryIndex) => entryIndex !== index),
      errorFields,
    )
  }

  const addButton = (
    <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => addEntry()}>
      <Plus className="h-4 w-4" aria-hidden="true" />
      {labels.add}
    </Button>
  )

  return (
    <div className="space-y-4">
      {availableSuggestions.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">{labels.suggestions}</span>
          {availableSuggestions.map((suggestion) => (
            <Button key={suggestion.key} type="button" variant="outline" size="sm" disabled={disabled} data-testid={`metadata-suggestion-${suggestion.key}`} onClick={() => addEntry(suggestion)}>
              {suggestion.key}
            </Button>
          ))}
        </div>
      ) : null}

      {entries.length === 0 ? (
        <div className="flex flex-col items-start gap-3">
          <div className="space-y-1">
            <p className="text-sm font-medium">{labels.emptyTitle}</p>
            <p className="text-xs text-muted-foreground">{labels.emptyDescription}</p>
          </div>
          {addButton}
        </div>
      ) : (
        <>
          <ul className="divide-y divide-border/70">
            {entries.map((entry, index) => {
              const isRaw = entry.valueKind === 'raw'
              const keyId = `${idPrefix}-key-${index}`
              const valueId = `${idPrefix}-value-${index}`
              const keyError = errors[keyField(index)]
              const valueError = errors[valueField(index)]

              return (
                <li key={index} className="flex-col py-3 first:pt-0 last:pb-0 grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto] items-start gap-3">
                  <div className="min-w-0 space-y-1">
                    <Label htmlFor={keyId} className="sr-only">
                      {labels.key}
                    </Label>
                    <Input
                      id={keyId}
                      ref={(element: HTMLInputElement | null) => {
                        keyInputRefs.current[index] = element
                      }}
                      value={entry.key}
                      readOnly={isRaw}
                      placeholder={labels.keyPlaceholder}
                      aria-invalid={keyError ? true : undefined}
                      onChange={(event) => updateEntry(index, { key: event.target.value }, keyField(index))}
                      disabled={disabled}
                    />
                    {keyError ? <p className="text-xs text-destructive">{keyError}</p> : null}
                  </div>

                  <div className="min-w-0 space-y-1">
                    <Label htmlFor={entry.valueKind === 'boolean' ? undefined : valueId} className="sr-only">
                      {labels.value}
                    </Label>
                    {entry.valueKind === 'boolean' ? (
                      <label htmlFor={valueId} className="flex cursor-pointer items-center gap-3 min-h-9">
                        <Switch
                          id={valueId}
                          aria-label={entry.key.trim() || labels.key}
                          checked={entry.value === 'true'}
                          onCheckedChange={(checked) => updateEntry(index, { value: checked ? 'true' : 'false' }, valueField(index))}
                          disabled={disabled}
                        />
                        <span className="text-sm text-muted-foreground">{entry.value === 'true' ? 'true' : 'false'}</span>
                      </label>
                    ) : isRaw ? (
                      <div className="space-y-1">
                        <p className="break-all font-mono text-xs text-muted-foreground">{entry.value}</p>
                        <p className="text-xs text-muted-foreground">{labels.rawNote}</p>
                      </div>
                    ) : (
                      <Input
                        id={valueId}
                        value={entry.value}
                        placeholder={labels.valuePlaceholder}
                        aria-invalid={valueError ? true : undefined}
                        onChange={(event) => updateEntry(index, { value: event.target.value }, valueField(index))}
                        disabled={disabled}
                      />
                    )}
                    {valueError ? <p className="text-xs text-destructive">{valueError}</p> : null}
                  </div>

                  <div className="flex justify-end pt-0">
                    <Button type="button" variant="ghost" size="icon" aria-label={labels.remove} disabled={disabled} onClick={() => removeEntry(index)}>
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>

          <div>{addButton}</div>
        </>
      )}
    </div>
  )
}
