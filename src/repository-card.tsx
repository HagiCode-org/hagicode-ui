import type { CSSProperties, ReactNode } from 'react'
import { Eye, FolderGit2, Pencil } from 'lucide-react'
import { AccessZones, accessZoneCardClasses, useAccessZoneFeedback } from './access-zones.js'
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from './context-menu.js'
import { describeScopeRepository, type RepositoryAccess, type ScopeRepository } from './repository-scope.js'
import { Skeleton } from './skeleton.js'

export interface RepositoryCardLabels {
  reference: string
  edit: string
  referenceTooltip: string
  editTooltip: string
  /** The chip of a card selected for reading. */
  referenceBadge: string
  /** The chip of a card selected for editing. */
  editBadge: string
}

const DEFAULT_LABELS: RepositoryCardLabels = {
  reference: 'Reference',
  edit: 'Editable',
  referenceTooltip: 'Read and analyze content from this repository',
  editTooltip: 'Modify content in this repository',
  referenceBadge: '[Reference]',
  editBadge: '[Editable]',
}

export interface RepositoryCardProps {
  repository: ScopeRepository
  /** The access the repository is selected with, or null. */
  access?: RepositoryAccess | null
  /** Called with the new access, and with null to deselect. */
  onAccessChange: (access: RepositoryAccess | null) => void
  disabled?: boolean
  /** Draw the Eye / Pencil hint icons and tooltips on the left / right halves */
  showActionHints?: boolean
  /** The glyph in the slot before the name, shown while the card is not selected and has no `renderAvatar`. */
  icon?: ReactNode
  /**
   * The picture in the tile at the card's start edge. `accessStyle` carries the access colour while the card is selected,
   * and is undefined otherwise, so the picture can keep its own colour. With it the glyph slot shows only the state icon.
   */
  renderAvatar?: (accessStyle: CSSProperties | undefined) => ReactNode
  /** The fill of the avatar tile while the card is not selected. */
  avatarBackground?: string
  /** Context menu items. A right click opens them; without them there is no menu. */
  menu?: ReactNode
  labels?: Partial<RepositoryCardLabels>
}

const accessColor = (access: RepositoryAccess | null) => (access === 'read' ? 'var(--repo-access-read)' : access === 'write' ? 'var(--repo-access-write)' : 'var(--muted-foreground)')

/**
 * A repository as a clickable card. The left half selects it as reference (read), the right half as editable (write);
 * clicking the active half again deselects it. The selection shows as an icon, a badge and a colour tint.
 * Only the card with `showActionHints` draws the Eye / Pencil icons and tooltips; the others behave the same but stay
 * visually quiet. The path is revealed on hover, and in the native tooltip with the names and tags.
 *
 * Needs `repository-card.css`.
 */
export function RepositoryCard({ repository, access = null, onAccessChange, disabled = false, showActionHints = false, icon, renderAvatar, avatarBackground, menu, labels }: RepositoryCardProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const { sweep, play } = useAccessZoneFeedback()

  const isSelected = access !== null
  const isReadSelected = access === 'read'
  const isWriteSelected = access === 'write'
  const stateVariant = access ?? 'neutral'

  const choose = (side: RepositoryAccess) => {
    play(side)
    onAccessChange(access === side ? null : side)
  }

  const cardStyle: CSSProperties = {
    color: 'var(--card-foreground)',
    background: 'var(--card)',
    borderColor: 'var(--border)',
  }
  const contentStyle: CSSProperties = { color: 'var(--card-foreground)' }
  const iconStyle: CSSProperties = { color: accessColor(access) }
  const badgeStyle: CSSProperties = { color: 'var(--card-foreground)' }

  if (access) {
    const color = accessColor(access)
    cardStyle.background = `linear-gradient(
      135deg,
      color-mix(in oklab, ${color} 14%, var(--card) 86%),
      var(--card) 62%
    )`
    cardStyle.borderColor = color
    badgeStyle.background = `color-mix(in oklab, ${color} 18%, var(--card) 82%)`
    badgeStyle.border = `1px solid color-mix(in oklab, ${color} 45%, transparent)`
  }

  const { name, title } = describeScopeRepository(repository)

  const card = (
    <div
      className={[
        'monospecs-repository-card',
        `monospecs-repository-card--${stateVariant}`,
        disabled ? 'monospecs-repository-card--disabled' : '',
        isSelected ? 'monospecs-repository-card--selected' : '',
        ...accessZoneCardClasses({ showActionHints, isSelected, disabled }),
        renderAvatar ? 'monospecs-repository-card--with-avatar' : '',
        'monospecs-repository-card--path-on-hover',
      ]
        .filter(Boolean)
        .join(' ')}
      role="group"
      aria-label={name}
      title={showActionHints ? undefined : title}
      style={cardStyle}
    >
      {renderAvatar ? (
        <div className="monospecs-repository-card__avatar">
          <div className="monospecs-repository-card__avatar-tile" style={isSelected || !avatarBackground ? undefined : { background: avatarBackground }}>
            {renderAvatar(isSelected ? iconStyle : undefined)}
          </div>
        </div>
      ) : null}

      <AccessZones
        testIdPrefix="repository-card"
        disabled={disabled}
        showActionHints={showActionHints}
        isSelected={isSelected}
        sweep={sweep}
        read={{
          pressed: isReadSelected,
          onClick: () => choose('read'),
          label: `${name}: ${text.reference}`,
          tooltip: text.referenceTooltip,
          testId: 'repository-card-zone-read',
        }}
        write={{
          pressed: isWriteSelected,
          onClick: () => choose('write'),
          label: `${name}: ${text.edit}`,
          tooltip: text.editTooltip,
          testId: 'repository-card-zone-write',
        }}
      />

      <div className="monospecs-repository-card__content" style={contentStyle}>
        {isSelected || !renderAvatar ? (
          <div className="monospecs-repository-card__icon" style={iconStyle} data-flight-key={repository.path}>
            {isReadSelected ? <Eye className="h-4 w-4" /> : isWriteSelected ? <Pencil className="h-4 w-4" /> : icon}
          </div>
        ) : null}
        <div className="monospecs-repository-card__text">
          <div className="monospecs-repository-card__name" style={{ color: 'var(--card-foreground)' }}>
            {name}
            {repository.code ? <span className="ml-2 text-xs font-normal text-muted-foreground">{repository.code}</span> : null}
          </div>
          <div className="monospecs-repository-card__path" style={{ color: 'var(--muted-foreground)' }}>
            {repository.path}
          </div>
        </div>
        <div className="monospecs-repository-card__badges">
          {access && (
            <div className="monospecs-repository-card__badge" style={badgeStyle}>
              {access === 'read' ? text.referenceBadge : text.editBadge}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  if (!menu) {
    return card
  }

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>{card}</ContextMenuTrigger>
      <ContextMenuContent>{menu}</ContextMenuContent>
    </ContextMenu>
  )
}

/** The loading stand-in of a repository card, with its icon, name, path and badge. Needs `repository-card.css`. */
export function RepositoryCardSkeleton({ label = 'Loading repository' }: { label?: string }) {
  return (
    <div className="monospecs-repository-card" role="status" aria-live="polite" aria-busy="true" aria-label={label}>
      <div className="monospecs-repository-card__content">
        <div className="monospecs-repository-card__icon">
          <FolderGit2 className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className="monospecs-repository-card__text">
          <Skeleton className="h-3.5 w-24 mb-1" />
          <Skeleton className="h-3 w-32" />
        </div>
        <div className="monospecs-repository-card__badges">
          <Skeleton className="h-5 w-12 rounded-full" />
        </div>
      </div>
    </div>
  )
}
