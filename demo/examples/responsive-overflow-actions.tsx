import { ResponsiveOverflowActions } from '@hagicode/ui/responsive-overflow-actions'
import { StandardActionButton } from '@hagicode/ui/standard-action-button'

export default function Example() {
  return (
    <div className="flex w-full max-w-xs resize-x overflow-auto rounded-lg border p-2">
      <ResponsiveOverflowActions moreButtonLabel="More actions">
        {['Commit', 'Push', 'Archive', 'Delete'].map((label) => (
          <StandardActionButton key={label} tone="neutral">
            {label}
          </StandardActionButton>
        ))}
      </ResponsiveOverflowActions>
    </div>
  )
}
