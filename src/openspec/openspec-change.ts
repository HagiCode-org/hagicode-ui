/**
 * The OpenSpec 2.x change data both OpenSpec pages show: `.openspec.yaml` metadata, the artifact list from
 * `openspec status` (or its file-based fallback) and task progress with its warnings. The session snapshot arrives as
 * loose JSON and the history API as generated proto messages; the `normalize*` and `from*` helpers turn both into these
 * shapes and drop anything malformed, so an older backend that sends none of these fields just shows nothing new.
 */

/** Where the artifact list or task counts came from: the OpenSpec CLI, or the change's files when the CLI did not answer. */
export type OpenSpecArtifactSource = 'CLI' | 'FILES'

/** Warning code: a tracked task file exists but holds no checkbox, so the change has zero tasks. */
export const OPEN_SPEC_ZERO_TASKS_WARNING = 'zero-tasks'

/** The `.openspec.yaml` key that links a change to the HagiCode session that created it. */
export const OPEN_SPEC_SESSION_KEY = 'x-hagicode-session'

export interface OpenSpecArtifact {
  id: string
  /** The artifact's path pattern relative to the change folder, such as `tasks.md` or `specs/**\/*.md`. */
  outputPath: string
  /** `done`, `ready`, `blocked`, `missing` or `skipped`; other values from a newer CLI are shown as they come. */
  status: string
  requires: string[]
  missingDeps: string[]
  /** Existing files of the artifact, relative to the change folder. */
  existingPaths: string[]
}

export interface OpenSpecChangeMetadata {
  schema?: string
  preset?: string
  created?: string
  goal?: string
  affectedAreas: string[]
  skipSpecs?: boolean
  retireCapabilities?: boolean
  /** Lower-case `x-` keys, such as `x-hagicode-session`. */
  extensions: Record<string, string>
}

export interface OpenSpecChangeTaskProgress {
  completed: number
  total: number
  remaining: number
  source?: OpenSpecArtifactSource
  warnings: string[]
}

/** Everything the shared metadata panel and artifact list need for one change. */
export interface OpenSpecChangeDetails {
  metadata?: OpenSpecChangeMetadata
  artifacts: OpenSpecArtifact[]
  artifactSource?: OpenSpecArtifactSource
  taskProgress?: OpenSpecChangeTaskProgress
}

const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === 'object' && !Array.isArray(value)

const optionalString = (value: unknown): string | undefined => (typeof value === 'string' && value.length > 0 ? value : undefined)

const optionalBoolean = (value: unknown): boolean | undefined => (typeof value === 'boolean' ? value : undefined)

const stringList = (value: unknown): string[] => (Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string' && item.length > 0) : [])

const isCount = (value: unknown): value is number => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0

/** `CLI` or `FILES`; anything else (including an empty proto default) is unknown. */
export function normalizeArtifactSource(value: unknown): OpenSpecArtifactSource | undefined {
  return value === 'CLI' || value === 'FILES' ? value : undefined
}

export function normalizeOpenSpecArtifacts(value: unknown): OpenSpecArtifact[] {
  if (!Array.isArray(value)) {
    return []
  }

  return value.flatMap((item) => {
    if (!isRecord(item) || typeof item.id !== 'string' || item.id.length === 0) {
      return []
    }
    return [
      {
        id: item.id,
        outputPath: typeof item.outputPath === 'string' ? item.outputPath : '',
        status: typeof item.status === 'string' ? item.status : '',
        requires: stringList(item.requires),
        missingDeps: stringList(item.missingDeps),
        existingPaths: stringList(item.existingPaths),
      },
    ]
  })
}

export function normalizeOpenSpecChangeMetadata(value: unknown): OpenSpecChangeMetadata | undefined {
  if (!isRecord(value)) {
    return undefined
  }

  const extensions: Record<string, string> = {}
  if (isRecord(value.extensions)) {
    for (const [key, entry] of Object.entries(value.extensions)) {
      if (typeof entry === 'string') {
        extensions[key] = entry
      }
    }
  }

  return {
    schema: optionalString(value.schema),
    preset: optionalString(value.preset),
    created: optionalString(value.created),
    goal: optionalString(value.goal),
    affectedAreas: stringList(value.affectedAreas),
    skipSpecs: optionalBoolean(value.skipSpecs),
    retireCapabilities: optionalBoolean(value.retireCapabilities),
    extensions,
  }
}

/**
 * Change-level task progress. `remaining` falls back to `total - completed` for a backend that does not send it; malformed
 * counts make the progress unavailable rather than wrong.
 */
export function normalizeOpenSpecChangeTaskProgress(value: unknown): OpenSpecChangeTaskProgress | undefined {
  if (!isRecord(value) || !isCount(value.completed) || !isCount(value.total) || value.completed > value.total) {
    return undefined
  }

  return {
    completed: value.completed,
    total: value.total,
    remaining: isCount(value.remaining) ? value.remaining : value.total - value.completed,
    source: normalizeArtifactSource(value.source),
    warnings: stringList(value.warnings),
  }
}

/** The change details of a session's `openSpecFiles` snapshot (camelCase JSON from the session API or SignalR). */
export function normalizeOpenSpecChangeDetails(openSpecFiles: unknown): OpenSpecChangeDetails {
  if (!isRecord(openSpecFiles)) {
    return { artifacts: [] }
  }

  return {
    metadata: normalizeOpenSpecChangeMetadata(openSpecFiles.metadata),
    artifacts: normalizeOpenSpecArtifacts(openSpecFiles.artifacts),
    artifactSource: normalizeArtifactSource(openSpecFiles.artifactSource),
    taskProgress: normalizeOpenSpecChangeTaskProgress(openSpecFiles.taskProgress),
  }
}

/** The artifact a file belongs to, by the artifact's existing paths (paths relative to the change folder). */
export function findArtifactIdForPath(artifacts: readonly OpenSpecArtifact[], changeRelativePath: string): string | undefined {
  const path = changeRelativePath.replace(/\\/g, '/')
  return artifacts.find((artifact) => artifact.existingPaths.includes(path))?.id
}

/** The `x-hagicode-session` value of a change, if any. */
export const getOpenSpecSessionId = (metadata: OpenSpecChangeMetadata | undefined): string | undefined => optionalString(metadata?.extensions[OPEN_SPEC_SESSION_KEY])

export const hasZeroTasksWarning = (warnings: readonly string[] | undefined): boolean => Boolean(warnings?.includes(OPEN_SPEC_ZERO_TASKS_WARNING))
