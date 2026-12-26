import React from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../dialog.js'
import { useUiText } from '../ui-text.js'

export interface ToolCallListItem {
  id: string
  /** Accessible name of the entry. */
  label: string
  /** The call as a card, such as `ToolSummaryCard`. */
  card: React.ReactNode
}

export interface ToolCallListDialogProps {
  items: readonly ToolCallListItem[]
  isOpen: boolean
  onClose: () => void
}

/**
 * Every call of a turn in one scrolling list, for a group too long to show in the transcript. A card closes the dialog
 * itself, through `onClose`, before it opens anything else.
 *
 * Text: `UiTextProvider`.
 */
export const ToolCallListDialog: React.FC<ToolCallListDialogProps> = ({ items, isOpen, onClose }) => {
  const t = useUiText()

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent id="conversation-tool-call-list-modal" closeLabel={t('common.close')} className="max-h-[80vh] max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t('chat.toolCalls.dialogTitle', { count: items.length })}</DialogTitle>
          <DialogDescription className="sr-only">{t('chat.toolCalls.dialogDescription')}</DialogDescription>
        </DialogHeader>

        <div className="max-h-[60vh] space-y-2 overflow-y-auto" role="list" aria-label={t('chat.toolCalls.listAriaLabel')}>
          {items.map((item) => (
            <div key={item.id} role="listitem" aria-label={item.label}>
              {item.card}
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
