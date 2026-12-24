/**
 * Artifact detection and the heading role table for OpenSpec documents. Everything here is pure data:
 * the viewer derives the kind from the file name and path, and the Markdown plugin looks titles up here.
 */

export type OpenSpecDocumentKind = 'proposal' | 'design' | 'tasks' | 'spec' | 'generic'

export type OpenSpecHeadingSlot = 'blue' | 'violet' | 'teal' | 'amber' | 'rose' | 'slate'

export type OpenSpecHeadingEdge = 'solid' | 'double' | 'dashed' | 'dotted'

/**
 * Heading weight, the third non-colour cue. The shipped font has only 400, 500 and 600, so the two weights used here
 * are 500 (regular) and 600 (heavy). Roles that share an edge style differ in weight.
 */
export type OpenSpecHeadingWeight = 'regular' | 'heavy'

export type OpenSpecEffect = 'added' | 'modified' | 'removed' | 'renamed'

export interface OpenSpecHeadingRole {
  /** Stable identifier written to `data-role`. */
  role: string
  /** Normalized title (trimmed, lower-case, single spaces). Absent for numbered task groups. */
  title?: string
  slot: OpenSpecHeadingSlot
  edge: OpenSpecHeadingEdge
  weight: OpenSpecHeadingWeight
}

export const OPEN_SPEC_EFFECT_LABELS: Record<OpenSpecEffect, string> = {
  added: 'ADDED',
  modified: 'MODIFIED',
  removed: 'REMOVED',
  renamed: 'RENAMED',
}

/** H1 accent slot per artifact type (design D7). */
export const OPEN_SPEC_H1_ACCENT: Record<Exclude<OpenSpecDocumentKind, 'generic'>, OpenSpecHeadingSlot> = {
  proposal: 'blue',
  design: 'violet',
  tasks: 'teal',
  spec: 'slate',
}

export const OPEN_SPEC_H1_LABEL: Record<Exclude<OpenSpecDocumentKind, 'generic'>, string> = {
  proposal: 'PROPOSAL',
  design: 'DESIGN',
  tasks: 'TASKS',
  spec: 'SPEC',
}

/** Numbered task groups carry their status instead of a title (design D7). */
export const OPEN_SPEC_TASK_GROUP_ROLES = {
  open: { role: 'group-open', slot: 'teal', edge: 'solid', weight: 'regular' },
  done: { role: 'group-done', slot: 'slate', edge: 'dotted', weight: 'regular' },
} as const satisfies Record<'open' | 'done', OpenSpecHeadingRole>

/** H2 role table per artifact type. Two roles of one artifact never share both slot and edge. */
export const OPEN_SPEC_HEADING_ROLES: Record<Exclude<OpenSpecDocumentKind, 'generic'>, OpenSpecHeadingRole[]> = {
  proposal: [
    { role: 'why', title: 'why', slot: 'amber', edge: 'solid', weight: 'regular' },
    { role: 'what-changes', title: 'what changes', slot: 'blue', edge: 'double', weight: 'regular' },
    { role: 'capabilities', title: 'capabilities', slot: 'teal', edge: 'solid', weight: 'heavy' },
    { role: 'impact', title: 'impact', slot: 'violet', edge: 'dashed', weight: 'regular' },
    { role: 'involved-repositories', title: 'involved repositories', slot: 'slate', edge: 'dotted', weight: 'regular' },
  ],
  design: [
    { role: 'context', title: 'context', slot: 'slate', edge: 'solid', weight: 'regular' },
    { role: 'goals', title: 'goals / non-goals', slot: 'teal', edge: 'double', weight: 'regular' },
    { role: 'decisions', title: 'decisions', slot: 'blue', edge: 'solid', weight: 'heavy' },
    { role: 'risks', title: 'risks / trade-offs', slot: 'rose', edge: 'dashed', weight: 'regular' },
    { role: 'migration-plan', title: 'migration plan', slot: 'violet', edge: 'double', weight: 'heavy' },
    { role: 'open-questions', title: 'open questions', slot: 'amber', edge: 'dotted', weight: 'regular' },
  ],
  tasks: [OPEN_SPEC_TASK_GROUP_ROLES.open, OPEN_SPEC_TASK_GROUP_ROLES.done, { role: 'workflow-follow-up', title: 'workflow follow-up', slot: 'amber', edge: 'dashed', weight: 'regular' }],
  spec: [
    { role: 'purpose', title: 'purpose', slot: 'violet', edge: 'solid', weight: 'regular' },
    { role: 'requirements', title: 'requirements', slot: 'slate', edge: 'double', weight: 'regular' },
  ],
}

/**
 * Delta headers and capability lists carry an effect instead of a slot. Keyed by normalized title and scoped to
 * the artifact type that uses them.
 */
export const OPEN_SPEC_EFFECT_HEADINGS: Partial<Record<OpenSpecDocumentKind, Record<string, OpenSpecEffect>>> = {
  spec: {
    'added requirements': 'added',
    'modified requirements': 'modified',
    'removed requirements': 'removed',
    'renamed requirements': 'renamed',
  },
  proposal: {
    'new capabilities': 'added',
    'modified capabilities': 'modified',
  },
}

const ARTIFACT_FILE_NAMES: Record<'proposal.md' | 'design.md' | 'tasks.md', Exclude<OpenSpecDocumentKind, 'spec' | 'generic'>> = {
  'proposal.md': 'proposal',
  'design.md': 'design',
  'tasks.md': 'tasks',
}

/** Normalizes a heading title for table lookup: trimmed, lower-case, single spaces. */
export const normalizeOpenSpecHeadingTitle = (title: string): string => title.trim().replace(/\s+/g, ' ').toLowerCase()

const ARTIFACT_ID_KINDS: Record<string, Exclude<OpenSpecDocumentKind, 'generic'>> = {
  proposal: 'proposal',
  design: 'design',
  tasks: 'tasks',
  specs: 'spec',
}

/**
 * Returns the artifact type of a Markdown file. When the API names the artifact the file belongs to (`artifactId`, from
 * `openspec status`), the id decides: `proposal`, `design`, `tasks` and `specs` map to their kinds and any other id (a
 * custom schema's artifact) is `generic`. Without an id the file name decides: `spec.md` is a spec only under a `specs`
 * folder, which covers active changes, archived changes and the main specs, and any other Markdown file is `generic`.
 */
export function getOpenSpecDocumentKind(fileName: string, relativePath = '', artifactId?: string | null): OpenSpecDocumentKind {
  if (artifactId) {
    return Object.hasOwn(ARTIFACT_ID_KINDS, artifactId) ? ARTIFACT_ID_KINDS[artifactId] : 'generic'
  }

  const segments = fileName.split(/[\\/]/).filter(Boolean)
  const baseName = (segments[segments.length - 1] ?? '').toLowerCase()
  const artifact = ARTIFACT_FILE_NAMES[baseName as keyof typeof ARTIFACT_FILE_NAMES]
  if (artifact) {
    return artifact
  }

  if (baseName === 'spec.md') {
    const folders = relativePath.split(/[\\/]/).filter(Boolean).slice(0, -1)
    return folders.includes('specs') ? 'spec' : 'generic'
  }

  return 'generic'
}

/** Finds the title-based H2 role of a heading in an artifact, if the title is conventional. */
export function findOpenSpecHeadingRole(kind: OpenSpecDocumentKind, title: string): OpenSpecHeadingRole | undefined {
  if (kind === 'generic') {
    return undefined
  }
  const normalized = normalizeOpenSpecHeadingTitle(title)
  return OPEN_SPEC_HEADING_ROLES[kind].find((role) => role.title === normalized)
}

/** Finds the effect a delta header or capability list heading carries in an artifact, if any. */
export function findOpenSpecHeadingEffect(kind: OpenSpecDocumentKind, title: string): OpenSpecEffect | undefined {
  if (kind === 'generic') {
    return undefined
  }
  return OPEN_SPEC_EFFECT_HEADINGS[kind]?.[normalizeOpenSpecHeadingTitle(title)]
}
