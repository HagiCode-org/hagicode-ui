/** Canonical kinds a tool call is presented by. A call with no kind is presented as `other`. */
export type ToolKind = 'shell' | 'read' | 'write' | 'edit' | 'glob' | 'search' | 'fetch' | 'subagent' | 'todo' | 'mcp' | 'other'

/** An image a tool returned, ready for an `<img>`. */
export interface ToolResultImage {
  /** A `data:` URL or any address an `<img>` can draw. */
  src: string
  mediaType: string
  width?: number
  height?: number
  sizeBytes?: number
}

/** Canonical tool input fields, whatever the provider spells them. */
export interface CanonicalToolInputFields {
  path?: string
  command?: string
  pattern?: string
  oldText?: string
  newText?: string
}

/** Canonical fields plus every other key the provider sent, with its value unaltered. */
export type ToolInputFields = CanonicalToolInputFields & Record<string, unknown>

/** Typed result of a tool call: readable text, structured payload and inline images. */
export interface ToolCallOutput {
  text: string
  structured?: unknown
  images: ToolResultImage[]
  truncated?: boolean
  originalLength?: number
}

/**
 * One tool call of an agent. The app normalizes its provider's records into this shape: `kind` picks the
 * presentation, `fields` and `output` carry what the displays read.
 */
export interface ToolCall {
  id: string
  name: string
  input: Record<string, unknown>
  kind?: ToolKind
  /** The provider's own name for the tool, kept apart from `name`. */
  rawName?: string
  /** MCP server identifier, for `mcp` calls. */
  server?: string
  /** Qualified id `mcp__<server>__<tool>` of an MCP call. */
  qualifiedId?: string
  fields?: ToolInputFields
  output?: ToolCallOutput
  status: 'running' | 'completed' | 'failed'
  result?: unknown
  isError?: boolean
  errorMessage?: string
  argumentSummary?: string
  resultSummary?: string
  errorSummary?: string
  resultPayloadPreview?: string
  errorPayloadPreview?: string
  resultPayloadTruncated?: boolean
  errorPayloadTruncated?: boolean
  lifecycleTimestamp?: string
  startTime?: string
  endTime?: string
  /** Label to show instead of the name derived from `name`. */
  displayName?: string
  /** Glyph to show instead of the one of its kind. */
  icon?: string
  /** CSS colour behind that glyph, instead of the one of its kind. */
  color?: string
}
