import type { List, ListItem, PhrasingContent, Root, RootContent } from 'mdast'
import type { Plugin } from 'unified'
import { STAGE_RESULT_WRAPPER_TYPE } from './stage-result-sections.js'

export type StageResultPartRole = 'completed' | 'not-done' | 'issue' | 'decision'

/**
 * Fixed `###` sub-section names of the apply pause and completion blocks, per prompt locale. Keep in
 * sync with repos/hagicode-core/src/PCode.Web/Resources/Prompts/openspec-v1-apply.*.hbs.
 */
const STAGE_RESULT_PART_ROLES = new Map<string, StageResultPartRole>([
  ['Completed This Session', 'completed'],
  ['Not Done', 'not-done'],
  ['Issue Encountered', 'issue'],
  ['Decision Needed', 'decision'],
  ['本次会话完成', 'completed'],
  ['未完成', 'not-done'],
  ['遇到问题', 'issue'],
  ['需要你决定', 'decision'],
])

export const STAGE_RESULT_PART_ATTRIBUTE = 'data-stage-part'

/** More completed items than this fold behind a count, so the parts that need a reply stay in view. */
export const COMPLETED_COLLAPSE_THRESHOLD = 3

const PART_GROUP_TYPE = 'stageResultPartGroup'
const PART_SUMMARY_TYPE = 'stageResultPartSummary'
const PART_COUNT_TYPE = 'stageResultPartCount'
const OPTION_TYPE = 'stageResultOption'
const OPTION_NEXT_TYPE = 'stageResultOptionNext'
const OPTION_BADGE_TYPE = 'stageResultOptionBadge'
const TASK_ID_TYPE = 'stageResultTaskId'

// Task ids as the task list writes them (`3.2`, `1.10.1`), joined by commas. A bare number is not an id.
const TASK_ID_RUN = /^\s*(\d+(?:\.\d+)+(?:\s*[,，、]\s*\d+(?:\.\d+)+)*)/
const TASK_ID_SEPARATOR = /\s*[,，、]\s*/

function plainText(nodes: readonly (PhrasingContent | RootContent)[]): string {
  return nodes
    .map((node) => {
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

// A colon ends the option name. A full-width colon always does; an ASCII one only when a space follows, so
// `http://` and `3:2` inside a name do not split it.
function findSeparator(text: string): number {
  for (let index = 0; index < text.length; index += 1) {
    const char = text.charAt(index)
    if (char === '：') {
      return index
    }
    if (char === ':' && (index === text.length - 1 || /\s/.test(text.charAt(index + 1)))) {
      return index
    }
  }
  return -1
}

const LABEL_COLON = /[:：]\s*$/

// `**3.4:** (a) accept ...`: the colon sits inside the bold label, so there is no separator in a text node.
function splitAtStrongLabel(children: readonly PhrasingContent[]): { label: PhrasingContent[]; rest: PhrasingContent[] } | undefined {
  const [first, ...others] = children
  if (first?.type !== 'strong' || !LABEL_COLON.test(plainText(first.children))) {
    return undefined
  }
  const label = first.children.map((node, index) => (index === first.children.length - 1 && node.type === 'text' ? { ...node, value: node.value.replace(LABEL_COLON, '') } : node))
  const [lead, ...tail] = others
  const rest = lead?.type === 'text' ? [{ ...lead, value: lead.value.replace(/^\s+/, '') }, ...tail] : others
  if (plainText(label).trim() === '' || plainText(rest).trim() === '') {
    return undefined
  }
  return { label, rest }
}

/** Splits inline content at the first separator found in a text node, keeping inline code and links whole. */
function splitAtSeparator(children: readonly PhrasingContent[]): { label: PhrasingContent[]; rest: PhrasingContent[] } | undefined {
  const strongLabel = splitAtStrongLabel(children)
  if (strongLabel !== undefined) {
    return strongLabel
  }
  for (let index = 0; index < children.length; index += 1) {
    const node = children[index]
    if (node.type !== 'text') {
      continue
    }
    const at = findSeparator(node.value)
    if (at < 0) {
      continue
    }
    const head = node.value.slice(0, at).replace(/\s+$/, '')
    const tail = node.value.slice(at + 1).replace(/^\s+/, '')
    const label = [...children.slice(0, index), ...(head === '' ? [] : [{ ...node, value: head }])]
    const rest = [...(tail === '' ? [] : [{ ...node, value: tail }]), ...children.slice(index + 1)]
    if (plainText(label).trim() === '' || plainText(rest).trim() === '') {
      return undefined
    }
    return { label, rest }
  }
  return undefined
}

function customNode(type: string, hName: string, hProperties: Record<string, string>, children: unknown[]): PhrasingContent {
  return { type, data: { hName, hProperties }, children } as unknown as PhrasingContent
}

/**
 * The recommendation marker the apply prompts ask for: `(Recommended)` or `（推荐）` at the very end of an option
 * name. Either bracket style and either letter case match, and the marker must end the name, so `Recommended
 * changes: ...` and a marker in the middle of a name do not.
 */
const RECOMMENDED_MARKER = /[(（]\s*(recommended|推荐)\s*[)）]\s*$/i

/** The decision part of one card. The page shows one recommendation per part, as the prompt asks for. */
interface DecisionPart {
  recommended: boolean
}

/**
 * Takes the marker off the end of an option name. Returns the name without it and the marker word as written,
 * or undefined when the name does not end with a marker.
 */
function takeRecommendedMarker(label: readonly PhrasingContent[]): { label: PhrasingContent[]; word: string } | undefined {
  const last = label[label.length - 1]
  if (last?.type !== 'text') {
    return undefined
  }
  const match = RECOMMENDED_MARKER.exec(last.value)
  if (match === null) {
    return undefined
  }
  const head = label.slice(0, -1)
  const name = last.value.slice(0, match.index).replace(/\s+$/, '')
  const kept = name === '' ? [...head] : [...head, { ...last, value: name }]
  if (plainText(kept).trim() === '') {
    return undefined
  }
  return { label: kept, word: match[1] }
}

// The list item carries `data-stage-recommended`, which the renderer forwards to the DOM.
function markRecommendedItem(item: ListItem): void {
  const data = (item.data ??= {}) as { hProperties?: Record<string, string> }
  data.hProperties = { ...data.hProperties, 'data-stage-recommended': 'true' }
}

// `1. <option>: <what happens next>` reads as a fork: the option is the name, the consequence its own line.
// A marked option keeps its name and gets a badge that shows the marker word; the first marked option of a
// part is the recommendation, and a later marker stays ordinary text.
function markOption(item: ListItem, part: DecisionPart): void {
  const paragraph = item.children[0]
  if (paragraph?.type !== 'paragraph') {
    return
  }
  const split = splitAtSeparator(paragraph.children)
  if (split === undefined) {
    return
  }
  const marker = part.recommended ? undefined : takeRecommendedMarker(split.label)
  const label = marker?.label ?? split.label
  if (marker !== undefined) {
    part.recommended = true
    markRecommendedItem(item)
  }
  const badge =
    marker === undefined ? [] : [{ type: 'text', value: ' ' } as PhrasingContent, customNode(OPTION_BADGE_TYPE, 'span', { 'data-stage-badge': 'recommended' }, [{ type: 'text', value: marker.word }])]
  // The space that keeps the copied text readable sits inside the name: a transcript list item preserves
  // white space (`pre-wrap`), so a space between the two blocks would draw an empty line, while a trailing
  // space inside a block hangs and draws nothing.
  paragraph.children = [
    customNode(OPTION_TYPE, 'strong', { 'data-stage-option': 'true' }, [...label, ...badge, { type: 'text', value: ' ' }]),
    customNode(OPTION_NEXT_TYPE, 'span', { 'data-stage-next': 'true' }, split.rest),
  ]
}

// `3.2, 3.3 (blocked: ...)` leads with task ids; each id becomes its own chip so blocked work can be found
// by its number.
function markTaskIds(item: ListItem): void {
  const paragraph = item.children[0]
  const first = paragraph?.type === 'paragraph' ? paragraph.children[0] : undefined
  if (paragraph?.type !== 'paragraph' || first?.type !== 'text') {
    return
  }
  const match = TASK_ID_RUN.exec(first.value)
  if (match === null) {
    return
  }
  const after = first.value.slice(match[0].length)
  if (after !== '' && !/^[\s(（:：]/.test(after)) {
    return
  }
  const chips = match[1]
    .split(TASK_ID_SEPARATOR)
    .flatMap((id, index): PhrasingContent[] => [
      ...(index === 0 ? [] : [{ type: 'text', value: ' ' } as PhrasingContent]),
      customNode(TASK_ID_TYPE, 'span', { 'data-stage-task-id': 'true' }, [{ type: 'text', value: id }]),
    ])
  paragraph.children.splice(0, 1, ...chips, ...(after === '' ? [] : [{ ...first, value: after }]))
}

function partRole(node: RootContent): StageResultPartRole | undefined {
  if (node.type !== 'heading' || node.depth !== 3) {
    return undefined
  }
  return (node.data as { hProperties?: Record<string, string> } | undefined)?.hProperties?.[STAGE_RESULT_PART_ATTRIBUTE] as StageResultPartRole | undefined
}

// Folds a long `Completed This Session` list behind its heading and a count. A completion card keeps it open:
// there the list is the content. Only the lists directly under the heading fold, so a closing sentence stays out.
function foldCompleted(wrapper: { children: RootContent[] }, open: boolean): void {
  const folded: RootContent[] = []
  const { children } = wrapper
  for (let index = 0; index < children.length; index += 1) {
    const child = children[index]
    if (partRole(child) !== 'completed') {
      folded.push(child)
      continue
    }
    let end = index + 1
    while (end < children.length && children[end].type === 'list') {
      end += 1
    }
    const lists = children.slice(index + 1, end) as List[]
    const count = lists.reduce((total, list) => total + list.children.length, 0)
    if (count <= COMPLETED_COLLAPSE_THRESHOLD) {
      folded.push(child)
      continue
    }
    const summary = {
      type: PART_SUMMARY_TYPE,
      data: { hName: 'summary' },
      children: [child, customNode(PART_COUNT_TYPE, 'span', { 'data-stage-count': 'true' }, [{ type: 'text', value: String(count) }])],
    }
    folded.push({
      type: PART_GROUP_TYPE,
      data: { hName: 'details', hProperties: { 'data-stage-group': 'completed', ...(open ? { open: true } : {}) } },
      children: [summary, ...lists],
    } as unknown as RootContent)
    index = end - 1
  }
  wrapper.children = folded
}

/**
 * Reads the fixed `###` parts of each stage-result card and gives them a shape that shows their role:
 *
 * - every `h3` whose text is exactly one of the part names is marked with its role (`data-stage-part`),
 *   and its text is unchanged;
 * - the options of `Decision Needed` split into a name and a consequence; the first option ending in
 *   `(Recommended)` or `（推荐）` shows a badge with the marker word and its item gets `data-stage-recommended`;
 *   the marker is taken off the name only for that badge, and the message text itself is never changed;
 * - the task ids that lead an item of `Not Done` become chips;
 * - a `Completed This Session` list of more than three items folds behind a count, closed on a pause card
 *   and open on a completion card.
 *
 * Other `h3` names, the same names outside a card, and level-2 headings are left alone.
 */
export const remarkStageResultParts: Plugin<[], Root> = () => (tree) => {
  for (const node of tree.children) {
    if ((node as unknown as { type: string }).type !== STAGE_RESULT_WRAPPER_TYPE) {
      continue
    }
    const wrapper = node as unknown as { children: RootContent[]; data?: { hProperties?: Record<string, string> } }
    let current: StageResultPartRole | undefined
    let decision: DecisionPart = { recommended: false }
    for (const child of wrapper.children) {
      if (child.type === 'heading') {
        const role = child.depth === 3 ? STAGE_RESULT_PART_ROLES.get(plainText(child.children).trim()) : undefined
        if (role !== undefined) {
          const data = (child.data ??= {}) as { hProperties?: Record<string, string> }
          data.hProperties = { ...data.hProperties, [STAGE_RESULT_PART_ATTRIBUTE]: role }
        }
        current = role
        decision = { recommended: false }
        continue
      }
      if (child.type !== 'list') {
        continue
      }
      if (current === 'decision') {
        for (const item of child.children) {
          markOption(item, decision)
        }
      } else if (current === 'not-done') {
        child.children.forEach(markTaskIds)
      }
    }
    foldCompleted(wrapper, wrapper.data?.hProperties?.['data-stage-result'] === 'implementation-complete')
  }
}
