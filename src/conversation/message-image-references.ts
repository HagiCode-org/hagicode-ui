import { unified } from 'unified'
import remarkGfm from 'remark-gfm'
import remarkCjkFriendly from 'remark-cjk-friendly'
import remarkParse from 'remark-parse'
import type { ServerPlatform } from './local-path-parser.js'
import { isWindowsDrivePath, parseConversationLocalPathText, parseLocalPathLinkTarget, parseWholeLocalPathText, type LocalPathSegment } from './local-path-parser.js'

/**
 * Image footnotes for one rendered message. Candidates come from the existing local-path parser, applied to the
 * Markdown structure: fenced code, inline code with more than a path, Markdown images, external links and
 * visualizer/Mermaid fences never become references.
 */

export interface LocalImageReferenceOptions {
  platform?: ServerPlatform
  /** True while the message streams: a candidate that ends the source may still grow, so it waits for more text. */
  streaming?: boolean
}

export interface LocalImageOccurrence {
  /** Identity of the file. Equal keys share one footnote; case is kept, so different files never merge. */
  key: string
  /** Path as the local-path parser normalized it (line suffix removed, file URLs decoded). */
  rawPath: string
  fileName: string
}

export interface LocalImageEntry extends LocalImageOccurrence {
  /** One-based number in first-occurrence order across the whole message. */
  ordinal: number
}

export interface LocalImageBlock {
  text: string
  /** Only the last block of a streaming message can end on an unfinished path. */
  streaming?: boolean
}

/** What the renderer needs to turn one visible image path into its footnote marker. */
export interface LocalImageFootnoteContext {
  idPrefix: string
  ordinals: ReadonlyMap<string, number>
  visibleKeys: ReadonlySet<string>
}

const IMAGE_EXTENSION_PATTERN = /\.(?:png|jpe?g|gif|webp|avif|bmp)$/i

// The Markdown parser matches the renderer's pipeline (remark-parse under react-markdown), so both see the same structure.
const markdownProcessor = unified().use(remarkParse).use(remarkGfm).use(remarkCjkFriendly)

interface MarkdownNode {
  type: string
  value?: string
  url?: string
  identifier?: string
  children?: MarkdownNode[]
  position?: { end?: { offset?: number } }
}

/** Whether a parsed local path is an eligible image: a file, not a folder, with a browser-displayable raster extension. */
export function isLocalImageSegment(segment: LocalPathSegment): segment is Extract<LocalPathSegment, { type: 'local-path' }> {
  return segment.type === 'local-path' && segment.pathKind === 'file' && IMAGE_EXTENSION_PATTERN.test(segment.rawPath)
}

/** Identity of a file for deduplication. Only Windows separators are unified, because they name the same file. */
export function localImageIdentity(rawPath: string): string {
  return isWindowsDrivePath(rawPath) ? rawPath.replace(/\\/g, '/') : rawPath
}

export function localImageFileName(rawPath: string): string {
  const parts = rawPath.split(/[\\/]/).filter(Boolean)
  return parts.at(-1) ?? rawPath
}

function toOccurrence(rawPath: string): LocalImageOccurrence {
  return { key: localImageIdentity(rawPath), rawPath, fileName: localImageFileName(rawPath) }
}

interface Candidate {
  occurrence: LocalImageOccurrence
  /** A text candidate at the very end of a streaming source is dropped until it is terminated. */
  textTail?: { node: MarkdownNode; isLastSegment: boolean }
}

/** Every eligible image occurrence in one Markdown block, in source order. Repeats are returned, not merged. */
export function collectLocalImageOccurrences(markdown: string, options: LocalImageReferenceOptions = {}): LocalImageOccurrence[] {
  if (!markdown) {
    return []
  }

  const platform = options.platform ?? 'unknown'
  const tree = markdownProcessor.parse(markdown) as MarkdownNode
  const definitions = new Map<string, string>()
  collectDefinitions(tree, definitions)

  const candidates: Candidate[] = []
  const textNodes: MarkdownNode[] = []

  const visit = (node: MarkdownNode) => {
    switch (node.type) {
      case 'text': {
        textNodes.push(node)
        const segments = parseConversationLocalPathText(node.value ?? '', { platform })
        segments.forEach((segment, index) => {
          if (isLocalImageSegment(segment)) {
            candidates.push({
              occurrence: toOccurrence(segment.rawPath),
              textTail: { node, isLastSegment: index === segments.length - 1 },
            })
          }
        })
        return
      }
      case 'inlineCode': {
        const segment = parseWholeLocalPathText(node.value ?? '', { platform })
        if (segment && isLocalImageSegment(segment)) {
          candidates.push({ occurrence: toOccurrence(segment.rawPath) })
        }
        return
      }
      case 'link':
      case 'linkReference': {
        // The label of a link is not scanned: the renderer shows it as the link's own text.
        const href = node.type === 'link' ? node.url : definitions.get(node.identifier ?? '')
        const segment = parseLocalPathLinkTarget(href, { platform })
        if (segment && isLocalImageSegment(segment)) {
          candidates.push({ occurrence: toOccurrence(segment.rawPath) })
        }
        return
      }
      // Fenced and indented code, Markdown images, raw HTML and definitions keep their existing rendering.
      case 'code':
      case 'image':
      case 'imageReference':
      case 'html':
      case 'definition':
        return
      default:
        node.children?.forEach(visit)
    }
  }

  visit(tree)

  // The last text of a streaming source that reaches its end may still grow: its trailing path waits for a delimiter.
  const lastTextNode = textNodes.at(-1)
  const sourceEnd = markdown.length
  const tailReachesEnd = lastTextNode !== undefined && (lastTextNode.position?.end?.offset ?? sourceEnd) >= sourceEnd

  return candidates
    .filter((candidate) => !(options.streaming && tailReachesEnd && candidate.textTail?.node === lastTextNode && candidate.textTail.isLastSegment))
    .map((candidate) => candidate.occurrence)
}

function collectDefinitions(node: MarkdownNode, definitions: Map<string, string>) {
  if (node.type === 'definition' && node.identifier && node.url !== undefined) {
    definitions.set(node.identifier, node.url)
  }
  node.children?.forEach((child) => collectDefinitions(child, definitions))
}

/**
 * Numbers every image identity of a message in first-occurrence order across all of its blocks. The numbering uses
 * the complete message, so hiding a collapsed part never renumbers the visible entries.
 */
export function numberLocalImageReferences(texts: readonly string[], options: LocalImageReferenceOptions = {}): ReadonlyMap<string, number> {
  const ordinals = new Map<string, number>()
  for (const text of texts) {
    for (const occurrence of collectLocalImageOccurrences(text, { platform: options.platform })) {
      if (!ordinals.has(occurrence.key)) {
        ordinals.set(occurrence.key, ordinals.size + 1)
      }
    }
  }
  return ordinals
}

/**
 * The footer entries for the visible part of a message: one per identity, sorted by ordinal. Ordinals come from the
 * complete message, so a new reference is appended and earlier entries keep their numbers.
 */
export function collectVisibleLocalImageEntries(blocks: readonly LocalImageBlock[], ordinals: ReadonlyMap<string, number>, options: LocalImageReferenceOptions = {}): LocalImageEntry[] {
  const entries = new Map<string, LocalImageEntry>()
  for (const block of blocks) {
    for (const occurrence of collectLocalImageOccurrences(block.text, {
      platform: options.platform,
      streaming: block.streaming,
    })) {
      const ordinal = ordinals.get(occurrence.key)
      if (ordinal !== undefined && !entries.has(occurrence.key)) {
        entries.set(occurrence.key, { ...occurrence, ordinal })
      }
    }
  }
  return [...entries.values()].sort((left, right) => left.ordinal - right.ordinal)
}

export function localImageFootnoteTargetId(idPrefix: string, ordinal: number): string {
  return `${idPrefix}-image-${ordinal}`
}

/** The footnote for a rendered image path, or null when the path has no visible entry (it then stays plain text). */
export function resolveLocalImageFootnote(context: LocalImageFootnoteContext, rawPath: string): { ordinal: number; targetId: string } | null {
  const key = localImageIdentity(rawPath)
  const ordinal = context.ordinals.get(key)
  if (ordinal === undefined || !context.visibleKeys.has(key)) {
    return null
  }
  return { ordinal, targetId: localImageFootnoteTargetId(context.idPrefix, ordinal) }
}
