import type { PhrasingContent, Root, RootContent } from 'mdast'
import type { Plugin } from 'unified'
import { STAGE_RESULT_WRAPPER_TYPE } from './stage-result-sections.js'

export const STAGE_FACT_LIST_TYPE = 'stageResultFacts'
const STAGE_FACT_TYPE = 'stageResultFact'
const STAGE_FACT_LABEL_TYPE = 'stageResultFactLabel'
const STAGE_FACT_VALUE_TYPE = 'stageResultFactValue'
const STAGE_FACT_RATIO_TYPE = 'stageResultRatio'
const STAGE_REASON_TYPE = 'stageResultReason'
const STAGE_REASON_LABEL_TYPE = 'stageResultReasonLabel'
const STAGE_REASON_VALUE_TYPE = 'stageResultReasonValue'

const LABEL_SUFFIXES = [':', '：']
const PROGRESS_LABELS: ReadonlySet<string> = new Set(['progress', '进度'])
const REASON_LABELS: ReadonlySet<string> = new Set(['reason', '原因'])
const RATIO_PATTERN = /(\d+)\s*\/\s*(\d+)/

/** Above this many tasks the progress ladder would draw cells under 4px wide, so the plain bar stays. */
export const MAX_LADDER_CELLS = 24

export interface StageResultFact {
  /** Label text without its trailing colon. */
  labelText: string
  /** Inline content after the label, with surrounding whitespace removed. */
  value: PhrasingContent[]
}

export interface StageResultFactParse {
  facts: StageResultFact[]
  /** Content left after the fact lines, in source order. */
  rest: PhrasingContent[]
}

function plainText(nodes: readonly PhrasingContent[]): string {
  return nodes
    .map((node) => {
      if ('value' in node) {
        return node.value
      }
      if ('children' in node) {
        return plainText(node.children)
      }
      return ''
    })
    .join('')
}

// Splits inline content at line breaks: soft breaks sit inside text nodes, hard breaks are `break` nodes.
function splitLines(children: readonly PhrasingContent[]): PhrasingContent[][] {
  const lines: PhrasingContent[][] = [[]]
  for (const child of children) {
    if (child.type === 'break') {
      lines.push([])
    } else if (child.type === 'text' && child.value.includes('\n')) {
      const [first, ...others] = child.value.split('\n')
      lines[lines.length - 1].push({ ...child, value: first })
      for (const part of others) {
        lines.push(part === '' ? [] : [{ type: 'text', value: part }])
      }
    } else {
      lines[lines.length - 1].push(child)
    }
  }
  return lines
}

function trimValue(nodes: PhrasingContent[]): PhrasingContent[] {
  const trimmed = [...nodes]
  const first = trimmed[0]
  if (first?.type === 'text') {
    trimmed[0] = { ...first, value: first.value.replace(/^\s+/, '') }
  }
  const last = trimmed[trimmed.length - 1]
  if (last?.type === 'text') {
    trimmed[trimmed.length - 1] = { ...last, value: last.value.replace(/\s+$/, '') }
  }
  return trimmed.filter((node) => !(node.type === 'text' && node.value === ''))
}

// A fact line starts with a strong label that ends in `:` or `：` and has a value on the same line.
function readFact(line: PhrasingContent[]): StageResultFact | undefined {
  const [first, ...rest] = line
  if (first?.type !== 'strong') {
    return undefined
  }
  const label = plainText(first.children).trim()
  const suffix = LABEL_SUFFIXES.find((candidate) => label.endsWith(candidate))
  if (suffix === undefined) {
    return undefined
  }
  const labelText = label.slice(0, -suffix.length).trim()
  const value = trimValue(rest)
  if (labelText === '' || plainText(value).trim() === '') {
    return undefined
  }
  return { labelText, value }
}

function joinLines(lines: PhrasingContent[][]): PhrasingContent[] {
  return lines.flatMap((line, index) => (index === 0 ? line : [{ type: 'text', value: '\n' } as PhrasingContent, ...line]))
}

/**
 * Reads the leading `**Label:** value` lines of a paragraph. Two or more facts are required; the
 * list stops at the first line that is not a single-line fact, and that line and later lines are
 * returned as `rest`. Fewer than two facts leave the paragraph as it is.
 */
export function parseStageResultFacts(children: readonly PhrasingContent[]): StageResultFactParse {
  const lines = splitLines(children)
  const facts: StageResultFact[] = []
  let next = 0
  while (next < lines.length) {
    const fact = readFact(lines[next])
    if (fact === undefined) {
      break
    }
    facts.push(fact)
    next += 1
  }
  if (facts.length < 2) {
    return { facts: [], rest: [...children] }
  }
  return { facts, rest: joinLines(lines.slice(next)) }
}

/** Fill of a `N/M` ratio in percent, capped at 100. `undefined` when there is no ratio or `M` is zero. */
export function progressPercent(value: string): number | undefined {
  const match = /(\d+)\s*\/\s*(\d+)/.exec(value)
  if (match === null) {
    return undefined
  }
  const done = Number(match[1])
  const total = Number(match[2])
  if (total <= 0) {
    return undefined
  }
  return Math.min(100, Math.round((done / total) * 100))
}

function isProgressLabel(labelText: string): boolean {
  return PROGRESS_LABELS.has(labelText.toLowerCase())
}

function isReasonLabel(labelText: string): boolean {
  return REASON_LABELS.has(labelText.toLowerCase())
}

/** The `done` and `total` of the first `N/M` ratio in a value, with `done` capped at `total`. */
function readRatio(value: string): { done: number; total: number } | undefined {
  const match = RATIO_PATTERN.exec(value)
  if (match === null) {
    return undefined
  }
  const total = Number(match[2])
  if (total <= 0) {
    return undefined
  }
  return { done: Math.min(Number(match[1]), total), total }
}

// Wraps the first `N/M` found in a text node of the value in its own element, so the card can set the ratio
// as the figure of the row. The text itself is unchanged; a ratio inside code or a link is left alone.
function markRatio(value: readonly PhrasingContent[]): PhrasingContent[] {
  const index = value.findIndex((node) => node.type === 'text' && RATIO_PATTERN.test(node.value))
  if (index < 0) {
    return [...value]
  }
  const node = value[index] as Extract<PhrasingContent, { type: 'text' }>
  const match = RATIO_PATTERN.exec(node.value)!
  const before = node.value.slice(0, match.index)
  const after = node.value.slice(match.index + match[0].length)
  const marked = {
    type: STAGE_FACT_RATIO_TYPE,
    data: { hName: 'span', hProperties: { 'data-stage-ratio': 'true' } },
    children: [{ type: 'text', value: match[0] }],
  } as unknown as PhrasingContent
  return [...value.slice(0, index), ...(before === '' ? [] : [{ ...node, value: before }]), marked, ...(after === '' ? [] : [{ ...node, value: after }]), ...value.slice(index + 1)]
}

function factListNode(facts: readonly StageResultFact[]): RootContent {
  return {
    type: STAGE_FACT_LIST_TYPE,
    data: { hName: 'dl' },
    children: facts.map((fact) => {
      const isProgress = isProgressLabel(fact.labelText)
      const valueText = plainText(fact.value)
      const percent = isProgress ? progressPercent(valueText) : undefined
      const ratio = percent === undefined ? undefined : readRatio(valueText)
      // `--stage-done` and `--stage-total` size the segmented ladder; `--stage-progress` is the plain bar used
      // when a run has too many tasks for cells.
      const valueProperties: Record<string, string> =
        percent === undefined || ratio === undefined
          ? {}
          : {
              style: `--stage-progress: ${percent}%; --stage-done: ${ratio.done}; --stage-total: ${ratio.total}`,
              'data-fact-progress': String(percent),
              ...(ratio.total <= MAX_LADDER_CELLS ? { 'data-fact-ladder': 'true' } : {}),
            }
      const rowProperties: Record<string, string> = isReasonLabel(fact.labelText) ? { 'data-fact-kind': 'reason' } : {}
      return {
        type: STAGE_FACT_TYPE,
        data: { hName: 'div', hProperties: rowProperties },
        children: [
          {
            type: STAGE_FACT_LABEL_TYPE,
            data: { hName: 'dt' },
            children: [{ type: 'text', value: fact.labelText }],
          },
          {
            type: STAGE_FACT_VALUE_TYPE,
            data: { hName: 'dd', hProperties: valueProperties },
            children: percent === undefined ? fact.value : markRatio(fact.value),
          },
        ],
      }
    }),
  } as unknown as RootContent
}

/**
 * Turns the leading key facts of each stage-result card into a fact list (`dl`). Each fact keeps its
 * inline markdown; a `Progress` / `进度` fact with an `N/M` ratio also gets a progress ladder and its ratio
 * set apart, and a `Reason` / `原因` fact is marked so the card can lift it into a plate. Runs
 * after `remarkStageResultSections`, so only cards are touched.
 */
// A `**Reason:** ...` paragraph on its own, written after a blank line instead of inside the fact lines. It
// gets the same plate as a Reason fact: it is the sentence the reader came for.
function reasonNode(paragraph: RootContent): RootContent | undefined {
  if (paragraph.type !== 'paragraph') {
    return undefined
  }
  const [first, ...rest] = paragraph.children
  if (first?.type !== 'strong') {
    return undefined
  }
  const label = plainText(first.children).trim()
  const suffix = LABEL_SUFFIXES.find((candidate) => label.endsWith(candidate))
  const labelText = suffix === undefined ? '' : label.slice(0, -suffix.length).trim()
  const value = trimValue(rest)
  if (!isReasonLabel(labelText) || plainText(value).trim() === '') {
    return undefined
  }
  return {
    type: STAGE_REASON_TYPE,
    data: { hName: 'div', hProperties: { 'data-stage-reason': 'true' } },
    children: [
      { type: STAGE_REASON_LABEL_TYPE, data: { hName: 'span', hProperties: { 'data-stage-reason-label': 'true' } }, children: [{ type: 'text', value: labelText }] },
      { type: STAGE_REASON_VALUE_TYPE, data: { hName: 'span', hProperties: { 'data-stage-reason-value': 'true' } }, children: value },
    ],
  } as unknown as RootContent
}

export const remarkStageResultFacts: Plugin<[], Root> = () => (tree) => {
  for (const node of tree.children) {
    if ((node as unknown as { type: string }).type !== STAGE_RESULT_WRAPPER_TYPE) {
      continue
    }
    const wrapper = node as unknown as { children: RootContent[] }
    const body = wrapper.children[1]
    if (body?.type === 'paragraph') {
      const { facts, rest } = parseStageResultFacts(body.children)
      if (facts.length > 0) {
        const replacement: RootContent[] = [factListNode(facts)]
        if (plainText(rest).trim() !== '') {
          replacement.push({ type: 'paragraph', children: rest })
        }
        wrapper.children.splice(1, 1, ...replacement)
      }
    }
    // Only the lead of the card: the search ends at the first sub-heading, so a sentence in a part is left alone.
    for (let index = 1; index < wrapper.children.length && wrapper.children[index].type !== 'heading'; index += 1) {
      const reason = reasonNode(wrapper.children[index])
      if (reason !== undefined) {
        wrapper.children[index] = reason
        break
      }
    }
  }
}
