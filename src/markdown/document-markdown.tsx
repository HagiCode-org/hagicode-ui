import React, { Children, isValidElement, useMemo, type ReactNode } from 'react'
import ReactMarkdown, { defaultUrlTransform, type Components, type Options } from 'react-markdown'
import type { PluggableList } from 'unified'
import remarkGfm from 'remark-gfm'
import remarkCjkFriendly from 'remark-cjk-friendly'
import remarkAlert from 'remark-github-blockquote-alert'
import { reactNodeText } from '../display-text.js'
import type { OpenSpecDocumentKind } from '../openspec/document-kind.js'
import { remarkOpenSpecStructure } from '../openspec/remark-openspec-structure.js'
import { OpenSpecMark } from '../openspec/openspec-mark.js'
import { OpenSpecSection } from '../openspec/openspec-section.js'
import type { ChartRenderInput } from '../conversation/conversation-markdown.js'
import { scanFences, scanVisualizerFences } from '../conversation/visualizer-fence.js'
import { ImageLink } from './image-link.js'
import { markdownListClassName, markdownListStartStyle } from './list-class.js'
import { SEMANTIC_MARK_COMPONENTS } from './semantic-mark.js'
import { remarkSemanticEmphasis } from './remark-semantic-emphasis.js'
import { SyntaxHighlighter } from './syntax-highlighter.js'

/**
 * Styles: this component needs `@hagicode/ui/markdown-lists.css` (list markers) and `@hagicode/ui/markdown-alerts.css`
 * (GitHub alerts), plus `@hagicode/ui/openspec.css` for an OpenSpec document and `@hagicode/ui/semantic-marks.css` for
 * `semanticEmphasis`. The app imports them with its other stylesheets.
 */

/** The kinds of block an annotating caller can register. `diagram` is a `mermaid` fence or a closed `chart` fence. */
export type DocumentBlockType = 'text' | 'code' | 'diagram'

export interface DocumentBlockInput {
  /** The hast node of the element, with its source position. */
  node: unknown
  /** The element's children, as react-markdown passed them. */
  children: ReactNode
  blockType: DocumentBlockType
}

export interface DocumentBlockWrapInput extends DocumentBlockInput {
  /** The element to annotate. Return it wrapped in the caller's annotation, or unchanged. */
  wrapped: ReactNode
}

export interface DocumentMarkdownProps {
  content: string
  className?: string
  /** OpenSpec artifact profile; `generic` keeps the plain Markdown rendering. */
  documentKind?: OpenSpecDocumentKind
  /** Marks transitions, labels and disclosures; off for text the user is typing. */
  semanticEmphasis?: boolean
  /**
   * Wraps an element the caller annotates, for example to register its block and draw its annotation. The caller
   * registers the block here, so the registration and the annotation are one call. Default: returns `wrapped`.
   */
  wrapBlock?: (input: DocumentBlockWrapInput) => ReactNode
  /**
   * Registers a block the caller does not annotate: a closed `visualizer` fence, an inline code span, and a list item
   * that holds a nested list. Called before any `wrapBlock` of the same element. Default: nothing.
   */
  noteBlock?: (input: DocumentBlockInput) => void
  /** Draws a `mermaid` fence. Without it the fence is drawn as a code block. */
  renderMermaid?: (chart: string) => ReactNode
  /** Draws a closed `visualizer` fence. Without it the fence is drawn as a code block. */
  renderVisualizer?: (code: string) => ReactNode
  /** Draws a closed `chart` fence; `pending` is always false here. Without it the fence is drawn as a code block. */
  renderChart?: (input: ChartRenderInput) => ReactNode
  /** Replaces or adds element renderers, after the built-in ones. */
  components?: Components
  urlTransform?: Options['urlTransform']
}

// Custom elements emitted by remarkOpenSpecStructure. They only exist for recognized OpenSpec documents.
const OPEN_SPEC_COMPONENTS = {
  'os-section': OpenSpecSection,
  'os-mark': OpenSpecMark,
} as unknown as NonNullable<Options['components']>

const defaultUrlTransformWithHagiImages = (url: string): string => (url.startsWith('hagiimag://') ? url : defaultUrlTransform(url))

/**
 * Renders a document (a proposal, an OpenSpec file, a spec) as Markdown. Every block goes through `wrapBlock` or
 * `noteBlock`, in render order, so the caller can register it for annotation. Nothing here is app text, service or store.
 */
export const DocumentMarkdown: React.FC<DocumentMarkdownProps> = ({
  content,
  className = '',
  documentKind = 'generic',
  semanticEmphasis = false,
  wrapBlock,
  noteBlock,
  renderMermaid,
  renderVisualizer,
  renderChart,
  components: extraComponents,
  urlTransform = defaultUrlTransformWithHagiImages,
}) => {
  // The semantic plugin runs after the OpenSpec structure plugin, so keyword marks are never marked twice.
  const remarkPlugins = useMemo<PluggableList>(() => {
    const plugins: PluggableList =
      documentKind === 'generic' ? [remarkGfm, remarkCjkFriendly, remarkAlert] : [remarkGfm, remarkCjkFriendly, remarkAlert, [remarkOpenSpecStructure, { kind: documentKind }]]
    return semanticEmphasis ? [...plugins, remarkSemanticEmphasis] : plugins
  }, [documentKind, semanticEmphasis])

  // A file is complete content, so a visualizer or chart fence is drawn only once its closing marker is in the file.
  const visualizerFenceClosed = useMemo(() => scanVisualizerFences(content), [content])
  const chartFenceClosed = useMemo(() => scanFences(content, 'chart'), [content])

  const components = useMemo((): Components => {
    const wrap = (node: unknown, children: ReactNode, blockType: DocumentBlockType, wrapped: ReactNode): ReactNode =>
      wrapBlock ? wrapBlock({ node, children, blockType, wrapped }) : wrapped
    const note = (node: unknown, children: ReactNode, blockType: DocumentBlockType): void => noteBlock?.({ node, children, blockType })

    return {
      ...OPEN_SPEC_COMPONENTS,
      ...(SEMANTIC_MARK_COMPONENTS as unknown as NonNullable<Options['components']>),
      // Custom code component that handles mermaid diagrams and multi-line code
      code: ({ node, className, children, ...props }) => {
        const match = /language-(\w+)/.exec(className || '')
        const language = match ? match[1] : 'plaintext'
        const textContent = reactNodeText(children).replace(/\n$/, '')

        // A mermaid diagram is registered once, by the call that annotates it.
        if (language === 'mermaid' && renderMermaid) {
          return wrap(node, children, 'diagram', renderMermaid(textContent))
        }

        // A closed chart is one diagram block, so quoting it cites the source lines of the fence.
        if (language === 'chart' && renderChart && chartFenceClosed.get(node?.position?.start?.offset as number) === true) {
          return wrap(node, children, 'diagram', <div className="my-2">{renderChart({ code: textContent, pending: false })}</div>)
        }

        // Every other code element registers its block first. A closed visualizer, and inline code, keep only this one.
        note(node, children, language === 'mermaid' ? 'diagram' : 'code')

        // A closed visualizer fence is drawn as an isolated visual with no session.
        // An unclosed one falls through to its source, the same as the final chat message.
        if (language === 'visualizer' && renderVisualizer && visualizerFenceClosed.get(node?.position?.start?.offset as number) === true) {
          return <div className="my-2">{renderVisualizer(textContent)}</div>
        }

        // Regular code blocks - handle multi-line code
        const inline = !textContent.includes('\n')
        if (!inline) {
          return (
            <div className="code-block-wrapper">
              <SyntaxHighlighter
                language={language}
                preTag="div"
                className="rounded-md"
                customStyle={{
                  backgroundColor: 'transparent',
                  background: 'none',
                  margin: 0,
                  padding: 0,
                }}
                {...props}
              >
                {textContent}
              </SyntaxHighlighter>
              {/* Annotation wrapper for the entire code block; it registers the block a second time, as before. */}
              {wrap(node, children, 'code', <div className="invisible h-6" />)}
            </div>
          )
        }

        // Inline code
        return (
          <code className={`${className} px-1 py-0.5 bg-muted/70 text-foreground rounded text-sm`} {...props}>
            {children}
          </code>
        )
      },

      // Wrap paragraph elements with annotation support. An element with its own className (the GitHub alert title)
      // has no source position: it is drawn as the plugin set it and is not registered.
      p: ({ children, node, ...props }) => {
        if ((props as { className?: string }).className !== undefined) {
          return <p {...props}>{children}</p>
        }
        return wrap(node, children, 'text', <p className="my-2 inline" {...props}>{children}</p>)
      },

      input: ({ type, className = '', ...props }) => {
        if (type === 'checkbox') {
          // Remove disabled-related attributes to keep color of checkbox consistent
          const restProps = { ...props }
          delete restProps.disabled
          delete (restProps as Record<string, unknown>).disable
          return <input type="checkbox" readOnly={true} className={`accent-primary w-4 h-4 align-middle ${className}`} {...restProps} />
        }

        return <input type={type} className={className} {...props} />
      },

      h1: ({ children, node, ...props }) => wrap(node, children, 'text', <h1 className="text-2xl font-semibold mt-6 mb-3" {...props}>{children}</h1>),

      h2: ({ children, node, ...props }) =>
        wrap(node, children, 'text', <h2 className="text-xl font-semibold mt-5 mb-2 border-b border-border/50 pb-1" {...props}>{children}</h2>),

      h3: ({ children, node, ...props }) => wrap(node, children, 'text', <h3 className="text-lg font-semibold mt-4 mb-2" {...props}>{children}</h3>),

      h4: ({ children, node, ...props }) => wrap(node, children, 'text', <h4 className="text-base font-semibold mt-3 mb-2" {...props}>{children}</h4>),

      h5: ({ children, node, ...props }) => wrap(node, children, 'text', <h5 className="text-sm font-semibold mt-2 mb-1" {...props}>{children}</h5>),

      h6: ({ children, node, ...props }) => wrap(node, children, 'text', <h6 className="text-sm font-medium mt-2 mb-1" {...props}>{children}</h6>),

      // List items - only annotate leaf li elements (those without nested lists)
      li: ({ children, node, ...props }) => {
        // Check if this li contains nested lists (ul or ol). The check matches element types, so it sees a list only
        // when react-markdown renders the string tag; the `ul` and `ol` renderers below mean it never matches here.
        const childrenArray = Children.toArray(children)
        const hasNestedList = childrenArray.some((child) => isValidElement(child) && (child.type === 'ul' || child.type === 'ol'))

        // Only add annotation wrapper if this li doesn't have nested lists
        if (hasNestedList) {
          note(node, children, 'text')
          return (
            <li className="my-1" {...props}>
              {children}
            </li>
          )
        }

        return wrap(
          node,
          children,
          'text',
          <li className="my-1" {...props}>
            {children}
          </li>,
        )
      },

      // Blockquotes
      blockquote: ({ children, node, ...props }) =>
        wrap(
          node,
          children,
          'text',
          <blockquote className="my-2 rounded-xl border border-border/50 bg-muted/40 px-4 py-3 italic text-foreground/90" {...props}>
            {children}
          </blockquote>,
        ),

      // Tables
      table: ({ children }) => (
        <div className="my-3 overflow-x-auto rounded-lg border border-border/50">
          <table className="min-w-full border-collapse [&_tr:last-child_td]:border-b-0">{children}</table>
        </div>
      ),

      th: ({ children }) => <th className="border-b border-border/50 bg-muted/60 px-4 py-2 text-left font-semibold">{children}</th>,

      td: ({ children }) => <td className="border-b border-border/35 px-4 py-2 align-top">{children}</td>,

      // Other elements that don't need line numbers
      ul: ({ children, ...props }) => {
        const listClass = markdownListClassName('ul', props)
        return <ul className={`${listClass ?? 'list-disc ml-6'} my-2 space-y-1`}>{children}</ul>
      },

      ol: ({ children, ...props }) => {
        const listClass = markdownListClassName('ol', props)
        return (
          <ol className={`${listClass ?? 'list-decimal ml-6'} my-2 space-y-1`} style={listClass ? markdownListStartStyle(props) : undefined}>
            {children}
          </ol>
        )
      },

      a: ({ children, href }) =>
        href?.startsWith('hagiimag://') ? (
          <ImageLink href={href}>{children}</ImageLink>
        ) : (
          <a href={href} className="text-blue-700 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-600 underline" target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        ),

      img: ({ src, alt }) => (src?.startsWith('hagiimag://') ? <ImageLink href={src}>{alt}</ImageLink> : <img src={src} alt={alt} className="max-w-full rounded-lg" />),

      pre: ({ children, node }) => wrap(node, children, 'text', <div className="my-2">{children}</div>),

      ...extraComponents,
    }
  }, [wrapBlock, noteBlock, renderMermaid, renderVisualizer, visualizerFenceClosed, renderChart, chartFenceClosed, extraComponents])

  return (
    <div className={`markdown-content prose prose-sm dark:prose-invert max-w-none ${className}`}>
      <ReactMarkdown remarkPlugins={remarkPlugins} components={components} urlTransform={urlTransform}>
        {content}
      </ReactMarkdown>
    </div>
  )
}
