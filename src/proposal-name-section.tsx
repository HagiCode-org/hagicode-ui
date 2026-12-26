import { AlertTriangle, Check, CheckCircle2, Clock, Copy, Edit, Folder, Info, Sparkles, type LucideIcon } from 'lucide-react'
import { Button } from './button.js'
import { CorrectionButton } from './correction-button.js'
import { cn } from './utils.js'

/**
 * What the section says about the files behind the name. The app decides it from its own states.
 * `detecting` shows no status while the files are being looked up.
 */
export type ProposalNameMode = 'complete' | 'warning' | 'waiting' | 'detecting' | 'generation-failure'

export interface ProposalNameSectionLabels {
  name: string
  copy: string
  copied: string
  statusComplete: string
  statusMissing: string
  statusWaiting: string
  infoMessage: string
  infoDetail: string
  warningMessage: string
  warningContext: string
  waitingMessage: string
  waitingDetail: string
  failureTitle: string
  failureContext: string
  /** The corner button's text and tooltip when files are missing. */
  needsCorrection: string
  missingTooltip: string
  /** The corner button's tooltip when nothing is missing. */
  correctTooltip: string
  /** The full-width button of the `warning` mode. */
  correct: string
  correctHint: string
  /** The corner and full-width buttons of the `generation-failure` mode. */
  repair: string
  repairHint: string
}

const DEFAULT_LABELS: ProposalNameSectionLabels = {
  name: 'Idea name',
  copy: 'Copy idea name',
  copied: 'Copied',
  statusComplete: 'Files complete',
  statusMissing: 'Files missing',
  statusWaiting: 'Waiting for files',
  infoMessage: 'The idea name identifies and groups its files (proposal.md, tasks.md, design.md).',
  infoDetail: 'These files hold the description, the design and the task list, and are the reference while the proposal runs.',
  warningMessage: 'Required files not found (proposal.md, tasks.md, design.md)',
  warningContext: 'This usually happens when the proposal folder was renamed by hand or generation was interrupted.',
  waitingMessage: 'Waiting for the plan files',
  waitingDetail: 'They appear here once the plan is generated.',
  failureTitle: 'Proposal asset generation failed',
  failureContext: 'The folder is empty or its files are empty. Have AI regenerate them?',
  needsCorrection: 'Needs correction',
  missingTooltip: 'Proposal files missing, click to correct',
  correctTooltip: 'Correct proposal name',
  correct: 'Needs correction',
  correctHint: 'Click to fix the file association',
  repair: 'AI repair',
  repairHint: 'Click to have AI regenerate the proposal assets',
}

export interface ProposalNameSectionProps {
  name: string
  /** The folder the name stands for, shown under it. */
  folderPath?: string
  mode?: ProposalNameMode
  /** Required files are known to be absent: the corner correction button stands out. */
  filesMissing?: boolean
  copied?: boolean
  onCopy?: () => void
  /** Shows the corner correction button, and the full-width one in the `warning` mode. */
  onCorrect?: () => void
  /** In the `generation-failure` mode both buttons call this instead. */
  onAIRepair?: () => void
  /** English by default. */
  labels?: Partial<ProposalNameSectionLabels>
  className?: string
}

/** A proposal's name, the folder behind it and the state of its files. Import `proposal.css` once. */
export function ProposalNameSection({ name, folderPath, mode = 'complete', filesMissing = false, copied = false, onCopy, onCorrect, onAIRepair, labels, className }: ProposalNameSectionProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const repairing = mode === 'generation-failure' && Boolean(onAIRepair)
  const tone = repairing ? 'repair' : filesMissing ? 'warning' : 'normal'

  const bannerAction: { icon: LucideIcon; label: string; hint: string; className: string; onClick: () => void } | null =
    mode === 'generation-failure' && onAIRepair
      ? { icon: Sparkles, label: text.repair, hint: text.repairHint, className: 'proposal-correction-banner-action--repair', onClick: onAIRepair }
      : mode === 'warning' && onCorrect
        ? { icon: Edit, label: text.correct, hint: text.correctHint, className: 'proposal-correction-banner-action--warning', onClick: onCorrect }
        : null

  return (
    <div data-mode={mode} className={cn('proposal-name-section-surface mb-6 rounded-lg border p-4 transition-all duration-200', className)}>
      <div className="flex items-start gap-3 mb-3">
        <span className="text-sm text-muted-foreground shrink-0 pt-0.5">{text.name}:</span>

        <div className="flex-1 min-w-0">
          <code className="proposal-name-section-code block break-all rounded border px-2 py-1 font-mono text-sm">{name}</code>

          {folderPath && (
            <div className="proposal-name-section-path mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Folder className="h-3 w-3 shrink-0" />
              <code className="text-xs truncate" title={folderPath}>
                {folderPath}
              </code>
            </div>
          )}

          {mode !== 'detecting' && (
            <div data-tone={mode} className="proposal-name-status mt-1.5 flex items-center gap-1.5 text-xs">
              {mode === 'complete' ? (
                <>
                  <CheckCircle2 className="h-3 w-3" />
                  <span>{text.statusComplete}</span>
                </>
              ) : mode === 'warning' ? (
                <>
                  <AlertTriangle className="h-3 w-3" />
                  <span>{text.statusMissing}</span>
                </>
              ) : mode === 'waiting' ? (
                <>
                  <Clock className="h-3 w-3" />
                  <span>{text.statusWaiting}</span>
                </>
              ) : null}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onCorrect && (
            <CorrectionButton
              tone={tone}
              label={tone === 'repair' ? text.repair : text.needsCorrection}
              tooltip={tone === 'repair' ? text.repairHint : tone === 'warning' ? text.missingTooltip : text.correctTooltip}
              disabled={mode === 'detecting'}
              onClick={repairing ? onAIRepair : onCorrect}
            />
          )}

          <Button
            variant={copied ? 'default' : 'outline'}
            size="sm"
            onClick={onCopy}
            className={cn('shrink-0 h-7 w-7 p-0 transition-colors', copied && 'bg-green-600 hover:bg-green-700 border-green-950 dark:border-green-950 hover:border-green-700')}
            title={copied ? text.copied : text.copy}
          >
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          </Button>
        </div>
      </div>

      {mode !== 'detecting' && (
        <div className="proposal-name-section-divider pt-2 border-t">
          {mode === 'generation-failure' ? (
            <div className="space-y-2">
              <p data-tone="generation-failure" className="proposal-name-message flex items-start gap-2 text-sm">
                <Sparkles className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{text.failureTitle}</span>
              </p>
              <p data-tone="generation-failure" className="proposal-name-message-subtle text-xs">
                {text.failureContext}
              </p>
            </div>
          ) : mode === 'warning' ? (
            <div className="space-y-2">
              <p data-tone="warning" className="proposal-name-message flex items-start gap-2 text-sm">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{text.warningMessage}</span>
              </p>
              <p data-tone="warning" className="proposal-name-message-subtle text-xs">
                {text.warningContext}
              </p>
            </div>
          ) : mode === 'waiting' ? (
            <div className="space-y-1.5">
              <p data-tone="waiting" className="proposal-name-message flex items-start gap-2 text-sm text-muted-foreground">
                <Info className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{text.waitingMessage}</span>
              </p>
              <p data-tone="waiting" className="proposal-name-message-subtle text-xs">
                {text.waitingDetail}
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <p data-tone="complete" className="proposal-name-message flex items-start gap-2 text-sm text-muted-foreground">
                <Info className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{text.infoMessage}</span>
              </p>
              <p data-tone="complete" className="proposal-name-message-subtle text-xs">
                {text.infoDetail}
              </p>
            </div>
          )}
        </div>
      )}

      {bannerAction && (
        <div className="proposal-name-section-divider mt-3 border-t pt-3">
          <Button variant="outline" size="default" onClick={bannerAction.onClick} className={cn('proposal-action-surface proposal-action-surface--banner w-full justify-start gap-2', bannerAction.className)}>
            <bannerAction.icon className="proposal-action-icon h-4 w-4" />
            <span>{bannerAction.label}</span>
            <span className="proposal-action-hint ml-auto text-xs opacity-70">{bannerAction.hint}</span>
          </Button>
        </div>
      )}
    </div>
  )
}
