/** What a scope lets the agent do with something: read it, or also change it. */
export type RepositoryAccess = 'read' | 'write'

/** The parts of a repository the scope rows and cards draw. */
export interface ScopeRepository {
  name: string
  /** A short code shown after the name. */
  code?: string
  /** The name to show; `name` is then given as a second name where the two differ. */
  displayName?: string
  /** Path relative to the project root; also the `data-flight-key` of its icon. */
  path: string
  tags?: readonly string[]
}

/** The names, tags and hover text of one repository. */
export function describeScopeRepository(repository: ScopeRepository) {
  const name = repository.displayName || repository.name
  const secondaryName = repository.displayName && repository.displayName !== repository.name ? repository.name : null
  const tags = (repository.tags ?? []).filter(Boolean)
  const title = [repository.code ? `${name} ${repository.code}` : name, secondaryName, repository.path || '.', tags.length > 0 ? tags.join(', ') : null].filter(Boolean).join('\n')

  return { name, secondaryName, tags, title }
}
