import type { Root } from 'mdast'
import type { Node } from 'unist'
import type { Plugin } from 'unified'
import { visit } from 'unist-util-visit'
import {
  findOpenSpecHeadingEffect,
  findOpenSpecHeadingRole,
  normalizeOpenSpecHeadingTitle,
  OPEN_SPEC_EFFECT_LABELS,
  OPEN_SPEC_H1_ACCENT,
  OPEN_SPEC_H1_LABEL,
  OPEN_SPEC_TASK_GROUP_ROLES,
  type OpenSpecDocumentKind,
  type OpenSpecEffect,
  type OpenSpecHeadingRole,
} from './document-kind.js'

/**
 * Turns an OpenSpec document's mdast tree into sections, marks and stamped attributes. The plugin never edits text:
 * every child keeps its original `position`, so block annotation IDs and stored content stay the same as in the
 * generic rendering. Nodes that react-markdown emits as `os-section` and `os-mark` are rendered by the components
 * in openspec-section.tsx and openspec-mark.tsx.
 */

export interface OpenSpecStructureOptions {
  kind: OpenSpecDocumentKind
}

type MarkdownNode = Node & {
  type: string
  children?: MarkdownNode[]
  value?: string
  depth?: number
  checked?: boolean | null
  data?: { hName?: string; hProperties?: Record<string, string> }
}

type Properties = Record<string, string>

type SectionKind = 'section' | 'group' | 'requirement' | 'scenario'

interface OpenSection {
  depth: number
  kind: SectionKind
  heading: MarkdownNode
  title: string
  role?: OpenSpecHeadingRole
  effect?: OpenSpecEffect
  key: string
  body: MarkdownNode[]
}

const PHRASING_PARENTS = new Set(['paragraph', 'heading', 'tableCell'])
const MARK_DESCEND_TYPES = new Set(['strong', 'emphasis', 'delete'])
const WORD_START = '(?<![\\p{L}\\p{N}_])'
const WORD_END = '(?![\\p{L}\\p{N}_])'
const NORMATIVE_PATTERN = new RegExp(`${WORD_START}(SHALL\\s+NOT|MUST\\s+NOT|SHALL|MUST|SHOULD|MAY)${WORD_END}`, 'gu')
// Chinese has no word boundaries, so these match literally. 可以, 不可用 and 应当 are left out on purpose.
const NORMATIVE_ZH_PATTERN = /必须|必須|不得|不应|不應|禁止|应该|應該/gu
const VERIFY_PATTERN = new RegExp(`${WORD_START}Verify:`, 'gu')
const SCENARIO_KEYWORDS: Record<string, 'condition' | 'outcome' | 'continue'> = {
  GIVEN: 'condition',
  WHEN: 'condition',
  THEN: 'outcome',
  AND: 'continue',
  BUT: 'continue',
}

const plainText = (node: MarkdownNode): string => {
  if (typeof node.value === 'string') {
    return node.value
  }
  return (node.children ?? []).map(plainText).join('')
}

const createMark = (mark: string, children: MarkdownNode[], keyword?: string): MarkdownNode => {
  const hProperties: Properties = { 'data-mark': mark }
  if (keyword) {
    hProperties['data-keyword'] = keyword
  }
  return {
    type: 'osMark',
    data: { hName: 'os-mark', hProperties },
    children,
  } as MarkdownNode
}

const stampHeading = (heading: MarkdownNode, properties: Properties) => {
  if (Object.keys(properties).length === 0) {
    return
  }
  heading.data = {
    ...heading.data,
    hProperties: { ...heading.data?.hProperties, ...properties },
  }
}

const headingProperties = (role: OpenSpecHeadingRole | undefined, effect: OpenSpecEffect | undefined): Properties => {
  const properties: Properties = {}
  if (role) {
    properties['data-role'] = role.role
    properties['data-slot'] = role.slot
    properties['data-edge'] = role.edge
    properties['data-weight'] = role.weight
  }
  if (effect) {
    properties['data-effect'] = effect
    properties['data-label'] = OPEN_SPEC_EFFECT_LABELS[effect]
  }
  return properties
}

const countCheckboxes = (nodes: MarkdownNode[]): { done: number; total: number } => {
  let done = 0
  let total = 0
  const walk = (node: MarkdownNode) => {
    if (node.type === 'listItem' && typeof node.checked === 'boolean') {
      total += 1
      if (node.checked) {
        done += 1
      }
    }
    ;(node.children ?? []).forEach(walk)
  }
  nodes.forEach(walk)
  return { done, total }
}

/** Splits a text node around every match. Splitting keeps the same characters, so the extracted text is unchanged. */
const splitText = (node: MarkdownNode, pattern: RegExp, mark: string): MarkdownNode[] => {
  const value = node.value ?? ''
  const parts: MarkdownNode[] = []
  let last = 0
  for (const match of value.matchAll(pattern)) {
    const start = match.index ?? 0
    const text = match[0]
    if (start > last) {
      parts.push({ type: 'text', value: value.slice(last, start) } as MarkdownNode)
    }
    parts.push(createMark(mark, [{ type: 'text', value: text } as MarkdownNode], text))
    last = start + text.length
  }
  if (parts.length === 0) {
    return [node]
  }
  if (last < value.length) {
    parts.push({ type: 'text', value: value.slice(last) } as MarkdownNode)
  }
  return parts
}

const markPhrasing = (parent: MarkdownNode, pattern: RegExp, mark: string) => {
  parent.children = (parent.children ?? []).flatMap((child) => {
    if (child.type === 'text') {
      return splitText(child, pattern, mark)
    }
    if (MARK_DESCEND_TYPES.has(child.type)) {
      markPhrasing(child, pattern, mark)
    }
    return [child]
  })
}

const markNormative = (tree: MarkdownNode) => {
  visit(
    tree as Node,
    (node) => PHRASING_PARENTS.has((node as MarkdownNode).type),
    (node) => {
      markPhrasing(node as MarkdownNode, NORMATIVE_PATTERN, 'normative')
      markPhrasing(node as MarkdownNode, NORMATIVE_ZH_PATTERN, 'normative')
    },
  )
}

const markVerifyAndTaskIds = (tree: MarkdownNode) => {
  visit(tree as Node, 'listItem', (node) => {
    const item = node as MarkdownNode
    if (typeof item.checked !== 'boolean') {
      return
    }
    const firstParagraph = item.children?.[0]
    const firstText = firstParagraph?.children?.[0]
    const taskId = firstText?.type === 'text' ? /^\d+\.\d+(?=\s|$)/.exec(firstText.value ?? '') : null
    if (firstParagraph && firstText && taskId) {
      const rest = (firstText.value ?? '').slice(taskId[0].length)
      firstParagraph.children = [
        createMark('task-id', [{ type: 'text', value: taskId[0] } as MarkdownNode], taskId[0]),
        ...(rest ? [{ type: 'text', value: rest } as MarkdownNode] : []),
        ...(firstParagraph.children ?? []).slice(1),
      ]
    }
    item.children?.forEach((paragraph) => {
      if (paragraph.type === 'paragraph') {
        markPhrasing(paragraph, VERIFY_PATTERN, 'verify')
      }
    })
  })
}

const markBreaking = (tree: MarkdownNode) => {
  visit(tree as Node, 'strong', (node, index, parent) => {
    const strong = node as MarkdownNode
    if (!parent || index === undefined || plainText(strong) !== 'BREAKING') {
      return
    }
    ;(parent as MarkdownNode).children![index] = createMark('breaking', strong.children ?? [])
  })
}

const markRequirementTags = (tree: MarkdownNode) => {
  visit(tree as Node, 'heading', (node) => {
    const heading = node as MarkdownNode
    if (heading.depth !== 3 && heading.depth !== 4) {
      return
    }
    const first = heading.children?.[0]
    const tag = first?.type === 'text' ? /^(Requirement|Scenario):/.exec(first.value ?? '') : null
    if (first && tag) {
      const rest = (first.value ?? '').slice(tag[0].length)
      heading.children = [
        createMark(heading.depth === 3 ? 'requirement-tag' : 'scenario-tag', [{ type: 'text', value: tag[0] } as MarkdownNode], tag[0]),
        ...(rest ? [{ type: 'text', value: rest } as MarkdownNode] : []),
        ...(heading.children ?? []).slice(1),
      ]
    }
  })
}

/** Marks the leading GIVEN / WHEN / THEN / AND / BUT of each scenario item; AND and BUT follow the previous group. */
const markScenarioKeywords = (tree: MarkdownNode) => {
  visit(
    tree as Node,
    (node) => (node as MarkdownNode).data?.hProperties?.['data-kind'] === 'scenario',
    (node) => {
      let previousGroup: 'condition' | 'outcome' | undefined
      visit(node as Node, 'listItem', (item) => {
        const paragraph = (item as MarkdownNode).children?.[0]
        const strong = paragraph?.type === 'paragraph' ? paragraph.children?.[0] : undefined
        if (!paragraph || strong?.type !== 'strong') {
          return
        }
        const keyword = plainText(strong)
        const group = SCENARIO_KEYWORDS[keyword]
        if (!group) {
          return
        }
        const resolved = group === 'continue' ? previousGroup : group
        if (!resolved) {
          return
        }
        previousGroup = resolved
        paragraph.children![0] = createMark(`scenario-${resolved}`, strong.children ?? [], keyword)
      })
    },
  )
}

const applyMarks = (tree: MarkdownNode, kind: OpenSpecDocumentKind) => {
  if (kind === 'spec' || kind === 'design') {
    markNormative(tree)
  }
  if (kind === 'spec') {
    markRequirementTags(tree)
    markScenarioKeywords(tree)
  }
  if (kind === 'proposal') {
    markBreaking(tree)
  }
  if (kind === 'tasks') {
    markVerifyAndTaskIds(tree)
  }
}

/** Builds the section tree. A section ends at the next heading of the same or a higher level. */
const buildSections = (root: MarkdownNode, kind: OpenSpecDocumentKind) => {
  const output: MarkdownNode[] = []
  const stack: OpenSection[] = []
  const keyCounts = new Map<string, number>()
  const currentList = () => (stack.length > 0 ? stack[stack.length - 1].body : output)

  const nextKey = (title: string, sectionKind: SectionKind) => {
    const base = `${sectionKind}:${normalizeOpenSpecHeadingTitle(title)}`
    const count = keyCounts.get(base) ?? 0
    keyCounts.set(base, count + 1)
    return `${base}#${count}`
  }

  const inheritedEffect = () => [...stack].reverse().find((section) => section.effect)?.effect

  const closeSection = (section: OpenSection) => {
    const container: MarkdownNode = {
      type: 'osSection',
      children: [section.heading, ...section.body],
    } as MarkdownNode

    // data-slot stays off the container: the Collapsible root already uses it.
    const properties: Properties = {
      'data-kind': section.kind,
      'data-title': section.title,
      'data-section-key': section.key,
    }
    let role = section.role
    if (section.kind === 'group') {
      const { done, total } = countCheckboxes(section.body)
      role = total > 0 && done === total ? OPEN_SPEC_TASK_GROUP_ROLES.done : OPEN_SPEC_TASK_GROUP_ROLES.open
      properties['data-done'] = String(done)
      properties['data-total'] = String(total)
    }
    stampHeading(section.heading, headingProperties(role, section.effect))
    const containerRole = headingProperties(role, section.effect)
    delete containerRole['data-slot']
    Object.assign(properties, containerRole)
    container.data = { hName: 'os-section', hProperties: properties }
    currentList().push(container)
  }

  const openSection = (heading: MarkdownNode, depth: number): OpenSection | undefined => {
    const title = plainText(heading).trim()
    if (depth === 2) {
      if (kind === 'tasks' && /^\d+\.\s/.test(title)) {
        return { depth, kind: 'group', heading, title, key: nextKey(title, 'group'), body: [] }
      }
      const role = findOpenSpecHeadingRole(kind, title)
      const effect = findOpenSpecHeadingEffect(kind, title)
      return { depth, kind: 'section', heading, title, role, effect, key: nextKey(title, 'section'), body: [] }
    }
    if (kind === 'spec' && depth === 3 && title.startsWith('Requirement:')) {
      return {
        depth,
        kind: 'requirement',
        heading,
        title,
        effect: inheritedEffect(),
        key: nextKey(title, 'requirement'),
        body: [],
      }
    }
    if (kind === 'spec' && depth === 4 && title.startsWith('Scenario:')) {
      return { depth, kind: 'scenario', heading, title, key: nextKey(title, 'scenario'), body: [] }
    }
    return undefined
  }

  for (const child of root.children ?? []) {
    if (child.type !== 'heading') {
      currentList().push(child)
      continue
    }

    const depth = child.depth ?? 1
    while (stack.length > 0 && stack[stack.length - 1].depth >= depth) {
      closeSection(stack.pop()!)
    }

    if (depth === 1) {
      stampHeading(child, { 'data-slot': OPEN_SPEC_H1_ACCENT[kind as Exclude<OpenSpecDocumentKind, 'generic'>], 'data-label': OPEN_SPEC_H1_LABEL[kind as Exclude<OpenSpecDocumentKind, 'generic'>] })
      currentList().push(child)
      continue
    }

    const section = openSection(child, depth)
    if (section) {
      stack.push(section)
      continue
    }

    const effect = findOpenSpecHeadingEffect(kind, plainText(child).trim())
    if (effect) {
      stampHeading(child, headingProperties(undefined, effect))
    }
    currentList().push(child)
  }

  while (stack.length > 0) {
    closeSection(stack.pop()!)
  }

  root.children = output
}

export const remarkOpenSpecStructure: Plugin<[OpenSpecStructureOptions], Root> = (options) => (tree) => {
  if (!options || options.kind === 'generic') {
    return
  }
  const root = tree as unknown as MarkdownNode
  buildSections(root, options.kind)
  applyMarks(root, options.kind)
}
