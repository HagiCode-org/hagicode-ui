import type { Root, RootContent } from 'mdast'
import type { Plugin } from 'unified'
import { getLevel2HeadingText, groupByHeadings, isLevel2Heading } from './heading-section-groups.js'

export type PromptSectionKey = 'run-mode' | 'output-format' | 'user-input'

/**
 * Exact heading texts (surrounding whitespace ignored) of the prompt-boundary sections of an
 * expanded HagiTask prompt (repos/hagitask presets, `user.hbs`).
 */
const PROMPT_SECTION_HEADINGS = new Map<string, PromptSectionKey>([
  ['Run mode', 'run-mode'],
  ['Output format', 'output-format'],
  ['User input', 'user-input'],
  ['运行模式', 'run-mode'],
  ['输出格式', 'output-format'],
  ['用户输入', 'user-input'],
])

/** The gate heading: grouping happens only when the message also has this section. */
const OUTPUT_FORMAT_KEY: PromptSectionKey = 'output-format'

export const PROMPT_SECTION_DATA_ATTRIBUTE = 'data-prompt-section'
export const PROMPT_SUMMARY_DATA_ATTRIBUTE = 'data-prompt-summary'
const PROMPT_SECTION_WRAPPER_TYPE = 'promptSection'

function getPromptSectionKey(node: RootContent): PromptSectionKey | undefined {
  const text = getLevel2HeadingText(node)
  return text === undefined ? undefined : PROMPT_SECTION_HEADINGS.get(text)
}

interface TextCarrier {
  type: string
  value?: string
  children?: TextCarrier[]
}

/**
 * Collects the level-2 headings that an output-format section asks for. They appear either as
 * inline code (`## Conclusion`) or as lines inside a fenced example (`## Implementation Complete`).
 * Fenced lines are read for display only; they never start a group.
 */
function collectRequestedHeadings(nodes: TextCarrier[]): string[] {
  const found: string[] = []
  const visit = (node: TextCarrier): void => {
    if (node.type === 'inlineCode' && typeof node.value === 'string') {
      const match = /^##\s+(.+)$/.exec(node.value.trim())
      if (match) found.push(match[1].trim())
    } else if (node.type === 'code' && typeof node.value === 'string') {
      for (const line of node.value.split('\n')) {
        const match = /^##\s+(.+)$/.exec(line.trim())
        if (match) found.push(match[1].trim())
      }
    }
    node.children?.forEach(visit)
  }
  nodes.forEach(visit)
  return Array.from(new Set(found))
}

/**
 * Groups prompt-boundary sections (`Run mode`, `Output format`, `User input`) in a user message.
 * A section ends at the next level-2 heading of any kind, so an unrecognized `## Guardrails`
 * stays outside the panel. The plugin is a no-op unless the message has an `Output format`
 * heading. The caller decides the role: it must run only for user messages.
 */
export const remarkPromptSections: Plugin<[], Root> = () => (tree) => {
  if (!tree.children.some((node) => getPromptSectionKey(node) === OUTPUT_FORMAT_KEY)) {
    return
  }

  const groups = groupByHeadings(tree, {
    wrapperType: PROMPT_SECTION_WRAPPER_TYPE,
    resolveGroup: (node) => {
      const key = getPromptSectionKey(node)
      return key && { key, properties: { [PROMPT_SECTION_DATA_ATTRIBUTE]: key } }
    },
    endsGroup: isLevel2Heading,
  })

  for (const group of groups) {
    if (group.key !== OUTPUT_FORMAT_KEY) {
      continue
    }
    const requested = collectRequestedHeadings(group.wrapper.children as TextCarrier[])
    if (requested.length > 0) {
      group.wrapper.data.hProperties[PROMPT_SUMMARY_DATA_ATTRIBUTE] = requested.join(' · ')
    }
  }
}
