import type { Root } from 'mdast'
import type { Node } from 'unist'
import type { Plugin } from 'unified'
import { visit } from 'unist-util-visit'
import {
  CHAIN_STARTER_PHRASES,
  DEFAULT_SEMANTIC_LEXICON,
  NARRATION_PREFIX,
  ZH_COMPOUND_EXCEPTIONS,
  type SemanticEntry,
  type SemanticKind,
  type SemanticLanguage,
  type SemanticLexicon,
  type SemanticLevel,
  type SemanticWord,
} from './semantic-lexicon.js'

/**
 * Marks transitions, labels and disclosures in AI-written prose by splitting text nodes into `text` and `sem-mark`
 * nodes. The plugin never edits characters: the text of every paragraph is the same before and after, and untouched
 * nodes keep their `position`. Matching runs on the paragraph's flattened text, so a phrase that spans `**bold**` is
 * still recognised, but a mark is only written when its whole range sits inside one text node.
 */

type MarkdownNode = Node & {
  type: string
  children?: MarkdownNode[]
  value?: string
}

interface CompiledPhrase {
  text: string
  entry: SemanticEntry
  language: SemanticLanguage
  /** Simplified or English spelling of the entry; the Traditional spelling shares it, so a series counts once. */
  seriesKey: string
}

interface CompiledGroup {
  pattern: RegExp
  /** Lower-cased concrete spelling → candidate phrases, strongest level first. */
  phrases: Map<string, CompiledPhrase[]>
}

export interface CompiledSemanticLexicon {
  clause: CompiledGroup
  label: CompiledGroup
}

interface Segment {
  node: MarkdownNode
  start: number
  end: number
}

interface Paragraph {
  node: MarkdownNode
  text: string
  segments: Segment[]
}

interface Candidate {
  paragraph: Paragraph
  start: number
  end: number
  phrase: CompiledPhrase
  sentence: number
}

interface MarkRange {
  start: number
  end: number
  level: SemanticLevel
  kind: SemanticKind
}

/** Stands in for an inline node the plugin does not read (code, link, image, existing marks), so offsets line up. */
const PLACEHOLDER = '￼'
const ELIGIBLE_CONTAINERS = new Set(['strong', 'emphasis'])
const SENTENCE_BREAK = new Set(['.', '!', '?', '。', '！', '？'])
const SENTENCE_END = new Set(['.', '!', '?', ';', ':', '。', '！', '？', '；', '：'])
const CLAUSE_COMMA = new Set(['，', ',', '、'])
const SEMICOLON = new Set([';', '；'])
const ZH_TRAILING = new Set(['，', ',', '：'])
const WORD_CHAR = /[\p{L}\p{N}_]/u
/** Japanese kana and Korean hangul. Han labels such as 注意： are shared with Japanese, so these paragraphs get no marks. */
const UNSUPPORTED_SCRIPT = /[ᄀ-ᇿ぀-ヿ㄰-㆏ㇰ-ㇿ가-힯･-ﾟ]/u

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const charAt = (text: string, index: number): string => (index >= 0 && index < text.length ? text[index] : '')

const isWordChar = (char: string): boolean => char !== '' && WORD_CHAR.test(char)

/** Index of the nearest character before `index` that is not whitespace, or -1 at the start of the paragraph. */
const previousNonSpace = (text: string, index: number): number => {
  let cursor = index - 1
  while (cursor >= 0 && /\s/.test(text[cursor])) {
    cursor -= 1
  }
  return cursor
}

/** Spellings of `head` followed by `tail`, in Simplified and, when either word differs, in Traditional. */
const spellings = (head: SemanticWord, tail: SemanticWord | undefined, separator: string): string[] => {
  const join = (first: string, second: string | undefined) => (second === undefined ? first : `${first}${separator}${second}`)
  return [...new Set([join(head.phrase, tail?.phrase), join(head.traditional ?? head.phrase, tail ? (tail.traditional ?? tail.phrase) : undefined)])]
}

const expandEntry = (entry: SemanticEntry, language: SemanticLanguage): CompiledPhrase[] => {
  const separator = language === 'en' ? ' ' : ''
  const verbs: Array<SemanticWord | undefined> = entry.verbs ? [...entry.verbs] : [undefined]
  const seriesKey = entry.phrase.toLowerCase()
  return verbs.flatMap((verb) => spellings(entry, verb, separator).map((text) => ({ text, entry, language, seriesKey })))
}

const buildGroup = (phrases: CompiledPhrase[]): CompiledGroup => {
  const byText = new Map<string, CompiledPhrase[]>()
  for (const phrase of phrases) {
    const key = phrase.text.toLowerCase()
    byText.set(key, [...(byText.get(key) ?? []), phrase])
  }
  for (const candidates of byText.values()) {
    candidates.sort((first, second) => first.entry.level - second.entry.level)
  }
  // Longest spelling first, so `但是` wins over `但` and `I did not run` over `I did not`.
  const alternatives = [...byText.keys()].sort((first, second) => second.length - first.length).map(escapeRegExp)
  return {
    pattern: new RegExp(alternatives.length > 0 ? alternatives.join('|') : '(?!)', 'giu'),
    phrases: byText,
  }
}

export const compileSemanticLexicon = (lexicon: SemanticLexicon): CompiledSemanticLexicon => {
  const phrases = [...lexicon.en.flatMap((entry) => expandEntry(entry, 'en')), ...lexicon.zh.flatMap((entry) => expandEntry(entry, 'zh'))]
  return {
    clause: buildGroup(phrases.filter((phrase) => phrase.entry.form !== 'label')),
    label: buildGroup(phrases.filter((phrase) => phrase.entry.form === 'label')),
  }
}

const collectParagraph = (node: MarkdownNode): Paragraph => {
  const segments: Segment[] = []
  let text = ''
  const walk = (container: MarkdownNode) => {
    for (const child of container.children ?? []) {
      if (child.type === 'text') {
        const value = child.value ?? ''
        segments.push({ node: child, start: text.length, end: text.length + value.length })
        text += value
      } else if (ELIGIBLE_CONTAINERS.has(child.type)) {
        walk(child)
      } else {
        text += child.type === 'break' ? '\n' : PLACEHOLDER
      }
    }
  }
  walk(node)
  return { node, text, segments }
}

const segmentAt = (paragraph: Paragraph, position: number): Segment | undefined => paragraph.segments.find((segment) => position >= segment.start && position < segment.end)

const isInsideOneSegment = (paragraph: Paragraph, start: number, end: number): boolean => {
  const segment = segmentAt(paragraph, start)
  return segment !== undefined && end <= segment.end
}

/** A transition or disclosure starts a sentence or a clause. Commas start a clause only where the rule allows it. */
const isClauseStart = (text: string, index: number, allowComma: boolean): boolean => {
  const previous = previousNonSpace(text, index)
  if (previous < 0) {
    return true
  }
  const char = text[previous]
  return SENTENCE_END.has(char) || (allowComma && CLAUSE_COMMA.has(char))
}

const isTrailingPunctuation = (language: SemanticLanguage, char: string): boolean => (language === 'en' ? char === ',' : ZH_TRAILING.has(char))

const isClauseMatch = (paragraph: Paragraph, phrase: CompiledPhrase, start: number, end: number, matched: string): boolean => {
  const { text } = paragraph
  const { entry, language } = phrase
  // English transitions do not start after a comma; Chinese clause commas do, and disclosures do in both languages.
  const allowComma = language === 'zh' || entry.form === 'disclosure'
  if (!isClauseStart(text, start, allowComma) || !isInsideOneSegment(paragraph, start, end)) {
    return false
  }
  if (language === 'en' && (isWordChar(charAt(text, start - 1)) || isWordChar(charAt(text, end)))) {
    return false
  }
  if (language === 'zh' && ZH_COMPOUND_EXCEPTIONS.some((compound) => compound.length > matched.length && text.startsWith(compound, start))) {
    return false
  }
  if (entry.requireTrailingPunctuation && !isTrailingPunctuation(language, charAt(text, end))) {
    return false
  }
  return !(entry.narrationGuard && NARRATION_PREFIX.test(text.slice(end, end + 32)))
}

/** Index after the colon that follows a label, or -1. Spaces may sit between the label and the colon. */
const colonEnd = (text: string, end: number): number => {
  let cursor = end
  while (cursor < text.length && (text[cursor] === ' ' || text[cursor] === '\t')) {
    cursor += 1
  }
  return charAt(text, cursor) === ':' || charAt(text, cursor) === '：' ? cursor + 1 : -1
}

const findLabelCandidates = (paragraph: Paragraph, group: CompiledGroup): Candidate[] => {
  const { text } = paragraph
  const candidates: Candidate[] = []
  let chainOpen = false

  for (const match of text.matchAll(group.pattern)) {
    const start = match.index ?? 0
    const end = start + match[0].length
    const previous = previousNonSpace(text, start)
    const blockStart = previous < 0
    const afterSemicolon = SEMICOLON.has(charAt(text, previous))
    const phrases = group.phrases.get(match[0].toLowerCase()) ?? []

    const phrase = phrases.find((candidate) => {
      const colon = colonEnd(text, end)
      if (colon < 0 || !isInsideOneSegment(paragraph, start, end)) {
        return false
      }
      if (candidate.language === 'en' && isWordChar(charAt(text, end))) {
        return false
      }
      // The label chain: after a block-start Assumption, Reason or Impact, the rationale labels that follow `;` are marked too.
      return blockStart || (afterSemicolon && chainOpen && candidate.entry.kind === 'rationale')
    })
    if (!phrase) {
      continue
    }
    if (blockStart) {
      chainOpen = CHAIN_STARTER_PHRASES.includes(phrase.seriesKey)
    }
    // The mark covers the colon too, unless the colon sits in a later text node (for example `**Reason**:`).
    const colon = colonEnd(text, end)
    const markEnd = isInsideOneSegment(paragraph, start, colon) ? colon : end
    candidates.push({ paragraph, start, end: markEnd, phrase, sentence: 0 })
  }
  return candidates
}

const findCandidates = (paragraph: Paragraph, lexicon: CompiledSemanticLexicon): Candidate[] => {
  const { text } = paragraph
  if (UNSUPPORTED_SCRIPT.test(text)) {
    return []
  }

  const clauses: Candidate[] = []
  for (const match of text.matchAll(lexicon.clause.pattern)) {
    const start = match.index ?? 0
    const end = start + match[0].length
    const phrase = (lexicon.clause.phrases.get(match[0].toLowerCase()) ?? []).find((candidate) => isClauseMatch(paragraph, candidate, start, end, match[0]))
    if (phrase) {
      clauses.push({ paragraph, start, end, phrase, sentence: 0 })
    }
  }
  return [...clauses, ...findLabelCandidates(paragraph, lexicon.label)]
}

const sentenceIndex = (text: string, position: number): number => {
  let count = 0
  for (let index = 0; index < position; index += 1) {
    if (SENTENCE_BREAK.has(text[index])) {
      count += 1
    }
  }
  return count
}

/**
 * Keeps one candidate per range, the stronger level first and then the longer phrase, and at most one transition
 * per sentence, the leading one. Disclosures and labels are not transitions, so they can share a sentence.
 */
const resolveOverlaps = (candidates: Candidate[]): Candidate[] => {
  const ordered = [...candidates].sort((first, second) => first.phrase.entry.level - second.phrase.entry.level || second.end - second.start - (first.end - first.start) || first.start - second.start)
  const accepted: Candidate[] = []
  for (const candidate of ordered) {
    if (!accepted.some((other) => candidate.start < other.end && other.start < candidate.end)) {
      accepted.push(candidate)
    }
  }
  const seenSentences = new Set<number>()
  return accepted
    .sort((first, second) => first.start - second.start)
    .map((candidate) => ({
      ...candidate,
      sentence: sentenceIndex(candidate.paragraph.text, candidate.start),
    }))
    .filter((candidate) => {
      if (candidate.phrase.entry.form !== 'transition') {
        return true
      }
      if (seenSentences.has(candidate.sentence)) {
        return false
      }
      seenSentences.add(candidate.sentence)
      return true
    })
}

const createSemMark = (value: string, mark: MarkRange): MarkdownNode =>
  ({
    type: 'semMark',
    data: {
      hName: 'sem-mark',
      hProperties: {
        'data-sem-level': String(mark.level),
        'data-sem-kind': mark.kind,
      },
    },
    children: [{ type: 'text', value }],
  }) as unknown as MarkdownNode

const splitText = (node: MarkdownNode, marks: MarkRange[]): MarkdownNode[] => {
  const value = node.value ?? ''
  const parts: MarkdownNode[] = []
  let last = 0
  for (const mark of [...marks].sort((first, second) => first.start - second.start)) {
    if (mark.start > last) {
      parts.push({ type: 'text', value: value.slice(last, mark.start) } as MarkdownNode)
    }
    parts.push(createSemMark(value.slice(mark.start, mark.end), mark))
    last = mark.end
  }
  if (last < value.length) {
    parts.push({ type: 'text', value: value.slice(last) } as MarkdownNode)
  }
  return parts
}

const applyMarks = (container: MarkdownNode, marksByNode: Map<MarkdownNode, MarkRange[]>) => {
  container.children = (container.children ?? []).flatMap((child) => {
    const marks = child.type === 'text' ? marksByNode.get(child) : undefined
    if (marks) {
      return splitText(child, marks)
    }
    if (ELIGIBLE_CONTAINERS.has(child.type)) {
      applyMarks(child, marksByNode)
    }
    return [child]
  })
}

/**
 * A sequence word (First, Second, 首先, 最后 …) is marked only when the same message or document holds at least
 * two different sequence words, so a lone `First, locating the built CSS.` stays plain.
 */
const keepSequenceSeries = (candidates: Candidate[]): Candidate[] => {
  const series = new Set(candidates.filter((candidate) => candidate.phrase.entry.kind === 'sequence').map((candidate) => candidate.phrase.seriesKey))
  return series.size >= 2 ? candidates : candidates.filter((candidate) => candidate.phrase.entry.kind !== 'sequence')
}

const collectParagraphs = (tree: Root): Paragraph[] => {
  const paragraphs: Paragraph[] = []
  visit(tree as unknown as Node, 'paragraph', (node) => {
    paragraphs.push(collectParagraph(node as unknown as MarkdownNode))
  })
  return paragraphs
}

/**
 * Builds the semantic emphasis plugin for a lexicon. The default export uses DEFAULT_SEMANTIC_LEXICON; tests pass a
 * changed lexicon to check that the false-positive and density tests catch an unguarded entry.
 */
export const createSemanticEmphasisPlugin = (lexicon: SemanticLexicon = DEFAULT_SEMANTIC_LEXICON): Plugin<[], Root> => {
  const compiled = compileSemanticLexicon(lexicon)

  return () => (tree) => {
    const paragraphs = collectParagraphs(tree)
    const resolved = paragraphs.map((paragraph) => resolveOverlaps(findCandidates(paragraph, compiled)))
    const kept = keepSequenceSeries(resolved.flat())

    const marksByNode = new Map<MarkdownNode, MarkRange[]>()
    for (const candidate of kept) {
      const segment = segmentAt(candidate.paragraph, candidate.start)
      if (!segment) {
        continue
      }
      const marks = marksByNode.get(segment.node) ?? []
      marks.push({
        start: candidate.start - segment.start,
        end: candidate.end - segment.start,
        level: candidate.phrase.entry.level,
        kind: candidate.phrase.entry.kind,
      })
      marksByNode.set(segment.node, marks)
    }

    for (const paragraph of paragraphs) {
      applyMarks(paragraph.node, marksByNode)
    }
  }
}

export const remarkSemanticEmphasis = createSemanticEmphasisPlugin()
