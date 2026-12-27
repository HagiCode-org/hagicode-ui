import { FolderIcon, Loader2 } from 'lucide-react'
import { Checkbox } from './checkbox.js'
import { ScrollArea } from './scroll-area.js'
import { StandardActionButton } from './standard-action-button.js'
import { cn } from './utils.js'

export interface GitRepoListItem {
  name: string
  path: string
  /** Relative to the scanned folder; deeper ones are drawn quieter. */
  relativePath: string
}

export interface GitRepoListLabels {
  found: (count: number) => string
  selectAll: string
  clear: string
  scanning: string
  emptyTitle: string
  emptyDescription: string
  selected: (selected: number, total: number) => string
}

export const gitRepoListLabels: GitRepoListLabels = {
  found: (count) => `${count} ${count === 1 ? 'repository' : 'repositories'} found`,
  selectAll: 'Select all',
  clear: 'Clear selection',
  scanning: 'Scanning…',
  emptyTitle: 'No repositories found',
  emptyDescription: 'Try another folder.',
  selected: (selected, total) => `Selected ${selected}/${total}`,
}

export interface GitRepoListProps {
  repositories: readonly GitRepoListItem[]
  selectedPaths: Set<string>
  onSelectionChange: (paths: Set<string>) => void
  isScanning?: boolean
  scanError?: string
  disabled?: boolean
  className?: string
  labels?: GitRepoListLabels
}

const folderColor = (relativePath: string) => {
  const depth = relativePath.split('/').length
  if (depth === 1) return 'text-foreground'
  if (depth === 2) return 'text-muted-foreground'
  return 'text-muted-foreground/80'
}

/** The repositories found in a folder, ticked one by one or all at once, with the scanning, empty and error states. */
export function GitRepoList({ repositories, selectedPaths, onSelectionChange, isScanning = false, scanError, disabled = false, className, labels = gitRepoListLabels }: GitRepoListProps) {
  const toggleRepo = (repoPath: string) => {
    const next = new Set(selectedPaths)
    if (next.has(repoPath)) {
      next.delete(repoPath)
    } else {
      next.add(repoPath)
    }
    onSelectionChange(next)
  }

  const selectedCount = selectedPaths.size
  const totalCount = repositories.length

  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm font-medium">{totalCount > 0 && labels.found(totalCount)}</div>
        {totalCount > 0 && !isScanning && !disabled && (
          <div className="flex items-center gap-2">
            <StandardActionButton type="button" size="sm" tone="neutral" onClick={() => onSelectionChange(new Set(repositories.map((repo) => repo.path)))} disabled={selectedCount === totalCount}>
              {labels.selectAll}
            </StandardActionButton>
            <StandardActionButton type="button" size="sm" tone="neutral" onClick={() => onSelectionChange(new Set())} disabled={selectedCount === 0}>
              {labels.clear}
            </StandardActionButton>
          </div>
        )}
      </div>

      {isScanning && (
        <div className="flex flex-col items-center justify-center text-center py-4 3xl:py-8">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">{labels.scanning}</p>
        </div>
      )}

      {!isScanning && totalCount === 0 && !scanError && (
        <div className="flex flex-col items-center justify-center text-center border rounded-lg bg-muted/20 py-4 3xl:py-8">
          <FolderIcon className="h-12 w-12 text-muted-foreground mb-2" />
          <p className="text-sm font-medium">{labels.emptyTitle}</p>
          <p className="text-xs text-muted-foreground mt-1">{labels.emptyDescription}</p>
        </div>
      )}

      {!isScanning && scanError && <div className="py-4 px-3 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md">{scanError}</div>}

      {!isScanning && totalCount > 0 && (
        <div className="border rounded-lg bg-background">
          <ScrollArea className="h-[200px]">
            <div className="p-2 space-y-1">
              {repositories.map((repo) => {
                const isSelected = selectedPaths.has(repo.path)
                return (
                  <div
                    key={repo.path}
                    className={cn('flex items-start gap-3 p-2 rounded-md transition-colors', isSelected ? 'bg-accent' : 'hover:bg-muted/50', disabled && 'opacity-50 cursor-not-allowed')}
                  >
                    <Checkbox id={`repo-${repo.path}`} checked={isSelected} onCheckedChange={() => !disabled && toggleRepo(repo.path)} disabled={disabled} className="mt-0.5" />
                    <label htmlFor={`repo-${repo.path}`} className={cn('flex-1 cursor-pointer text-sm', disabled && 'cursor-not-allowed')}>
                      <div className="font-medium text-foreground">{repo.name}</div>
                      <div className={cn('text-xs truncate', folderColor(repo.relativePath))}>{repo.relativePath}</div>
                    </label>
                  </div>
                )
              })}
            </div>
          </ScrollArea>
        </div>
      )}

      {totalCount > 0 && !isScanning && <div className="mt-2 text-sm text-muted-foreground text-right">{labels.selected(selectedCount, totalCount)}</div>}
    </div>
  )
}
