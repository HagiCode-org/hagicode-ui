import { memo, useMemo } from 'react'
import ReactMarkdown, { type Components, type Options } from 'react-markdown'
import remarkCjkFriendly from 'remark-cjk-friendly'
import remarkGfm from 'remark-gfm'
import remarkAlert from 'remark-github-blockquote-alert'
import { cn } from '../utils.js'
import { createMarkdownComponents, type MarkdownComponentsOptions } from './markdown-components.js'

/** GFM, CJK-friendly emphasis and GitHub alerts. */
export const MARKDOWN_REMARK_PLUGINS: NonNullable<Options['remarkPlugins']> = [remarkGfm, remarkCjkFriendly, remarkAlert]

export interface MarkdownProps extends MarkdownComponentsOptions {
  content: string
  className?: string
  /** Replaces single element renderers. */
  components?: Components
  /** Plugins that run after the default ones. */
  remarkPlugins?: Options['remarkPlugins']
  urlTransform?: Options['urlTransform']
}

/** Renders Markdown with the HagiCode styles. Import `@hagicode/ui/markdown.css` once. */
export const Markdown = memo(function Markdown({ content, className, components, remarkPlugins, urlTransform, transformText, renderCodeBlock }: MarkdownProps) {
  const merged = useMemo(() => ({ ...createMarkdownComponents({ transformText, renderCodeBlock }), ...components }), [components, transformText, renderCodeBlock])
  const plugins = useMemo(() => (remarkPlugins ? [...MARKDOWN_REMARK_PLUGINS, ...remarkPlugins] : MARKDOWN_REMARK_PLUGINS), [remarkPlugins])

  return (
    <div className={cn('markdown-content prose prose-sm dark:prose-invert max-w-none overflow-hidden', className)}>
      <ReactMarkdown remarkPlugins={plugins} components={merged} urlTransform={urlTransform}>
        {content}
      </ReactMarkdown>
    </div>
  )
})
