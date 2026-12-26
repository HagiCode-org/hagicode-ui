import type { ReactNode } from 'react'
import { Eye, Pencil } from 'lucide-react'
import { describeScopeRepository, type RepositoryAccess, type ScopeRepository } from './repository-scope.js'
import { cn } from './utils.js'

/** Tags drawn on the row. The rest are in the row's tooltip, so a long tag list never pushes the controls away. */
const VISIBLE_TAG_COUNT = 2

export interface RepositoryRowLabels {
  reference: string
  edit: string
  referenceTooltip: string
  editTooltip: string
  /** Accessible name of the pair of access buttons. */
  accessGroup: (name: string) => string
}

const DEFAULT_LABELS: RepositoryRowLabels = {
  reference: 'Reference',
  edit: 'Editable',
  referenceTooltip: 'Read and analyze content from this repository',
  editTooltip: 'Modify content in this repository',
  accessGroup: (name) => `Access for ${name}`,
}

export interface RepositoryRowProps {
  repository: ScopeRepository
  /** The access the repository is selected with, or null. */
  access?: RepositoryAccess | null
  /** Called with the new access, and with null to deselect. */
  onAccessChange: (access: RepositoryAccess | null) => void
  disabled?: boolean
  /** The icon in the tile. A glyph is drawn at 20px; a picture fills the 32px tile. */
  icon: ReactNode
  /** The icon is a picture: the tile gives it the whole box, without border, wash or padding. */
  imageIcon?: boolean
  /** A link to the repository, between the name and the access buttons. */
  link?: ReactNode
  labels?: Partial<RepositoryRowLabels>
}

const accessZoneClassName = (side: RepositoryAccess) =>
  side === 'read'
    ? 'data-[pressed=true]:bg-[var(--repo-access-read)] data-[pressed=true]:text-[var(--card)]'
    : 'data-[pressed=true]:bg-[var(--repo-access-write)] data-[pressed=true]:text-[var(--card)]'

/**
 * One repository as a list row: a single line with the icon, the name with its code, and the first tags. The title owns
 * the full row height. The path is not drawn, it is in the row's tooltip, and a picture icon fills its tile edge to edge.
 *
 * Clicking the name area selects the repository as editable, or deselects it when it is selected: the one-click path.
 * The two icon buttons set reference (read) or editable (write) directly; pressing the active one again deselects.
 *
 * Needs `repository-access.css`, or `repository-card.css` which brings it.
 */
export function RepositoryRow({ repository, access = null, onAccessChange, disabled = false, icon, imageIcon = false, link, labels }: RepositoryRowProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const isSelected = access !== null
  const isReadSelected = access === 'read'
  const isWriteSelected = access === 'write'
  const { name, tags, title } = describeScopeRepository(repository)
  const visibleTags = tags.slice(0, VISIBLE_TAG_COUNT)
  const hiddenTagCount = tags.length - visibleTags.length

  const handleToggle = () => onAccessChange(isSelected ? null : 'write')
  const handleZone = (side: RepositoryAccess) => onAccessChange(access === side ? null : side)

  const zoneButtonClassName = cn(
    'inline-flex h-7 min-w-7 items-center justify-center gap-1 px-1.5 text-xs font-medium text-muted-foreground outline-none transition-colors',
    'hover:bg-muted hover:text-foreground focus-visible:relative focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
    'disabled:pointer-events-none disabled:opacity-50 data-[pressed=true]:hover:opacity-90',
  )

  return (
    <div
      role="group"
      aria-label={name}
      title={title}
      data-testid="repository-row"
      data-repository-path={repository.path}
      data-state={access ?? 'idle'}
      className={cn(
        'group/row @container/repo-row flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors',
        'hover:bg-muted/50',
        isReadSelected && 'bg-[color-mix(in_oklab,var(--repo-access-read)_11%,var(--card))] ring-1 ring-inset ring-[var(--repo-access-read)]',
        isWriteSelected && 'bg-[color-mix(in_oklab,var(--repo-access-write)_11%,var(--card))] ring-1 ring-inset ring-[var(--repo-access-write)]',
        disabled && 'opacity-60',
      )}
    >
      <button
        type="button"
        disabled={disabled}
        aria-pressed={isSelected}
        onClick={handleToggle}
        data-testid="repository-row-toggle"
        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md py-0.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span
          className={cn(
            'grid size-8 shrink-0 place-items-center overflow-hidden rounded-md',
            imageIcon ? 'bg-transparent' : 'border border-border/70 bg-[color-mix(in_oklab,var(--muted)_70%,var(--card))] text-muted-foreground',
          )}
          data-testid="repository-row-icon-tile"
          data-flight-key={repository.path}
          data-icon-kind={imageIcon ? 'image' : 'glyph'}
        >
          {icon}
        </span>
        <span className="flex min-w-0 flex-1 items-center gap-1.5">
          <span className="min-w-0 truncate text-sm font-medium leading-5 text-foreground">{name}</span>
          {repository.code ? <span className="shrink-0 text-xs font-normal text-muted-foreground">{repository.code}</span> : null}
          {visibleTags.map((tag) => (
            <span key={tag} className="hidden shrink-0 rounded-full border border-border/70 px-1.5 text-[0.6875rem] leading-4 text-muted-foreground @[26rem]/repo-row:inline">
              {tag}
            </span>
          ))}
          {hiddenTagCount > 0 ? <span className="hidden shrink-0 text-[0.6875rem] text-muted-foreground @[26rem]/repo-row:inline">+{hiddenTagCount}</span> : null}
        </span>
      </button>

      {link}

      <div
        role="group"
        aria-label={text.accessGroup(name)}
        className="inline-flex shrink-0 divide-x divide-border/70 overflow-hidden rounded-lg border border-border/70 bg-background/70"
      >
        <button
          type="button"
          disabled={disabled}
          aria-pressed={isReadSelected}
          aria-label={`${name}: ${text.reference}`}
          title={text.referenceTooltip}
          data-pressed={isReadSelected}
          data-testid="repository-row-read"
          onClick={() => handleZone('read')}
          className={cn(zoneButtonClassName, accessZoneClassName('read'))}
        >
          <Eye className="size-3.5" aria-hidden="true" />
          <span className="hidden @[24rem]/repo-row:inline">{text.reference}</span>
        </button>
        <button
          type="button"
          disabled={disabled}
          aria-pressed={isWriteSelected}
          aria-label={`${name}: ${text.edit}`}
          title={text.editTooltip}
          data-pressed={isWriteSelected}
          data-testid="repository-row-write"
          onClick={() => handleZone('write')}
          className={cn(zoneButtonClassName, accessZoneClassName('write'))}
        >
          <Pencil className="size-3.5" aria-hidden="true" />
          <span className="hidden @[24rem]/repo-row:inline">{text.edit}</span>
        </button>
      </div>
    </div>
  )
}
