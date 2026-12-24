import React from 'react'
import { Badge } from '../badge.js'
import { cn } from '../utils.js'
import type { StatusConfig } from './tool-status-config.js'

interface ToolCallSummaryStatusBadgeProps {
  config: StatusConfig
  label: string
  className?: string
}

export const ToolCallSummaryStatusBadge: React.FC<ToolCallSummaryStatusBadgeProps> = ({ config, label, className }) => {
  const StatusIcon = config.icon

  return (
    <Badge
      variant={config.variant}
      className={cn('inline-flex h-auto shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6875rem] font-medium', config.summaryPresentation.statusBadgeClassName, className)}
    >
      <StatusIcon className={cn('size-3.5', config.animated ? 'animate-spin' : '')} />
      <span>{label}</span>
    </Badge>
  )
}
