import type { Root, RootContent } from 'mdast'
import type { Plugin } from 'unified'
import { getLevel2HeadingText, groupByHeadings, isLevel2Heading } from './heading-section-groups.js'

export type StageResultTone = 'success' | 'warning' | 'error' | 'progress'

export type StageResultKey =
  | 'implementation-started'
  | 'implementation-complete'
  | 'implementation-paused'
  | 'archive-complete'
  | 'archive-complete-with-warnings'
  | 'archive-failed'
  | 'change-created'
  | 'artifacts-ready'
  | 'proposal-updated'
  | 'commits-created'
  | 'commits-incomplete'

interface StageResultEntry {
  key: StageResultKey
  tone: StageResultTone
}

/**
 * Heading texts of the stage-result blocks that the core prompts ask the executor to open or end
 * with: the OpenSpec stage prompts and the Super Commit `auto-compose-commit.*.hbs` prompts. Keep in
 * sync with repos/hagicode-core/src/PCode.Web/Resources/Prompts/*.hbs; the heading contract test
 * checks it. Matching is in `matchStageResultHeading`.
 */
const STAGE_RESULT_HEADINGS = new Map<string, StageResultEntry>([
  ['Implementation Started', { key: 'implementation-started', tone: 'progress' }],
  ['Implementation Complete', { key: 'implementation-complete', tone: 'success' }],
  ['Implementation Paused', { key: 'implementation-paused', tone: 'warning' }],
  ['Archive Complete', { key: 'archive-complete', tone: 'success' }],
  ['Archive Complete (with warnings)', { key: 'archive-complete-with-warnings', tone: 'warning' }],
  ['Archive Failed', { key: 'archive-failed', tone: 'error' }],
  ['Change Created', { key: 'change-created', tone: 'success' }],
  ['Artifacts Ready', { key: 'artifacts-ready', tone: 'success' }],
  ['Proposal Updated', { key: 'proposal-updated', tone: 'success' }],
  ['Commits Created', { key: 'commits-created', tone: 'success' }],
  ['Commits Incomplete', { key: 'commits-incomplete', tone: 'warning' }],
  ['实现已开始', { key: 'implementation-started', tone: 'progress' }],
  ['实现完成', { key: 'implementation-complete', tone: 'success' }],
  ['实现暂停', { key: 'implementation-paused', tone: 'warning' }],
  ['归档完成', { key: 'archive-complete', tone: 'success' }],
  ['归档完成（带警告）', { key: 'archive-complete-with-warnings', tone: 'warning' }],
  ['归档失败', { key: 'archive-failed', tone: 'error' }],
  ['变更已创建', { key: 'change-created', tone: 'success' }],
  ['工件已就绪', { key: 'artifacts-ready', tone: 'success' }],
  ['提案已更新', { key: 'proposal-updated', tone: 'success' }],
  ['已创建提交', { key: 'commits-created', tone: 'success' }],
  ['提交未完成', { key: 'commits-incomplete', tone: 'warning' }],
])

export const STAGE_RESULT_WRAPPER_TYPE = 'stageResultSection'
const STAGE_RESULT_DATA_ATTRIBUTE = 'data-stage-result'
const STAGE_TONE_DATA_ATTRIBUTE = 'data-stage-tone'

const REASON_SEPARATORS = [':', '：']

/**
 * Entry for a level-2 heading text. A heading matches when its trimmed text equals a known heading
 * ignoring letter case, or equals one followed by `:` or `：` and a free-text reason. Any other
 * suffix does not match, so `Implementation Completed` and `Implementation Notes: paused` stay plain.
 */
function matchStageResultHeading(text: string): StageResultEntry | undefined {
  const normalized = text.trim().toLowerCase()
  for (const [heading, entry] of STAGE_RESULT_HEADINGS) {
    const canonical = heading.toLowerCase()
    if (normalized === canonical) {
      return entry
    }
    const rest = normalized.slice(canonical.length)
    if (normalized.startsWith(canonical) && REASON_SEPARATORS.includes(rest.charAt(0)) && rest.slice(1).trim() !== '') {
      return entry
    }
  }
  return undefined
}

function getStageResultEntry(node: RootContent): StageResultEntry | undefined {
  const text = getLevel2HeadingText(node)
  return text === undefined ? undefined : matchStageResultHeading(text)
}

/**
 * Wraps each recognized stage-result heading and everything after it, up to the next level-2
 * heading (or the end of the message), in one card wrapper. `h3` sub-sections stay inside the
 * card. Messages without a recognized stage heading are left untouched.
 */
export const remarkStageResultSections: Plugin<[], Root> = () => (tree) => {
  if (!tree.children.some((node) => getStageResultEntry(node) !== undefined)) {
    return
  }

  groupByHeadings(tree, {
    wrapperType: STAGE_RESULT_WRAPPER_TYPE,
    resolveGroup: (node) => {
      const entry = getStageResultEntry(node)
      return (
        entry && {
          key: entry.key,
          properties: {
            [STAGE_RESULT_DATA_ATTRIBUTE]: entry.key,
            [STAGE_TONE_DATA_ATTRIBUTE]: entry.tone,
          },
        }
      )
    },
    endsGroup: isLevel2Heading,
  })
}
