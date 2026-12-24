import type { List, ListItem, Paragraph, PhrasingContent, Root, RootContent, Strong } from 'mdast'
import type { Plugin } from 'unified'
import { FINAL_RESPONSE_WRAPPER_TYPE } from './final-response-sections.js'

type Properties = Record<string, string>

/** The section wrapper node: its children, plus the `data` that `mark` writes the shape attributes into. */
type Wrapper = { children: RootContent[]; data?: unknown }

// `data-step-text` is not drawn: it carries the whole action phrase from the plugin to the renderer (as a prop), and
// nothing reads it from the DOM, so it is kept out of the markup.
const SHAPE_ATTRIBUTE = /^data-(final-|step(?!-text)|assumption)/

/** Longest action phrase handed to the selection feature (in characters); a longer one is cut with an ellipsis. */
export const MAX_STEP_TEXT_LENGTH = 200

/**
 * The attributes this plugin sets, picked from the props of a markdown element. The renderer's own `p`, `ul`,
 * `ol` and `li` draw only their children, so each spreads this on its element; a plain message has none of
 * these attributes and its markup does not change.
 */
export function finalResponseAttributes(props: Record<string, unknown>): Properties {
  return Object.fromEntries(Object.entries(props).filter((entry): entry is [string, string] => SHAPE_ATTRIBUTE.test(entry[0]) && typeof entry[1] === 'string'))
}
type Kind = 'assumption' | 'reason' | 'impact'

/**
 * Labels of the assumption triple, per prompt locale. Keep in sync with the `## Output format` block of the
 * HagiTask prompt packages (repos/hagitask, repos/hagitask-community-packages).
 */
const ASSUMPTION_LABELS = new Map<string, Kind>([
  ['assumption', 'assumption'],
  ['reason', 'reason'],
  ['impact', 'impact'],
  ['假设', 'assumption'],
  ['原因', 'reason'],
  ['影响', 'impact'],
])

/** The one-word body the prompt asks for when there is no assumption to report. */
const NONE_BODIES: ReadonlySet<string> = new Set(['none', '无', '没有', '无假设'])

const LABEL_COLON = /[:：]\s*$/

/** One line, single spaces, at most `MAX_STEP_TEXT_LENGTH` characters: the text of a step as the composer gets it. */
function stepText(strong: Strong): string {
  const text = plainText(strong.children).replace(/\s+/g, ' ').trim()
  const characters = Array.from(text)
  return characters.length > MAX_STEP_TEXT_LENGTH
    ? `${characters
        .slice(0, MAX_STEP_TEXT_LENGTH - 1)
        .join('')
        .trimEnd()}…`
    : text
}

function mark(node: { data?: unknown }, properties: Properties): void {
  const data = (node.data ??= {}) as { hProperties?: Properties }
  data.hProperties = { ...data.hProperties, ...properties }
}

function plainText(nodes: readonly (PhrasingContent | RootContent)[]): string {
  return nodes
    .map((node) => {
      if (node.type === 'break') {
        return ' '
      }
      if ('value' in node && typeof node.value === 'string') {
        return node.value
      }
      if ('children' in node && Array.isArray(node.children)) {
        return plainText(node.children as (PhrasingContent | RootContent)[])
      }
      return ''
    })
    .join('')
}

// The bold phrase a paragraph opens with, such as `**Assumption:**` or `**Run the tests**`.
function leadingStrong(paragraph: RootContent | undefined): Strong | undefined {
  if (paragraph?.type !== 'paragraph') {
    return undefined
  }
  const first = (paragraph as Paragraph).children[0]
  return first?.type === 'strong' ? first : undefined
}

function labelKind(strong: Strong): Kind | undefined {
  const text = plainText(strong.children).replace(LABEL_COLON, '').trim().toLowerCase()
  return ASSUMPTION_LABELS.get(text)
}

// A label shown as a pill reads without its colon. The colon leaves the rendered text only; the copy control
// copies the source markdown, so the message the model wrote is unchanged.
function dropLabelColon(strong: Strong): void {
  const [only] = strong.children
  if (strong.children.length === 1 && only?.type === 'text') {
    only.value = only.value.replace(LABEL_COLON, '')
  }
}

function bodyOf(wrapper: Wrapper): RootContent[] {
  return wrapper.children.slice(1)
}

// Conclusion: `**One bold sentence.**` on its own is the verdict. It is set as the section's headline and the
// key facts below it stay body text.
function shapeConclusion(wrapper: Wrapper): void {
  const [first] = bodyOf(wrapper)
  if (first?.type === 'paragraph' && first.children.length === 1 && first.children[0].type === 'strong') {
    mark(first, { 'data-final-lead': 'true' })
  }
}

function shapeAssumptionPart(item: ListItem): void {
  const strong = leadingStrong(item.children[0])
  const kind = strong === undefined ? undefined : labelKind(strong)
  if (strong === undefined || (kind !== 'reason' && kind !== 'impact')) {
    return
  }
  dropLabelColon(strong)
  mark(strong, { 'data-assumption-label': kind })
  mark(item, { 'data-assumption-part': kind })
}

// Assumptions: each `Assumption / Reason / Impact` triple is one row of a ledger, and a body that only says
// there is nothing to report collapses to a single quiet line.
function shapeAssumptions(wrapper: Wrapper): void {
  const body = bodyOf(wrapper)
  const [only] = body
  if (
    body.length === 1 &&
    only.type === 'paragraph' &&
    NONE_BODIES.has(
      plainText(only.children)
        .trim()
        .replace(/[.。]$/, '')
        .toLowerCase(),
    )
  ) {
    mark(wrapper, { 'data-final-empty': 'true' })
    return
  }
  for (const node of body) {
    if (node.type !== 'list') {
      continue
    }
    let rows = 0
    for (const item of (node as List).children) {
      const strong = leadingStrong(item.children[0])
      if (strong === undefined || labelKind(strong) !== 'assumption') {
        continue
      }
      rows += 1
      dropLabelColon(strong)
      mark(strong, { 'data-assumption-label': 'assumption' })
      mark(item, { 'data-assumption': 'true' })
      for (const child of item.children) {
        if (child.type === 'list') {
          mark(child, { 'data-assumption-parts': 'true' })
          child.children.forEach(shapeAssumptionPart)
        }
      }
    }
    if (rows > 0) {
      mark(node, { 'data-final-ledger': 'true' })
    }
  }
}

// Next step: an ordered list whose items open with a bold action phrase is a rail of actions. The first one is
// the recommended action and is set apart. A single follow-up written as one sentence gets the same treatment.
// A matched item carries its 1-based list position (the position in the list, not the number the author typed, which
// the rendered `ol` ignores as well) and the plain text of its action phrase, which the selection feature reads.
// It is selectable only if it is in the message's last `Next step` section (`selectable`; step numbers are per
// message), the list is ordered (a bullet has no number to key on), and the item opens with a bold phrase with text
// (an item that opens with code, a link, a path or plain text keeps only its existing marks).
function shapeNextStep(wrapper: Wrapper, selectable: boolean): void {
  const body = bodyOf(wrapper)
  for (const node of body) {
    if (node.type !== 'list' || !(node as List).ordered) {
      continue
    }
    const items = (node as List).children
    const recognized = items.map((item) => leadingStrong(item.children[0]))
    const texts = recognized.map((strong) => (strong === undefined ? '' : stepText(strong)))
    if (recognized.every((strong) => strong === undefined)) {
      continue
    }
    mark(node, { 'data-final-steps': 'true' })
    items.forEach((item, index) => {
      const strong = recognized[index]
      mark(item, {
        'data-step': 'true',
        ...(index === 0 && recognized[0] !== undefined ? { 'data-step-primary': 'true' } : {}),
        ...(selectable && strong !== undefined && texts[index] !== '' ? { 'data-step-index': String(index + 1), 'data-step-text': texts[index] } : {}),
      })
      if (strong !== undefined) {
        mark(strong, { 'data-step-action': 'true' })
      }
    })
    return
  }
  const [first] = body
  const strong = leadingStrong(first)
  if (first !== undefined && strong !== undefined && !body.some((node) => node.type === 'list')) {
    mark(first, { 'data-step-primary': 'true' })
    mark(strong, { 'data-step-action': 'true' })
  }
}

/**
 * Reads the structure the closing format already mandates and marks it, so each part can be shaped by what it
 * is: the lead sentence of `Conclusion`, the `Assumption / Reason / Impact` triples of `Assumptions`, and the
 * action phrases of `Next step`. Only attributes are added (and a label's trailing colon is dropped); no text
 * is rewritten, and a section that does not match keeps its plain markdown.
 */
export const remarkFinalResponseShapes: Plugin<[], Root> = () => (tree) => {
  const isNextStep = (node: RootContent) =>
    (node as unknown as { type: string; data?: { hProperties?: Properties } }).type === FINAL_RESPONSE_WRAPPER_TYPE &&
    (node as unknown as { data?: { hProperties?: Properties } }).data?.hProperties?.['data-final-section'] === 'next-step'
  // Same result as `findLastIndex`, which this package's ES2022 target does not type-check.
  let lastNextStep = -1
  tree.children.forEach((node, index) => {
    if (isNextStep(node)) {
      lastNextStep = index
    }
  })
  for (const [position, node] of tree.children.entries()) {
    if ((node as unknown as { type: string }).type !== FINAL_RESPONSE_WRAPPER_TYPE) {
      continue
    }
    const wrapper = node as unknown as { children: RootContent[]; data?: { hProperties?: Properties } }
    const key = wrapper.data?.hProperties?.['data-final-section']
    if (key === 'conclusion') {
      shapeConclusion(wrapper)
    } else if (key === 'assumptions') {
      shapeAssumptions(wrapper)
    } else if (key === 'next-step') {
      shapeNextStep(wrapper, position === lastNextStep)
    }
  }
}
