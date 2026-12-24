import React from 'react'
import type { ToolCall } from '../tool-types.js'
import { GenericResultDisplay } from './generic-result-display.js'
import { WriteResultDisplay } from './write-result-display.js'
import { EditResultDisplay } from './edit-result-display.js'
import { TaskResultDisplay } from './task-result-display.js'
import { ReadResultDisplay } from './read-result-display.js'
import { BashResultDisplay } from './bash-result-display.js'
import { GlobResultDisplay } from './glob-result-display.js'
import { GrepResultDisplay } from './grep-result-display.js'
import { getToolDisplayName } from '../tool-access.js'
import { getToolRendererId, type ToolRendererId } from '../tool-kind.js'
import { useUiText } from '../../ui-text.js'

interface ToolResultRouterProps {
  tool: ToolCall
}

/** Component behind each renderer id of the kind registry. */
const RENDERERS: Record<ToolRendererId, React.FC<{ tool: ToolCall }>> = {
  shell: BashResultDisplay,
  read: ReadResultDisplay,
  write: WriteResultDisplay,
  edit: EditResultDisplay,
  search: GrepResultDisplay,
  glob: GlobResultDisplay,
  subagent: TaskResultDisplay,
  generic: GenericResultDisplay,
}

/**
 * ToolResultRouter - Routes tool results to appropriate display component based on tool type.
 *
 * This component acts as a dispatcher that examines the tool name/type and renders
 * the appropriate specialized display component. It provides a fallback to
 * GenericResultDisplay for unsupported tool types.
 */
export const ToolResultRouter: React.FC<ToolResultRouterProps> = React.memo(({ tool }) => {
  const t = useUiText()

  // The renderer follows the canonical kind, a registered MCP action, or a per-name override; never the provider.
  const Renderer = RENDERERS[getToolRendererId(tool)]

  return (
    <div
      className="tool-result-display min-w-0"
      role="region"
      aria-label={t('chat.toolResults.common.resultRegionAriaLabel', {
        tool: getToolDisplayName(tool),
      })}
    >
      <Renderer tool={tool} />
    </div>
  )
})

ToolResultRouter.displayName = 'ToolResultRouter'
