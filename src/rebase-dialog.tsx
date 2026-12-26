import type { ReactNode } from 'react'
import { AlertTriangle, GitBranch, Info } from 'lucide-react'
import { Button } from './button.js'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './dialog.js'
import { cn } from './utils.js'

export type RebaseDialogMessage = { type: 'success' | 'error'; text: ReactNode } | null

export interface RebaseDialogLabels {
  title: string
  description: string
  currentBranch: string
  targetBranch: string
  /** Stands in for a missing current branch. */
  unknownBranch: string
  unknownTarget: string
  dirty: string
  ready: string
  cancel: string
  confirm: string
  submitting: string
  /** Accessible name of the close button. */
  close?: string
}

const DEFAULT_LABELS: RebaseDialogLabels = {
  title: 'Rebase branch',
  description: 'Replay the commits of the current branch on top of the target branch.',
  currentBranch: 'Current branch',
  targetBranch: 'Target branch',
  unknownBranch: 'Branch',
  unknownTarget: 'Not set',
  dirty: 'The working tree has uncommitted changes.',
  ready: 'The working tree is clean.',
  cancel: 'Cancel',
  confirm: 'Rebase',
  submitting: 'Rebasing…',
}

const OK_CLASS = 'border-emerald-700 dark:border-emerald-400 bg-emerald-500/5 text-emerald-800 dark:text-emerald-500'
const BLOCKED_CLASS = 'border-destructive/30 bg-destructive/5 text-destructive'

export interface RebaseDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  currentBranch?: string | null
  targetBranch?: string | null
  /** A dirty working tree blocks the confirm button. So does a missing current branch. */
  isDirty: boolean
  isSubmitting: boolean
  message?: RebaseDialogMessage
  labels?: Partial<RebaseDialogLabels>
}

/** Shows the two branches of a rebase and whether the working tree allows it. The app runs the rebase. */
export function RebaseDialog({ open, onOpenChange, onConfirm, currentBranch, targetBranch, isDirty, isSubmitting, message = null, labels }: RebaseDialogProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const confirmDisabled = isSubmitting || isDirty || !currentBranch

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={text.close}>
        <DialogHeader>
          <DialogTitle>{text.title}</DialogTitle>
          <DialogDescription>{text.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="rounded-lg border bg-muted/40 p-3 text-sm">
            <div className="flex items-center gap-2 font-medium">
              <GitBranch className="h-4 w-4" />
              <span>{text.currentBranch}</span>
            </div>
            <div className="mt-1 text-muted-foreground">{currentBranch || text.unknownBranch}</div>
          </div>

          <div className="rounded-lg border bg-muted/40 p-3 text-sm">
            <div className="flex items-center gap-2 font-medium">
              <GitBranch className="h-4 w-4" />
              <span>{text.targetBranch}</span>
            </div>
            <div className="mt-1 text-muted-foreground">{targetBranch || text.unknownTarget}</div>
          </div>

          <div className={cn('rounded-lg border px-3 py-2 text-sm', isDirty ? BLOCKED_CLASS : OK_CLASS)}>
            <div className="flex items-start gap-2">
              {isDirty ? <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> : <Info className="mt-0.5 h-4 w-4 shrink-0" />}
              <span>{isDirty ? text.dirty : text.ready}</span>
            </div>
          </div>

          {message && <div className={cn('rounded-lg border px-3 py-2 text-sm', message.type === 'success' ? OK_CLASS : BLOCKED_CLASS)}>{message.text}</div>}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            {text.cancel}
          </Button>
          <Button onClick={onConfirm} disabled={confirmDisabled}>
            {isSubmitting ? text.submitting : text.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
