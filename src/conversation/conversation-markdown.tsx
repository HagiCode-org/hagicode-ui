import React, { Children, cloneElement, isValidElement, memo, useMemo, type ReactNode, useRef } from 'react'
import ReactMarkdown, { defaultUrlTransform, type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkCjkFriendly from 'remark-cjk-friendly'
import remarkAlert from 'remark-github-blockquote-alert'
import { CopyButton } from '../markdown/copy-button.js'
import { createMarkdownComponents, dropStructuralWhitespace, MARKDOWN_LINK_CLASS, type MarkdownCodeBlockInfo } from '../markdown/markdown-components.js'
import { remarkSemanticEmphasis } from '../markdown/remark-semantic-emphasis.js'
import { isWindowsDrivePath, parseConversationLocalPathText, parseLocalPathLinkTarget, parseWholeLocalPathText, type ServerPlatform } from './local-path-parser.js'
import { LocalPathLink } from './local-path-link.js'
import { isLocalImageSegment, localImageFileName, resolveLocalImageFootnote, type LocalImageFootnoteContext } from './message-image-references.js'
import { LocalImageFootnoteMarker } from './message-image-thumbnails.js'
import { remarkFinalResponseSections, type FinalResponseSectionKey } from './final-response-sections.js'
import { finalResponseAttributes, remarkFinalResponseShapes } from './final-response-shapes.js'
import { FinalResponseSection } from './final-response-section.js'
import { NextStepStepItem } from './next-step-item.js'
import { remarkStageResultSections, type StageResultTone } from './stage-result-sections.js'
import { remarkStageResultFacts } from './stage-result-facts.js'
import { remarkStageResultParts } from './stage-result-parts.js'
import { StageResultCard } from './stage-result-card.js'
import { remarkPromptSections, type PromptSectionKey } from './prompt-sections.js'
import { PromptSection } from './prompt-section.js'
import { scanFences, scanVisualizerFences } from './visualizer-fence.js'

/**
 * Styles: this component needs `@hagicode/ui/markdown-lists.css` and `@hagicode/ui/markdown-alerts.css` (GitHub alerts),
 * and `@hagicode/ui/final-response.css`, `@hagicode/ui/stage-result.css` for the structured sections. The app imports
 * them with its other stylesheets. The package's `markdown-components` carry the shared classes.
 */

/**
 * The package's link classes, plus a deeper tone inside a Next step: the row has its own primary or foreground tint,
 * where the plain primary text drops to about 4:1, so the link mixes in the foreground (5.4:1 or better) and gets a
 * foreground focus ring (the ring token is 2.7:1 on that tint).
 */
const APP_LINK_CLASS = [
  MARKDOWN_LINK_CLASS,
  '[section[data-final-section=next-step]_&]:[--link-fg:color-mix(in_oklab,var(--primary-text)_60%,var(--foreground))]',
  '[section[data-final-section=next-step]_&]:[--link-ring:var(--foreground)]',
].join(' ')

/** urlTransform that allows file:// and Windows drive targets (needed for local-path links) while delegating everything else to react-markdown's defaultUrlTransform (which blocks javascript:, data:, etc.). */
function urlTransformWithLocalPaths(url: string): string {
  if (/^file:\/\//i.test(url) || isWindowsDrivePath(url)) {
    return url
  }
  return defaultUrlTransform(url)
}

// Module-level so react-markdown does not see a new plugin array on every render.
const REMARK_PLUGINS = [remarkGfm, remarkCjkFriendly, remarkAlert, remarkStageResultSections, remarkStageResultFacts, remarkStageResultParts, remarkFinalResponseSections, remarkFinalResponseShapes]
// Prompt-section grouping is role-gated by the caller (user text blocks only).
const REMARK_PLUGINS_WITH_PROMPT_SECTIONS = [...REMARK_PLUGINS, remarkPromptSections]
// Semantic marks are opt-in per call site and never combined with prompt sections (user text).
const REMARK_PLUGINS_WITH_SEMANTIC_EMPHASIS = [...REMARK_PLUGINS, remarkSemanticEmphasis]

export interface VisualizerRenderInput {
  code: string
  /** True while the fence has no closing marker yet (the message is still streaming). */
  pending: boolean
  sessionId?: string
}

export interface ChartRenderInput {
  /** The body of the fence: the chart declaration as the message wrote it. */
  code: string
  /** True while the fence has no closing marker yet (the message is still streaming). */
  pending: boolean
}

export interface ConversationTimestampDisplay {
  /** The short text shown in the controls. */
  display: string
  /** The full text, shown as the tooltip. */
  full: string
}

export interface ConversationMarkdownProps {
  content: string
  timestamp?: string
  className?: string
  sessionId?: string
  sessionTitle?: string
  /** Not read by the component; kept so the props match the app's renderer. */
  currentInterfaceLanguage?: string
  /** Set only for user text blocks: groups the boundary sections of an expanded prompt. */
  promptSections?: boolean
  /** Set for AI-authored prose: marks transitions, labels and disclosures. Never set together with promptSections. */
  semanticEmphasis?: boolean
  /** True while the message is still streaming. An unclosed `visualizer` or `chart` fence waits for its end only then. */
  isStreaming?: boolean
  /**
   * Set by a message that shows image footnotes. An image path then becomes a numbered marker linking to its footer
   * entry, and never a path-open action. Without it, every path keeps its existing local-path behavior.
   */
  imageFootnotes?: LocalImageFootnoteContext
  /**
   * The id of the message this markdown belongs to. Its `Next step` items become selection controls when the panel
   * provides a selection context; without one (or without this id) they render as static list items.
   */
  messageId?: string
  /** The server platform, used to recognise local paths (`C:\...`, `/...`). */
  platform: ServerPlatform
  /**
   * Draws a `mermaid` fence. The app passes its diagram (with expand on double click). Without it the fence stays a
   * code block.
   */
  renderMermaid?: (chart: string) => ReactNode
  /**
   * Draws a `visualizer` fence. Without it the fence stays a code block. A fence without a closing marker is drawn only
   * while `isStreaming`; otherwise it falls back to its source.
   */
  renderVisualizer?: (input: VisualizerRenderInput) => ReactNode
  /**
   * Draws a `chart` fence; the app also shows the source for a declaration it cannot draw. Without it the fence stays a
   * code block. A fence without a closing marker is drawn only while `isStreaming`; otherwise it falls back to its source.
   */
  renderChart?: (input: ChartRenderInput) => ReactNode
  /**
   * Formats the timestamp shown in the controls. Without it no timestamp is shown. Returns `null` for an invalid value.
   */
  formatTimestamp?: (timestamp: string) => ConversationTimestampDisplay | null
}

/**
 * Markdown of a conversation message: the HagiCode structure (final-response, stage-result and prompt sections), local
 * path links and image footnotes, and the copy and timestamp controls. The app supplies the pieces that need its
 * services: `platform`, the diagram, visualizer and chart renderers, and the timestamp formatter. Wrap it in `UiTextProvider`,
 * `ColorModeProvider` and, for path links, `LocalPathProvider`.
 */
export const ConversationMarkdown: React.FC<ConversationMarkdownProps> = memo(
  ({
    content,
    timestamp,
    className = '',
    sessionId,
    sessionTitle,
    promptSections = false,
    semanticEmphasis = false,
    isStreaming = false,
    imageFootnotes,
    messageId,
    platform,
    renderMermaid,
    renderVisualizer,
    renderChart,
    formatTimestamp,
  }) => {
    const visualizerFenceClosed = useMemo(() => scanVisualizerFences(content), [content])
    const chartFenceClosed = useMemo(() => scanFences(content, 'chart'), [content])

    const extractTextContent = (children: React.ReactNode): string =>
      Children.toArray(children)
        .map((child) => {
          if (typeof child === 'string' || typeof child === 'number') {
            return String(child)
          }

          if (!isValidElement(child)) {
            return ''
          }

          return extractTextContent((child.props as { children?: React.ReactNode }).children)
        })
        .join('')

    // An image path is a footnote when the message provides one. Without a visible entry it stays plain text.
    const renderImageReference = (rawPath: string, displayText: string): React.ReactNode => {
      const footnote = imageFootnotes ? resolveLocalImageFootnote(imageFootnotes, rawPath) : null
      if (!footnote) {
        return displayText
      }

      return (
        <>
          {displayText}
          <LocalImageFootnoteMarker ordinal={footnote.ordinal} targetId={footnote.targetId} fileName={localImageFileName(rawPath)} />
        </>
      )
    }

    const renderTextWithLocalPathLinks = (text: string, keyPrefix: string): React.ReactNode => {
      const segments = parseConversationLocalPathText(text, { platform })
      if (segments.length === 1 && segments[0]?.type === 'text') {
        return text
      }

      return segments.map((segment, index) => {
        if (segment.type === 'text') {
          return <React.Fragment key={`${keyPrefix}-text-${index}`}>{segment.value}</React.Fragment>
        }

        if (imageFootnotes && isLocalImageSegment(segment)) {
          return <React.Fragment key={`${keyPrefix}-image-${index}`}>{renderImageReference(segment.rawPath, segment.displayText)}</React.Fragment>
        }

        return (
          <LocalPathLink key={`${keyPrefix}-path-${index}`} rawPath={segment.rawPath} displayText={segment.displayText} pathKind={segment.pathKind} sessionId={sessionId} sessionTitle={sessionTitle} />
        )
      })
    }

    const replaceLocalPathsInChildren = (children: React.ReactNode, keyPrefix: string): React.ReactNode =>
      Children.map(children, (child, index) => {
        const childKeyPrefix = `${keyPrefix}-${index}`
        if (typeof child === 'string') {
          return renderTextWithLocalPathLinks(child, childKeyPrefix)
        }

        if (typeof child === 'number' || !isValidElement(child)) {
          return child
        }

        const childProps = child.props as { children?: React.ReactNode; node?: { tagName?: string } }
        const markdownTagName = childProps.node?.tagName
        if ((typeof child.type === 'string' && ['a', 'button', 'code', 'pre'].includes(child.type)) || (typeof markdownTagName === 'string' && ['a', 'code', 'pre'].includes(markdownTagName))) {
          return child
        }

        const elementChildren = childProps.children
        if (elementChildren === undefined) {
          return child
        }

        return cloneElement(child as React.ReactElement<{ children?: React.ReactNode }>, {
          children: replaceLocalPathsInChildren(elementChildren, childKeyPrefix),
        })
      })

    // A fence this renderer does not draw returns undefined, and the package draws it as a code block.
    const renderCodeBlock = ({ code, language, offset }: MarkdownCodeBlockInfo): ReactNode => {
      if (language === 'mermaid' && renderMermaid) {
        return <div className="my-2">{renderMermaid(code)}</div>
      }

      // A fence without a known closing marker is never drawn: it waits while streaming and falls back to its source once final.
      if (language === 'visualizer' && renderVisualizer) {
        const closed = visualizerFenceClosed.get(offset as number) === true
        if (closed || isStreaming) {
          return <div className="my-2">{renderVisualizer({ code, pending: !closed, sessionId })}</div>
        }
      }

      if (language === 'chart' && renderChart) {
        const closed = chartFenceClosed.get(offset as number) === true
        if (closed || isStreaming) {
          return <div className="my-2">{renderChart({ code, pending: !closed })}</div>
        }
      }

      return undefined
    }

    // A streaming message rebuilds the components, which remounts its blocks; this keeps the opened ones open.
    const openedCodeBlocks = useRef(new Set<number>()).current

    // Memoize the components to prevent re-creation
    const components = useMemo(
      (): Components => ({
        ...createMarkdownComponents({ transformText: replaceLocalPathsInChildren, renderCodeBlock, openedCodeBlocks }),
        // `node` is react-markdown's hast node; keep it out of the DOM attributes.
        // eslint-disable-next-line @typescript-eslint/no-unused-vars -- node is taken out so the AST node is not forwarded to the DOM element
        code: ({ className, children, node: _node, ...props }) => {
          // Inline code whose whole content is one path keeps its <code> element and wraps the link inside it.
          const isInlineCode = !/language-/.test(className ?? '')
          const localPath = isInlineCode ? parseWholeLocalPathText(extractTextContent(children), { platform }) : null
          // With a message footnote context, an image path keeps its code text and the marker follows the code element.
          const imagePath = localPath && imageFootnotes && isLocalImageSegment(localPath) ? localPath : null
          const footnote = imagePath && imageFootnotes ? resolveLocalImageFootnote(imageFootnotes, imagePath.rawPath) : null

          const codeElement = (
            <code className={`${className ?? ''} px-1 py-0.5 bg-muted rounded text-sm`} {...props}>
              {localPath && !imagePath ? (
                <LocalPathLink rawPath={localPath.rawPath} displayText={localPath.displayText} pathKind={localPath.pathKind} sessionId={sessionId} sessionTitle={sessionTitle} />
              ) : (
                children
              )}
            </code>
          )

          if (!imagePath) {
            return codeElement
          }

          return (
            <>
              {codeElement}
              {footnote ? <LocalImageFootnoteMarker ordinal={footnote.ordinal} targetId={footnote.targetId} fileName={localImageFileName(imagePath.rawPath)} /> : null}
            </>
          )
        },
        // Emitted only by the structured-response remark plugins, each of which sets one data key.
        section: ({ children, ...props }) => {
          const dataProps = props as Record<string, unknown>
          const finalKey = dataProps['data-final-section'] as FinalResponseSectionKey | undefined
          if (finalKey) {
            return (
              <FinalResponseSection sectionKey={finalKey} empty={dataProps['data-final-empty'] === 'true'} messageId={messageId}>
                {children}
              </FinalResponseSection>
            )
          }
          const stageKey = dataProps['data-stage-result'] as string | undefined
          if (stageKey) {
            return (
              <StageResultCard resultKey={stageKey} tone={dataProps['data-stage-tone'] as StageResultTone}>
                {children}
              </StageResultCard>
            )
          }
          const promptKey = dataProps['data-prompt-section'] as PromptSectionKey | undefined
          if (promptKey) {
            return (
              <PromptSection sectionKey={promptKey} summary={dataProps['data-prompt-summary'] as string | undefined}>
                {children}
              </PromptSection>
            )
          }
          return <section>{children}</section>
        },
        li: ({ children, ...props }) => {
          const attributes = finalResponseAttributes(props)
          const content = replaceLocalPathsInChildren(dropStructuralWhitespace(children), 'list-item')
          // A `Next step` item with a bold action phrase (the shaper marks only the message's last section). It is a
          // selection control only where the panel gives a context. It stays selectable while the message streams, so the
          // user can pick a next step during execution: the shaper marks an item only once its bold action phrase is
          // closed, a streamed message only grows at its end, and a step's position and phrase do not change after that.
          // The phrase comes from the shaper's prop; it is not an attribute of the markup.
          const stepText = (props as Record<string, unknown>)['data-step-text']
          if (messageId && attributes['data-step-index'] !== undefined && typeof stepText === 'string') {
            return (
              <NextStepStepItem messageId={messageId} step={Number(attributes['data-step-index'])} text={stepText} attributes={attributes}>
                {content}
              </NextStepStepItem>
            )
          }
          return (
            <li className="whitespace-pre-wrap break-words" {...attributes} data-stage-recommended={(props as Record<string, unknown>)['data-stage-recommended'] as string | undefined}>
              {content}
            </li>
          )
        },
        a: ({ children, href }) => {
          const localPath = parseLocalPathLinkTarget(href, { platform })
          if (localPath && imageFootnotes && isLocalImageSegment(localPath)) {
            const footnote = resolveLocalImageFootnote(imageFootnotes, localPath.rawPath)
            return (
              <>
                {children}
                {footnote ? <LocalImageFootnoteMarker ordinal={footnote.ordinal} targetId={footnote.targetId} fileName={localImageFileName(localPath.rawPath)} /> : null}
              </>
            )
          }

          if (localPath) {
            return (
              <LocalPathLink
                rawPath={localPath.rawPath}
                displayText={(extractTextContent(children) || href) as string}
                pathKind={localPath.pathKind}
                sessionId={sessionId}
                sessionTitle={sessionTitle}
              />
            )
          }

          // A file or drive target this server cannot open would only be a dead browser link, so keep its text.
          if (/^file:/i.test(href ?? '') || isWindowsDrivePath(href)) {
            return <>{children}</>
          }

          return (
            <a href={href} className={APP_LINK_CLASS} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          )
        },
      }),
      // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional: extractTextContent and replaceLocalPathsInChildren are component-scoped helpers recreated each render; including them would rebuild the component map on every render
      [imageFootnotes, isStreaming, messageId, platform, sessionId, sessionTitle, visualizerFenceClosed, chartFenceClosed, renderMermaid, renderVisualizer, renderChart],
    )

    const formattedTimestamp = timestamp && formatTimestamp ? formatTimestamp(timestamp) : null

    return (
      <div className={`group relative ${className}`}>
        <div className="relative overflow-hidden">
          {/* Content */}
          <div className="markdown-content prose prose-sm dark:prose-invert max-w-none overflow-hidden">
            <ReactMarkdown
              remarkPlugins={promptSections ? REMARK_PLUGINS_WITH_PROMPT_SECTIONS : semanticEmphasis ? REMARK_PLUGINS_WITH_SEMANTIC_EMPHASIS : REMARK_PLUGINS}
              components={components}
              urlTransform={urlTransformWithLocalPaths}
            >
              {content}
            </ReactMarkdown>
          </div>

          {/* Controls */}
          <div
            data-testid="markdown-inline-controls"
            className="absolute bottom-1.5 right-1.5 z-10 flex items-center gap-1.5 rounded-lg border border-border/70 bg-background/92 px-1.5 py-1 opacity-0 shadow-sm backdrop-blur-sm transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
          >
            <CopyButton content={content} />
            {formattedTimestamp && (
              <span className="cursor-help text-[0.6875rem] text-muted-foreground" title={formattedTimestamp.full}>
                {formattedTimestamp.display}
              </span>
            )}
          </div>
        </div>
      </div>
    )
  },
)

ConversationMarkdown.displayName = 'ConversationMarkdown'
