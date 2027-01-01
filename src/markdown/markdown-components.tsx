import { Children, isValidElement, type ReactElement, type ReactNode } from 'react'
import type { Components } from 'react-markdown'
import { reactNodeText } from '../display-text.js'
import { CodeBlock } from './code-block.js'
import { markdownListClassName, markdownListStartStyle } from './list-class.js'
import { SEMANTIC_MARK_COMPONENTS } from './semantic-mark.js'

/**
 * Link classes. The colour and hover are important because prose themes colour and fade `a` with more specific rules;
 * a hover keeps full opacity and moves toward the foreground, so it never lowers contrast. `--link-fg` and
 * `--link-ring` can be overridden for links on a tinted surface.
 */
export const MARKDOWN_LINK_CLASS = [
  '[--link-fg:var(--primary-text)]',
  '[--link-ring:var(--ring)]',
  'text-primary-text',
  'text-[color:var(--link-fg)]!',
  'hover:text-[color:color-mix(in_oklab,var(--link-fg)_70%,var(--foreground))]!',
  '[&:hover]:opacity-100!',
  'underline underline-offset-2 decoration-1 hover:decoration-2',
  'rounded-sm',
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2',
  'focus-visible:outline-[color:var(--link-ring)]',
].join(' ')

const BLOCK_LEVEL_MARKDOWN_TAGS = new Set(['p', 'div', 'pre', 'ul', 'ol', 'li', 'blockquote', 'table', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'])

function isBlockLevelMarkdownChild(child: ReactNode): boolean {
  if (!isValidElement(child)) return false
  const tagName = (child.props as { node?: { tagName?: string } }).node?.tagName
  if (typeof tagName === 'string' && BLOCK_LEVEL_MARKDOWN_TAGS.has(tagName)) return true
  return typeof child.type === 'string' && BLOCK_LEVEL_MARKDOWN_TAGS.has(child.type)
}

// react-markdown keeps the source newlines between block children as text nodes, which `whitespace-pre-wrap` draws as
// blank lines. Inline-only containers keep every child, so soft line breaks survive.
export function dropStructuralWhitespace(children: ReactNode): ReactNode {
  const childArray = Children.toArray(children)
  if (!childArray.some(isBlockLevelMarkdownChild)) return children
  return childArray.filter((child) => typeof child !== 'string' || child.trim() !== '')
}

/** The `data-*` attributes remark plugins set on an element. `data-step-text` is a prop for callers, not markup. */
export function markdownDataAttributes(props: object): Record<string, string> {
  return Object.fromEntries(
    Object.entries(props).filter((entry): entry is [string, string] => entry[0].startsWith('data-') && entry[0] !== 'data-step-text' && typeof entry[1] === 'string'),
  )
}

export interface MarkdownCodeBlockInfo {
  code: string
  /** The fence's language, or an empty string. */
  language: string
  /** Where the fence starts in the source. */
  offset?: number
}

export interface MarkdownComponentsOptions {
  /** Rewrites the content of paragraphs, headings, table cells, quotes and list items, for example to link paths. */
  transformText?: (children: ReactNode, keyPrefix: string) => ReactNode
  /** Draws a fenced block, for example as a diagram. Return `undefined` to keep the code block. */
  renderCodeBlock?: (info: MarkdownCodeBlockInfo) => ReactNode | undefined
  /** Offsets of the collapsed blocks the reader opened. Pass it when the components are rebuilt while shown. */
  openedCodeBlocks?: Set<number>
}

/**
 * The element renderers of HagiCode Markdown, for `react-markdown`. Spread the result and replace the entries an app
 * handles itself.
 */
export function createMarkdownComponents({ transformText = (children) => children, renderCodeBlock, openedCodeBlocks }: MarkdownComponentsOptions = {}): Components {
  return {
    ...SEMANTIC_MARK_COMPONENTS,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- `node` is react-markdown's hast node; keep it out of the DOM
    code: ({ className, children, node: _node, ...props }) => (
      <code className={`${className ?? ''} px-1 py-0.5 bg-muted rounded text-sm`} {...props}>
        {children}
      </code>
    ),
    // Fenced code is handled here because react-markdown routes block code through <pre>.
    pre: ({ children, node }) => {
      const codeChild = Children.only(children)
      if (!isValidElement(codeChild)) {
        return <pre className="my-2 whitespace-pre-wrap font-mono text-sm bg-muted p-4 rounded-md overflow-x-auto">{children}</pre>
      }
      const codeProps = (codeChild as ReactElement<{ className?: string; children?: ReactNode; node?: { data?: { meta?: string | null } } }>).props
      const language = /language-(\w+)/.exec(codeProps.className || '')?.[1] ?? ''
      const code = reactNodeText(codeProps.children).replace(/\n$/, '')
      const custom = renderCodeBlock?.({ code, language, offset: node?.position?.start?.offset })
      if (custom !== undefined) return <>{custom}</>
      // `collapsed` after the language, as in ```json collapsed, starts the block folded.
      const collapsible = /(?:^|\s)collapsed(?:\s|$)/.test(codeProps.node?.data?.meta ?? '')
      const offset = node?.position?.start?.offset ?? -1
      return (
        <CodeBlock
          className="my-2"
          code={code}
          language={language}
          collapsible={collapsible}
          defaultOpen={openedCodeBlocks?.has(offset)}
          onOpenChange={(open) => (open ? openedCodeBlocks?.add(offset) : openedCodeBlocks?.delete(offset))}
        />
      )
    },
    table: ({ children }) => (
      <div className="overflow-x-auto my-2 max-w-full">
        <table className="min-w-full border-collapse border border-border">{children}</table>
      </div>
    ),
    th: ({ children }) => <th className="border border-border/80 bg-muted/80 px-4 py-2 font-semibold">{transformText(children, 'table-header')}</th>,
    td: ({ children }) => <td className="border border-border px-4 py-2">{transformText(children, 'table-cell')}</td>,
    blockquote: ({ children }) => (
      <blockquote className="my-2 whitespace-pre-wrap break-words rounded-xl border border-primary/20 bg-primary/[0.04] px-4 py-3 italic text-foreground/90">
        {transformText(dropStructuralWhitespace(children), 'blockquote')}
      </blockquote>
    ),
    // `md-list` draws the markers (markdown-lists.css). A list with its own treatment gets no class and keeps the
    // browser marker. A nested list inherits `pre-wrap`, so the newlines between its items are dropped too.
    ul: ({ children, ...props }) => (
      <ul className={`${markdownListClassName('ul', props) ?? 'list-disc'} my-2 space-y-1`} {...markdownDataAttributes(props)}>
        {dropStructuralWhitespace(children)}
      </ul>
    ),
    ol: ({ children, ...props }) => {
      const listClass = markdownListClassName('ol', props)
      return (
        <ol className={`${listClass ?? 'list-decimal'} my-2 space-y-1`} style={listClass ? markdownListStartStyle(props) : undefined} {...markdownDataAttributes(props)}>
          {dropStructuralWhitespace(children)}
        </ol>
      )
    },
    li: ({ children, ...props }) => (
      <li className="whitespace-pre-wrap break-words" {...markdownDataAttributes(props)}>
        {transformText(dropStructuralWhitespace(children), 'list-item')}
      </li>
    ),
    h1: ({ children }) => <h1 className="text-2xl font-semibold mt-6 mb-3">{transformText(children, 'heading-1')}</h1>,
    h2: ({ children }) => <h2 className="text-xl font-semibold mt-5 mb-2 border-b border-border pb-1">{transformText(children, 'heading-2')}</h2>,
    h3: ({ children, ...props }) => (
      <h3 className="text-lg font-semibold mt-4 mb-2" {...markdownDataAttributes(props)}>
        {transformText(children, 'heading-3')}
      </h3>
    ),
    // `className` is forwarded for the alert title, which remark-github-blockquote-alert sets.
    p: ({ children, className, ...props }) => (
      <p className={`my-2 whitespace-pre-wrap break-words${className ? ` ${className}` : ''}`} {...markdownDataAttributes(props)}>
        {transformText(children, 'paragraph')}
      </p>
    ),
    a: ({ children, href }) => (
      <a href={href} className={MARKDOWN_LINK_CLASS} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ),
  }
}
