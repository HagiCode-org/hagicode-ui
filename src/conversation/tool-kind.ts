import type { CanonicalToolInputFields, ToolCall, ToolKind } from './tool-types.js'

/**
 * Renderer chosen for a kind. The router maps each id to its component, so this module needs no React imports.
 * `generic` is the fallback for kinds with no specialized presentation yet.
 */
export type ToolRendererId = 'shell' | 'read' | 'write' | 'edit' | 'search' | 'glob' | 'subagent' | 'generic'

export interface ToolKindPresentation {
  renderer: ToolRendererId
  icon: string
  color: string
  /** Short argument summary taken from the canonical fields; undefined when the kind has none. */
  summarizeArguments: (fields: CanonicalToolInputFields) => string | undefined
}

const NEUTRAL_COLOR = 'var(--muted-foreground)'

/**
 * Kind to presentation (D9). The colors and icons of the seven Claude tools are unchanged; `fetch`, `todo`, `mcp`
 * and `other` use the generic renderer with their own icon and color.
 */
export const TOOL_KIND_REGISTRY: Readonly<Record<ToolKind, ToolKindPresentation>> = {
  shell: {
    renderer: 'shell',
    icon: '💻',
    color: 'var(--fx-tool-shell)',
    summarizeArguments: (fields) => fields.command,
  },
  read: {
    renderer: 'read',
    icon: '📖',
    color: 'var(--fx-tool-read)',
    summarizeArguments: (fields) => fields.path,
  },
  write: {
    renderer: 'write',
    icon: '✏️',
    color: 'var(--fx-tool-write)',
    summarizeArguments: (fields) => fields.path,
  },
  edit: {
    renderer: 'edit',
    icon: '📝',
    color: 'var(--fx-tool-edit)',
    summarizeArguments: (fields) => fields.path,
  },
  glob: {
    renderer: 'glob',
    icon: '🔍',
    color: 'var(--fx-tool-glob)',
    summarizeArguments: (fields) => fields.pattern,
  },
  search: {
    renderer: 'search',
    icon: '🔎',
    color: 'var(--fx-tool-search)',
    summarizeArguments: (fields) => fields.pattern,
  },
  fetch: {
    renderer: 'generic',
    icon: '📥',
    color: 'var(--fx-tool-fetch)',
    summarizeArguments: () => undefined,
  },
  subagent: {
    renderer: 'subagent',
    icon: '🎯',
    color: 'var(--fx-tool-subagent)',
    summarizeArguments: () => undefined,
  },
  todo: {
    renderer: 'generic',
    icon: '✓',
    color: 'var(--fx-tool-todo)',
    summarizeArguments: () => undefined,
  },
  mcp: {
    renderer: 'generic',
    icon: '🔌',
    color: NEUTRAL_COLOR,
    summarizeArguments: () => undefined,
  },
  other: {
    renderer: 'generic',
    icon: '⚙️',
    color: NEUTRAL_COLOR,
    summarizeArguments: () => undefined,
  },
}

export function getToolKindPresentation(kind: ToolKind): ToolKindPresentation {
  return TOOL_KIND_REGISTRY[kind]
}

/**
 * Standard MCP actions with a presentation of a known kind, keyed by qualified id (`mcp__<server>__<tool>`).
 * A registered action keeps kind `mcp` and its server label, and renders with the presentation of the kind listed
 * here. Add an entry only with a fixture that shows the action's output reads well in that presentation.
 *
 * Example: shadcn `view_items_in_registries` returns component source, so it is presented as a read.
 */
export const MCP_STANDARD_ACTIONS: Readonly<Partial<Record<string, ToolKind>>> = {
  mcp__shadcn__view_items_in_registries: 'read',
}

/** Qualified id of a tool: `mcp__<server>__<tool>` for MCP calls, otherwise its name. */
export function getToolQualifiedId(tool: Pick<ToolCall, 'name' | 'rawName' | 'server' | 'qualifiedId'>): string {
  if (tool.qualifiedId !== undefined) return tool.qualifiedId
  if (tool.server === undefined || tool.name.startsWith('mcp__')) return tool.name
  return `mcp__${tool.server}__${tool.rawName ?? tool.name}`
}

/** Kind whose presentation applies: the normalized kind, or the kind of a registered standard MCP action. */
export function getPresentationKind(tool: Pick<ToolCall, 'name' | 'input' | 'kind' | 'server' | 'rawName' | 'qualifiedId'>): ToolKind {
  const kind = tool.kind ?? 'other'
  if (kind !== 'mcp') {
    return kind
  }
  return MCP_STANDARD_ACTIONS[getToolQualifiedId(tool)] ?? kind
}

/**
 * Per-name renderer overrides, keyed by legacy name or qualified id, consulted before the kind's renderer. The kind
 * of the call is unchanged (`WebSearch` stays `search`, per D3); only the presentation is pinned, so the call keeps
 * the generic presentation it had before the kind registry. Reason: the Grep parser reads any non-grep text as
 * `unknown` file rows, and web search output is plain text.
 */
export const NAME_RENDERER_OVERRIDES: Readonly<Record<string, ToolRendererId>> = {
  WebSearch: 'generic',
}

/** Renderer of a tool: a per-name override when one exists, otherwise the renderer of its presentation kind. */
export function getToolRendererId(tool: Pick<ToolCall, 'name' | 'input' | 'kind' | 'server' | 'rawName' | 'qualifiedId'>): ToolRendererId {
  const qualifiedId = getToolQualifiedId(tool)
  for (const key of [qualifiedId, tool.name]) {
    if (Object.prototype.hasOwnProperty.call(NAME_RENDERER_OVERRIDES, key)) {
      return NAME_RENDERER_OVERRIDES[key]!
    }
  }
  return getToolKindPresentation(getPresentationKind(tool)).renderer
}
