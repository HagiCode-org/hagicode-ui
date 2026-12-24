import React, { useState } from 'react'
import { useUiText } from '../ui-text.js'
import { ChevronDown } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../collapsible.js'
import { cn } from '../utils.js'
import { useOpenSpecFold } from './openspec-fold-context.js'

/**
 * A `##`, `### Requirement:` or `#### Scenario:` section of an OpenSpec document. The heading stays visible and the
 * chevron sits beside it. The body stays mounted when folded, so its blocks keep their annotations.
 */

export interface OpenSpecSectionProps {
  children?: React.ReactNode
  'data-kind'?: string
  'data-title'?: string
  'data-section-key'?: string
  'data-role'?: string
  'data-edge'?: string
  'data-effect'?: string
  'data-label'?: string
  'data-done'?: string
  'data-total'?: string
}

export const OpenSpecSection: React.FC<OpenSpecSectionProps> = ({ children, ...attributes }) => {
  const t = useUiText()
  const fold = useOpenSpecFold()

  const kind = attributes['data-kind']
  const title = attributes['data-title'] ?? ''
  const sectionKey = attributes['data-section-key'] ?? ''
  const done = Number(attributes['data-done'] ?? 0)
  const total = Number(attributes['data-total'] ?? 0)
  const foldable = kind !== 'section' || Boolean(attributes['data-role']) || Boolean(attributes['data-effect'])
  const defaultExpanded = !(kind === 'group' && total > 0 && done === total)

  const [localExpanded, setLocalExpanded] = useState(defaultExpanded)
  const expanded = fold ? fold.isExpanded(sectionKey, defaultExpanded) : localExpanded
  const setExpanded = (next: boolean) => {
    if (fold) {
      fold.setExpanded(sectionKey, next)
    } else {
      setLocalExpanded(next)
    }
  }

  // react-markdown also passes its `node` object; only the data attributes belong on the section element.
  const dataAttributes = Object.fromEntries(Object.entries(attributes).filter(([name]) => name.startsWith('data-')))

  const nodes = React.Children.toArray(children).filter((child) => !(typeof child === 'string' && child.trim() === ''))
  const [heading, ...body] = nodes

  // The heading's own slot or effect tints the whole header row (chevron, title and count), so the row reads as one bar.
  // A requirement inherits its delta effect for the label only; it gets no bar.
  const headingProps = React.isValidElement(heading) ? (heading.props as Record<string, string | undefined>) : {}
  const bar = headingProps['data-slot'] ?? (kind === 'section' ? headingProps['data-effect'] : undefined)

  if (!foldable) {
    return (
      <div className="os-section" {...dataAttributes}>
        {children}
      </div>
    )
  }

  const toggleLabel = expanded
    ? t('proposal.thirdArea.fileViewer.collapseSection', { title, defaultValue: 'Collapse {{title}}' })
    : t('proposal.thirdArea.fileViewer.expandSection', { title, defaultValue: 'Expand {{title}}' })

  return (
    <Collapsible className={cn('os-section', 'os-section-foldable')} open={expanded} onOpenChange={setExpanded} {...dataAttributes}>
      <div className="os-section-header" data-bar={bar}>
        <CollapsibleTrigger className="os-section-toggle" aria-label={toggleLabel}>
          <ChevronDown aria-hidden="true" className="os-section-chevron h-4 w-4" />
        </CollapsibleTrigger>
        <div className="os-section-heading">{heading}</div>
        {total > 0 && (
          <span className="os-section-count" title={t('proposal.thirdArea.fileViewer.progress', { done, total, defaultValue: '{{done}}/{{total}} done' })}>
            {done === total ? '✓ ' : ''}
            {done}/{total}
          </span>
        )}
      </div>
      <CollapsibleContent forceMount className="os-section-body" hidden={!expanded}>
        <div className="os-section-body-inner">{body}</div>
      </CollapsibleContent>
    </Collapsible>
  )
}
