import type { ToolLifecycleStatus } from './tool-status-config.js'

type ToolStatusSignals = {
  status?: unknown
  rawStatus?: unknown
  isError?: unknown
  errorMessage?: unknown
  errorSummary?: unknown
}

function hasNonEmptyText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

const CANONICAL_LIFECYCLE_STATUSES: readonly ToolLifecycleStatus[] = ['running', 'completed', 'failed']

/**
 * The canonical lifecycle status of a value, or undefined. Only `running`, `completed` and `failed` count (trimmed and
 * case-insensitive). Synonyms such as `in_progress` or `success` are not statuses: the backend emits only canonical
 * values, and a value outside the set is treated as absent so the observed lifecycle decides.
 */
export function normalizeToolLifecycleStatus(rawStatus: unknown): ToolLifecycleStatus | undefined {
  if (typeof rawStatus !== 'string') {
    return undefined
  }

  const normalized = rawStatus.trim().toLowerCase()
  return CANONICAL_LIFECYCLE_STATUSES.find((status) => status === normalized)
}

export function extractExplicitErrorMessageFromPayload(payload: unknown): string | undefined {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return undefined
  }

  const record = payload as Record<string, unknown>

  for (const key of ['errorMessage', 'error_message', 'error', 'failureReason']) {
    if (hasNonEmptyText(record[key])) {
      return record[key].trim()
    }
  }

  const nestedToolUseResult = record.ToolUseResult
  if (nestedToolUseResult && typeof nestedToolUseResult === 'object' && !Array.isArray(nestedToolUseResult)) {
    return extractExplicitErrorMessageFromPayload(nestedToolUseResult)
  }

  return undefined
}

export function hasExplicitToolCallError(signals: ToolStatusSignals): boolean {
  return normalizeToolLifecycleStatus(signals.rawStatus ?? signals.status) === 'failed' || signals.isError === true
}

export function resolveToolLifecycleStatus(signals: ToolStatusSignals, fallbackStatus: ToolLifecycleStatus): ToolLifecycleStatus {
  const normalizedStatus = normalizeToolLifecycleStatus(signals.rawStatus ?? signals.status)
  if (normalizedStatus === 'failed') {
    return 'failed'
  }

  if (hasExplicitToolCallError(signals)) {
    return 'failed'
  }

  if (normalizedStatus === 'running' || normalizedStatus === 'completed') {
    return normalizedStatus
  }

  return fallbackStatus
}

export function resolveToolCallStatus(tool: ToolStatusSignals, fallbackStatus: ToolLifecycleStatus = 'completed'): ToolLifecycleStatus {
  return resolveToolLifecycleStatus(tool, fallbackStatus)
}

export function hasToolCallError(tool: ToolStatusSignals): boolean {
  return resolveToolCallStatus(tool) === 'failed'
}
