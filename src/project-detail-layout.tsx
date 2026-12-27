// The layout of a project's detail page: the identity header with its edit actions, sections that flow into two columns
// once the pane is wide, fact lists and the parts they hold. The data, saving and deleting are the app's.

import { CheckCircle2, Pencil, Save, X, XCircle } from 'lucide-react'
import { Fragment, type ReactNode } from 'react'
import { Input } from './input.js'
import { Label } from './label.js'
import { StandardActionButton } from './standard-action-button.js'
import { Textarea } from './textarea.js'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip.js'
import { cn } from './utils.js'

const SECTION_HEADING_CLASS = 'flex items-center gap-2 text-sm font-semibold leading-5 text-foreground'

// Stacked sections are separated by one quiet rule. Once the pane is wide they flow into two balanced columns
// and spacing alone separates them.
const SECTION_CLASS = [
  'min-w-0 space-y-2 border-t border-border/60 pt-4 first:border-t-0 first:pt-0',
  '@3xl/project-detail:mb-4 @3xl/project-detail:break-inside-avoid @3xl/project-detail:border-t-0 @3xl/project-detail:pt-0',
].join(' ')

/** A short value drawn as code, such as a version or a path. */
export const projectDetailCodeClassName = 'rounded bg-muted px-1.5 py-0.5 font-mono text-[0.8125rem] leading-5 [overflow-wrap:anywhere]'

/**
 * A path is plain selectable text that wraps instead of truncating. It breaks after a separator first, so a
 * long path reads as whole segments, and only an unbroken segment wider than the line breaks inside itself.
 */
export function WrappingPath({ value }: { value: string }) {
  return (
    <>
      {value.split('/').map((segment, index, segments) => (
        <Fragment key={index}>
          {segment}
          {index < segments.length - 1 ? (
            <>
              /<wbr />
            </>
          ) : null}
        </Fragment>
      ))}
    </>
  )
}

export interface ProjectDetailLayoutProps {
  /** A `ProjectDetailHeader`. */
  header?: ReactNode
  /** `ProjectDetailSection`s, in reading order. */
  children: ReactNode
  /** Actions kept apart from the routine ones, at the end of the page. */
  footer?: ReactNode
  testId?: string
}

/** The scrolling page: one column in a narrow pane, two balanced columns once the pane itself is wide. */
export function ProjectDetailLayout({ header, children, footer, testId = 'project-detail-content' }: ProjectDetailLayoutProps) {
  return (
    <div data-testid={testId} className="@container/project-detail h-full min-h-0 overflow-y-auto overflow-x-hidden 3xl:p-6 p-4">
      <div className="flex flex-col gap-4">
        {header}
        <div className="flex flex-col @3xl/project-detail:block @3xl/project-detail:columns-2 @3xl/project-detail:gap-x-6 gap-4">{children}</div>
        {footer ? <div className="flex justify-end border-t border-border/60 pt-4">{footer}</div> : null}
      </div>
    </div>
  )
}

export interface ProjectDetailHeaderLabels {
  name: string
  path: string
  unnamed: string
  noPath: string
  edit: string
  discard: string
  save: string
  saving: string
}

export const projectDetailHeaderLabels: ProjectDetailHeaderLabels = {
  name: 'Name',
  path: 'Path',
  unnamed: 'Unnamed project',
  noPath: 'No path',
  edit: 'Edit',
  discard: 'Discard',
  save: 'Save',
  saving: 'Saving…',
}

export interface ProjectDetailHeaderProps {
  avatar?: ReactNode
  isEditing: boolean
  /** The values shown: the saved ones while reading, the form's while editing. */
  name?: string | null
  path?: string | null
  onNameChange: (name: string) => void
  onPathChange: (path: string) => void
  /** Under the path while reading. */
  badge?: ReactNode
  hasChanges: boolean
  isSaving: boolean
  onEdit: () => void
  onSave: () => void
  onDiscard: () => void
  labels?: ProjectDetailHeaderLabels
  'data-tour'?: string
}

/** Who this project is, with the routine actions beside it; editing swaps the name and path for fields. */
export function ProjectDetailHeader({
  avatar,
  isEditing,
  name,
  path,
  onNameChange,
  onPathChange,
  badge,
  hasChanges,
  isSaving,
  onEdit,
  onSave,
  onDiscard,
  labels = projectDetailHeaderLabels,
  'data-tour': dataTour,
}: ProjectDetailHeaderProps) {
  return (
    <header className="flex flex-wrap items-start gap-x-3 gap-y-3 border-b border-border/60 pb-4" data-tour={dataTour}>
      {avatar}
      <div className="min-w-0 flex-1 basis-[min(12rem,100%)]">
        {isEditing ? (
          <div className="space-y-2">
            <div className="space-y-1">
              <Label htmlFor="project-name">{labels.name}</Label>
              <Input id="project-name" value={name ?? ''} onChange={(event) => onNameChange(event.target.value)} className="text-base font-semibold" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="project-path">{labels.path}</Label>
              <Input id="project-path" value={path ?? ''} onChange={(event) => onPathChange(event.target.value)} className="font-mono text-[0.8125rem]" />
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <h2 className="text-xl font-semibold leading-tight break-words">{name || labels.unnamed}</h2>
            <p className="font-mono text-[0.8125rem] leading-5 text-muted-foreground [overflow-wrap:anywhere]">{path ? <WrappingPath value={path} /> : labels.noPath}</p>
            {badge}
          </div>
        )}
      </div>

      <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
        {isEditing ? (
          <>
            <StandardActionButton tone="warning" size="sm" onClick={onDiscard} disabled={isSaving} icon={<X className="h-4 w-4" />}>
              {labels.discard}
            </StandardActionButton>
            <StandardActionButton tone="success" size="sm" onClick={onSave} loading={isSaving} disabled={!hasChanges || isSaving} icon={<Save className="h-4 w-4" />}>
              {isSaving ? labels.saving : labels.save}
            </StandardActionButton>
          </>
        ) : (
          <StandardActionButton tone="neutral" size="sm" onClick={onEdit} icon={<Pencil className="h-4 w-4" />}>
            {labels.edit}
          </StandardActionButton>
        )}
      </div>
    </header>
  )
}

export interface ProjectDetailSectionProps {
  title: ReactNode
  /** The id of the field the title labels, which makes it a `label`. */
  htmlFor?: string
  titleClassName?: string
  children: ReactNode
}

export function ProjectDetailSection({ title, htmlFor, titleClassName, children }: ProjectDetailSectionProps) {
  return (
    <section className={SECTION_CLASS}>
      {htmlFor ? (
        <Label htmlFor={htmlFor} className={cn(SECTION_HEADING_CLASS, titleClassName)}>
          {title}
        </Label>
      ) : (
        <h3 className={cn(SECTION_HEADING_CLASS, titleClassName)}>{title}</h3>
      )}
      {children}
    </section>
  )
}

export interface ProjectDetailDescriptionProps {
  title: string
  isEditing: boolean
  value?: string | null
  onChange: (value: string) => void
  /** Clicking the text while reading. */
  onEdit: () => void
  placeholder?: string
  emptyText?: string
}

/** The description section: the text, which starts editing on click, or its field. */
export function ProjectDetailDescription({ title, isEditing, value, onChange, onEdit, placeholder, emptyText = 'No description' }: ProjectDetailDescriptionProps) {
  return (
    <ProjectDetailSection title={title} htmlFor={isEditing ? 'project-description' : undefined}>
      {isEditing ? (
        <Textarea id="project-description" value={value ?? ''} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} rows={4} className="max-w-[72ch]" />
      ) : (
        <button
          type="button"
          onClick={onEdit}
          className={cn(
            '-mx-2 block w-[calc(100%+1rem)] max-w-[calc(72ch+1rem)] rounded-md px-2 py-1 text-left text-sm leading-6',
            'whitespace-pre-wrap break-words transition-colors hover:bg-muted/50',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70',
            value ? 'text-foreground' : 'text-muted-foreground',
          )}
        >
          {value || <span className="italic">{emptyText}</span>}
        </button>
      )}
    </ProjectDetailSection>
  )
}

/** A list of `ProjectDetailFact`s. The label column is as wide as its longest label, so no translation needs a fixed width. */
export function ProjectDetailFacts({ children }: { children: ReactNode }) {
  return <dl className="grid grid-cols-[fit-content(10rem)_minmax(0,1fr)] items-start gap-x-3 gap-y-1.5 text-sm">{children}</dl>
}

export function ProjectDetailFact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="leading-6 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 leading-6">{children}</dd>
    </>
  )
}

export interface ProjectDetailFlagProps {
  enabled: boolean
  enabledLabel: string
  disabledLabel: string
  /** What the setting does. */
  tooltip: string
}

/** An on or off setting, with its meaning in a tooltip. */
export function ProjectDetailFlag({ enabled, enabledLabel, disabledLabel, tooltip }: ProjectDetailFlagProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button type="button" className="inline-flex cursor-help items-center gap-1.5 rounded-sm text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70">
            {enabled ? (
              <span className="inline-flex items-center gap-1.5 text-[color:var(--validation-success-text)]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {enabledLabel}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <XCircle className="h-4 w-4" aria-hidden="true" />
                {disabledLabel}
              </span>
            )}
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{tooltip}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
