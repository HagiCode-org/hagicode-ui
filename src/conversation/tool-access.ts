import { getPresentationKind, getToolKindPresentation } from './tool-kind.js'
import type { ToolCall, ToolCallOutput, ToolInputFields, ToolKind } from './tool-types.js'

export function getToolFields(tool: Pick<ToolCall, 'input' | 'fields'>): ToolInputFields {
  return tool.fields ?? (tool.input as ToolInputFields)
}

/** The typed output of a call, or one read from `result` when the app gave none. */
export function getToolOutput(tool: Pick<ToolCall, 'result' | 'output'>): ToolCallOutput | undefined {
  if (tool.output) return tool.output
  const { result } = tool
  if (result === undefined || result === null) return undefined
  if (typeof result === 'string') return { text: result, images: [] }
  return { text: JSON.stringify(result, null, 2) ?? '', structured: result, images: [] }
}

export function getToolKind(tool: Pick<ToolCall, 'kind'>): ToolKind {
  return tool.kind ?? 'other'
}

/** What a renderer parses: the structured payload when there is one, otherwise the text. */
export function getToolParseSource(tool: Pick<ToolCall, 'result' | 'output'>): unknown {
  const output = getToolOutput(tool)
  return output?.structured ?? output?.text
}

export function getToolResultText(tool: Pick<ToolCall, 'result' | 'output'>): string {
  return getToolOutput(tool)?.text ?? ''
}

/** The error text of a failed call: its error message, then its error summary, then its result text. */
export function getToolErrorText(tool: Pick<ToolCall, 'result' | 'output' | 'errorMessage' | 'errorSummary'>): string {
  return tool.errorMessage || tool.errorSummary || getToolResultText(tool)
}

/** An MCP call reads as its tool part. */
export function getToolDisplayName(tool: Pick<ToolCall, 'name' | 'displayName'>): string {
  return tool.displayName ?? (/^mcp__.+?__(.+)$/.exec(tool.name)?.[1] ?? tool.name)
}

export const getToolIcon = (tool: ToolCall): string => tool.icon ?? getToolKindPresentation(getPresentationKind(tool)).icon

export const getToolColor = (tool: ToolCall): string => tool.color ?? getToolKindPresentation(getPresentationKind(tool)).color

/** The last segment of the path a call acted on. */
export function getToolInputFileName(fields: ToolInputFields): string | undefined {
  return fields.path?.split(/[\\/]/).filter(Boolean).pop()
}
