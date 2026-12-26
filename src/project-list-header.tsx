import { ChevronLeft, PlusIcon } from 'lucide-react'
import { memo } from 'react'
import { Button } from './button.js'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.js'

export interface ProjectListHeaderProps {
  onNewProject?: () => void
  onCollapse?: () => void
  title?: string
  newProjectLabel?: string
  collapseLabel?: string
  /** Tour anchor of the new-project button. */
  'data-tour'?: string
}

/** The header of a project list: title, new-project button (with its tooltip) and collapse button. */
export const ProjectListHeader = memo(function ProjectListHeader({ onNewProject, onCollapse, title, newProjectLabel = 'New Project', collapseLabel = 'Collapse project list', 'data-tour': tour }: ProjectListHeaderProps) {
  return (
    <div className="flex flex-row items-center justify-between !px-3 !py-1 !gap-0 shrink-0 border-b border-border bg-background text-foreground">
      <h3 className="text-sm font-medium">{title || 'Projects'}</h3>
      <div className="flex items-center gap-1.5">
        {/* New Project Button */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="default" size="icon" onClick={onNewProject} className="h-7 w-7" aria-label={newProjectLabel} data-tour={tour}>
              <PlusIcon className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent sideOffset={8}>
            <p className="text-xs font-medium">{newProjectLabel}</p>
          </TooltipContent>
        </Tooltip>
        {/* Collapse Button */}
        <Button variant="outline" size="icon" onClick={onCollapse} className="h-7 w-7" aria-label={collapseLabel}>
          <ChevronLeft className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  )
})
