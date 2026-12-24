import React from 'react'
import ReactMarkdown, { defaultUrlTransform, type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkCjkFriendly from 'remark-cjk-friendly'
import { ImageLink } from './image-link.js'
import { markdownListClassName, markdownListStartStyle } from './list-class.js'

/**
 * Styles: `@hagicode/ui/markdown-lists.css` for list markers. Text: none. Images: `hagiimag://` links need an
 * `ImageLinkProvider` above it.
 */

export interface DescriptionMarkdownProps {
  content: string
  className?: string
}

/**
 * Simple markdown renderer for session descriptions.
 * Renders markdown with basic styling, without annotation support.
 */
export const DescriptionMarkdown: React.FC<DescriptionMarkdownProps> = ({ content, className = '' }) => {
  const components: Components = {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- node is taken out so the AST node is not forwarded to the DOM element
    code: ({ node, inline, className, children, ...props }: { node?: unknown; inline?: boolean; className?: string; children?: React.ReactNode }) => {
      const match = /language-(\w+)/.exec(className || '')

      return !inline && match ? (
        <code className={`${className} block bg-muted px-3 py-2 rounded text-sm my-2 overflow-x-auto`} {...props}>
          {children}
        </code>
      ) : (
        <code className={`${className} px-1 py-0.5 bg-muted rounded text-sm`} {...props}>
          {children}
        </code>
      )
    },
    p: ({ children }) => <p className="my-2">{children}</p>,
    ul: ({ children, ...props }) => {
      const listClass = markdownListClassName('ul', props)
      return <ul className={`my-2 space-y-1 ${listClass ?? 'ml-4 list-outside list-disc pl-5'}`}>{children}</ul>
    },
    ol: ({ children, ...props }) => {
      const listClass = markdownListClassName('ol', props)
      return (
        <ol className={`my-2 space-y-1 ${listClass ?? 'ml-4 list-outside list-decimal pl-5'}`} style={listClass ? markdownListStartStyle(props) : undefined}>
          {children}
        </ol>
      )
    },
    h1: ({ children }) => <h1 className="text-xl font-semibold mt-4 mb-2">{children}</h1>,
    h2: ({ children }) => <h2 className="text-lg font-semibold mt-3 mb-2">{children}</h2>,
    h3: ({ children }) => <h3 className="text-base font-semibold mt-2 mb-1">{children}</h3>,
    h4: ({ children }) => <h4 className="text-sm font-semibold mt-2 mb-1">{children}</h4>,
    blockquote: ({ children }) => <blockquote className="my-2 rounded-xl border border-border/70 bg-muted/35 px-4 py-3 italic text-muted-foreground">{children}</blockquote>,
    a: ({ children, href }) =>
      href?.startsWith('hagiimag://') ? (
        <ImageLink href={href}>{children}</ImageLink>
      ) : (
        <a href={href} className="text-primary-text hover:underline" target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      ),
    img: ({ src, alt }) => (src?.startsWith('hagiimag://') ? <ImageLink href={src}>{alt}</ImageLink> : <img src={src} alt={alt} className="max-w-full rounded-lg" />),
    table: ({ children }) => (
      <div className="overflow-x-auto my-2">
        <table className="min-w-full border-collapse">{children}</table>
      </div>
    ),
    th: ({ children }) => <th className="border border-border px-3 py-1 text-left font-semibold bg-muted">{children}</th>,
    td: ({ children }) => <td className="border border-border px-3 py-1">{children}</td>,
  }

  return (
    <div className={`description-markdown prose prose-sm dark:prose-invert max-w-none ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkCjkFriendly]} components={components} urlTransform={(url) => (url.startsWith('hagiimag://') ? url : defaultUrlTransform(url))}>
        {content}
      </ReactMarkdown>
    </div>
  )
}
