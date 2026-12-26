import React from 'react'
import { AlertCircle, CheckSquare, FileText, Folder, Layout, type LucideIcon } from 'lucide-react'
import { Button } from '../button.js'
import { FileContentSkeleton } from '../file-content-skeleton.js'
import { ScrollArea } from '../scroll-area.js'
import { useUiText, type UiTranslate } from '../ui-text.js'
import { cn } from '../utils.js'
import type { OpenSpecDocumentKind } from './document-kind.js'
import { getOpenSpecFileTypeColor, getOpenSpecFileTypeOrder } from './file-tab-style.js'

/*
 * The reading pane of an OpenSpec browser: a frame, the documents of a change as tabs, and the preview of one document.
 * Styles: `@hagicode/ui/openspec-viewer.css`, then `@hagicode/ui/openspec.css`. Text: `UiTextProvider`.
 */

/** The frame of the pane. Without a selection (`empty`) it says what to do. */
export function OpenSpecDocumentPane({ empty = false, children }: { empty?: boolean; children?: React.ReactNode }) {
  const t = useUiText()
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-lg border border-border/70 bg-background" data-testid="openspec-document-pane">
      {empty ? <p className="m-auto max-w-sm px-4 text-center text-sm text-muted-foreground">{t('project.openspecHistory.document.placeholder')}</p> : children}
    </div>
  )
}

/** The metadata and artifacts above a change's documents; it scrolls on its own. */
export function OpenSpecChangeOverview({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex max-h-[45%] shrink-0 flex-col gap-3 overflow-y-auto border-b border-border/70 p-3" data-testid="openspec-change-overview">
      {children}
    </div>
  )
}

const FILE_KIND_ICONS: Record<OpenSpecDocumentKind, LucideIcon> = {
  proposal: FileText,
  design: Layout,
  tasks: CheckSquare,
  spec: Folder,
  generic: FileText,
}

const titleCase = (value: string) => value.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())

/** The tab name, worded as in the proposal session tabs. A tasks file adds its progress. */
function getFileTabLabel(t: UiTranslate, kind: OpenSpecDocumentKind, relativePath: string, tasks?: { completed: number; total: number }): string {
  switch (kind) {
    case 'proposal':
      return t('proposal.thirdArea.tabs.proposal')
    case 'design':
      return t('proposal.thirdArea.tabs.design')
    case 'tasks': {
      const base = t('proposal.thirdArea.tabs.tasks')
      return tasks && tasks.total > 0 ? `${base} (${tasks.completed}/${tasks.total})` : base
    }
    case 'spec':
      return titleCase(relativePath.replace(/\/spec\.md$/, '').replace(/^specs\//, '')) || t('proposal.thirdArea.tabs.spec')
    default:
      return titleCase(relativePath.replace(/\.md$/, '').replace(/\//g, ' / ')) || relativePath
  }
}

export interface OpenSpecDocumentFilesProps {
  /** The state of the request for the change's documents. */
  status: 'idle' | 'loading' | 'ready' | 'error'
  files?: readonly { relativePath: string; kind: OpenSpecDocumentKind }[]
  selectedFile?: string
  /** Task progress, added to the tab of the tasks file. */
  tasks?: { completed: number; total: number }
  onSelectFile: (relativePath: string) => void
  onRetry: () => void
  /** The preview under the tabs. */
  children?: React.ReactNode
}

/**
 * The documents of a change as tabs over their preview, in the order of the proposal session: proposal, design, tasks,
 * specs, then the rest by name. Until the list is there it says where the request stands.
 */
export function OpenSpecDocumentFiles({ status, files = [], selectedFile, tasks, onSelectFile, onRetry, children }: OpenSpecDocumentFilesProps) {
  const t = useUiText()

  if (status === 'error') {
    return (
      <div role="alert" className="m-auto flex max-w-sm flex-col items-center gap-2 px-4 py-4 text-center 3xl:py-6">
        <AlertCircle aria-hidden="true" className="size-6 text-muted-foreground" />
        <p className="text-sm text-foreground">{t('project.openspecHistory.document.filesFailed')}</p>
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          {t('project.openspecHistory.retry')}
        </Button>
      </div>
    )
  }
  if (status !== 'ready') {
    return (
      <p role="status" className="m-auto px-4 text-sm text-muted-foreground">
        {t('project.openspecHistory.document.loading')}
      </p>
    )
  }
  if (files.length === 0) {
    return <p className="m-auto max-w-sm px-4 text-center text-sm text-muted-foreground">{t('project.openspecHistory.document.noDocuments')}</p>
  }

  const tabs = [...files].sort((a, b) => getOpenSpecFileTypeOrder(a.kind) - getOpenSpecFileTypeOrder(b.kind) || a.relativePath.localeCompare(b.relativePath))

  return (
    <>
      <div role="group" aria-label={t('project.openspecHistory.document.files')} className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-border/70 bg-muted/20 p-2">
        {tabs.map(({ relativePath, kind }) => {
          const selected = relativePath === selectedFile
          const borderColor = getOpenSpecFileTypeColor(kind)
          const Icon = FILE_KIND_ICONS[kind]
          const label = getFileTabLabel(t, kind, relativePath, tasks)
          return (
            <button
              key={relativePath}
              type="button"
              title={relativePath}
              aria-current={selected ? 'true' : undefined}
              style={borderColor ? { borderLeft: `2px solid ${borderColor}` } : undefined}
              className={cn(
                'inline-flex h-8 max-w-[12rem] min-w-0 items-center gap-1.5 rounded-md border border-transparent px-2.5 text-[0.8125rem] font-medium transition-colors',
                'focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
                selected ? 'bg-background text-foreground shadow-sm dark:border-input dark:bg-input/30' : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
              )}
              onClick={() => onSelectFile(relativePath)}
            >
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          )
        })}
      </div>
      {children}
    </>
  )
}

export interface OpenSpecDocumentPreviewProps {
  status: 'idle' | 'loading' | 'ready' | 'absent' | 'refused' | 'error'
  /** Why a `refused` document cannot be shown; anything else reads as gone. */
  reason?: string
  path?: string
  onRetry?: () => void
  /** The rendered document, shown when `status` is `ready`. */
  children?: React.ReactNode
}

/** One document under its path, or why it cannot be shown. */
export function OpenSpecDocumentPreview({ status, reason, path = '', onRetry, children }: OpenSpecDocumentPreviewProps) {
  const t = useUiText()

  if (status === 'idle') {
    return null
  }
  if (status === 'loading') {
    return (
      <div className="min-h-0 flex-1 overflow-hidden p-4" role="status" aria-label={t('project.openspecHistory.document.loading')}>
        <FileContentSkeleton lineCount={12} hasHeader={false} label={t('common.skeleton.fileContent')} />
      </div>
    )
  }
  if (status === 'absent') {
    return <Message text={t('project.openspecHistory.document.absent')} path={path} />
  }
  if (status === 'refused') {
    const key = reason === 'tooLarge' ? 'project.openspecHistory.document.tooLarge' : reason === 'unsafePath' ? 'project.openspecHistory.document.unsafePath' : 'project.openspecHistory.document.notFound'
    return <Message text={t(key)} path={path} />
  }
  if (status === 'error') {
    return <Message text={t('project.openspecHistory.document.failed')} path={path} onRetry={onRetry} retryLabel={t('project.openspecHistory.retry')} />
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center gap-2 border-b border-border/70 px-4 py-2 font-mono text-[0.6875rem] leading-5 text-muted-foreground">
        <FileText aria-hidden="true" className="size-3.5 shrink-0" />
        <span className="truncate">{path}</span>
      </div>
      <ScrollArea className={cn('h-full min-h-0 flex-1', 'openspec-document-scroll')}>
        <div className="openspec-file-content mx-auto w-full px-4 py-4 3xl:px-8">{children}</div>
      </ScrollArea>
    </div>
  )
}

function Message({ text, path, onRetry, retryLabel }: { text: string; path: string; onRetry?: () => void; retryLabel?: string }) {
  return (
    <div role="status" className="m-auto flex max-w-sm flex-col items-center gap-2 px-4 py-4 text-center 3xl:py-6">
      <AlertCircle aria-hidden="true" className="size-6 text-muted-foreground" />
      <p className="text-sm text-foreground">{text}</p>
      <p className="font-mono text-[0.6875rem] text-muted-foreground">{path}</p>
      {onRetry && retryLabel ? (
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          {retryLabel}
        </Button>
      ) : null}
    </div>
  )
}
