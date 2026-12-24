import type { Root, RootContent } from 'mdast'
import type { Plugin } from 'unified'
import { groupByHeadings } from './heading-section-groups.js'
import { STAGE_RESULT_WRAPPER_TYPE } from './stage-result-sections.js'

export const FINAL_RESPONSE_WRAPPER_TYPE = 'finalResponseSection'

export type FinalResponseSectionKey = 'conclusion' | 'assumptions' | 'next-step'

/**
 * The accepted section titles, in one place. A title is matched as a whole (never as a prefix or a substring), after
 * `normalizeTitle`: case, a leading emoji or number (`🚀 `, `3. `) and a trailing colon are ignored. So
 * `Next steps in the migration plan` is NOT a `Next step` section, while `## 🚀 Next steps:` is.
 *
 * `Next step` is listed for every UI locale (en, zh-CN, zh-Hant, ja, ko, de, es, fr, pt-BR, ru); `Conclusion` and
 * `Assumptions` keep the two languages the HagiTask prompt packages emit.
 * Keep in sync with the `## Output format` block of those packages (repos/hagitask, repos/hagitask-community-packages).
 */
export const FINAL_RESPONSE_TITLES: Readonly<Record<FinalResponseSectionKey, Readonly<Record<string, readonly string[]>>>> = {
  conclusion: {
    'en-US': ['Conclusion'],
    'zh-CN': ['结论'],
  },
  assumptions: {
    'en-US': ['Assumptions (if any)'],
    'zh-CN': ['假设（如有）'],
  },
  'next-step': {
    'en-US': ['Next step', 'Next steps', 'Suggested next steps', 'Recommended next steps', 'Suggested next step', 'Recommended next step'],
    'zh-CN': ['下一步', '下一步建议', '下一步行动', '后续建议', '后续步骤', '接下来'],
    'zh-Hant': ['下一步', '下一步建議', '下一步行動', '後續建議', '後續步驟', '接下來'],
    'ja-JP': ['次のステップ', '次のステップの提案', '次のアクション', '次の一手'],
    'ko-KR': ['다음 단계', '다음 단계 제안', '추천 다음 단계', '권장 다음 단계'],
    'de-DE': ['Nächster Schritt', 'Nächste Schritte', 'Empfohlene nächste Schritte', 'Vorgeschlagene nächste Schritte'],
    'es-ES': ['Próximo paso', 'Próximos pasos', 'Siguiente paso', 'Siguientes pasos'],
    'fr-FR': ['Prochaine étape', 'Prochaines étapes', 'Étape suivante', 'Étapes suivantes'],
    'pt-BR': ['Próximo passo', 'Próximos passos', 'Próxima etapa', 'Próximas etapas'],
    'ru-RU': ['Следующий шаг', 'Следующие шаги', 'Дальнейшие шаги'],
  },
}

const LEADING_SYMBOLS = /^[^\p{L}\p{N}（(]+/u
const LEADING_NUMBER = /^\d{1,2}\s*[.)、:：-]\s*/
const TRAILING_COLON = /[\s:：.。]+$/

/** Case, leading emoji/symbols, a leading list number and a trailing colon are not part of a section title. */
export function normalizeTitle(text: string): string {
  return text.normalize('NFC').trim().replace(LEADING_SYMBOLS, '').replace(LEADING_NUMBER, '').replace(TRAILING_COLON, '').replace(/\s+/g, ' ').toLocaleLowerCase('en-US')
}

/** Title -> section key, built from the table once. */
const FINAL_RESPONSE_HEADINGS = new Map<string, FinalResponseSectionKey>()
for (const key of Object.keys(FINAL_RESPONSE_TITLES) as FinalResponseSectionKey[]) {
  for (const titles of Object.values(FINAL_RESPONSE_TITLES[key])) {
    for (const title of titles) {
      FINAL_RESPONSE_HEADINGS.set(normalizeTitle(title), key)
    }
  }
}

const SECTION_DATA_ATTRIBUTE = 'data-final-section'

/**
 * `Next step` and `Assumptions (if any)` are also accepted at level 3, the heading level the backend prompts emit
 * (session-annotation-processing and openspec-v1-ff in hagicode-core, pinned by ProposalFlowStagePromptTests); the
 * title must still match exactly. `Conclusion` stays level 2: widening it would wrap unrelated `###` headings inside
 * agent answers. Only `Next step` also opens from a lone bold line (`**Next step**`).
 *
 * The treatment applies wherever the markdown renderer runs (assistant text, task results, thinking and code
 * output): it is a property of the text, not of the surface. Selecting steps is not: it needs the message id, which
 * only the assistant text paths of MessageRenderer pass, so the same list stays a static rail everywhere else.
 */
const LEVEL_3_KEYS: ReadonlySet<FinalResponseSectionKey> = new Set<FinalResponseSectionKey>(['next-step', 'assumptions'])
const BOLD_LINE_KEYS: ReadonlySet<FinalResponseSectionKey> = new Set<FinalResponseSectionKey>(['next-step'])

/** Plain text of inline content made only of text, emphasis and strong; `undefined` when anything else is inside. */
function inlineTitle(children: readonly RootContent[]): string | undefined {
  let text = ''
  for (const child of children) {
    if (child.type === 'text') {
      text += child.value
    } else if (child.type === 'strong' || child.type === 'emphasis') {
      const inner = inlineTitle(child.children as RootContent[])
      if (inner === undefined) {
        return undefined
      }
      text += inner
    } else {
      return undefined
    }
  }
  return text
}

interface SectionStart {
  key: FinalResponseSectionKey
  /** Heading depth, or `0` for a bold line. */
  depth: number
}

/**
 * Only nodes at the root can open a section, so a `Next step` heading inside a blockquote, a list item or a code
 * fence stays plain markdown.
 */
function getSectionStart(node: RootContent): SectionStart | undefined {
  let depth = 0
  let children: readonly RootContent[]
  if (node.type === 'heading' && (node.depth === 2 || node.depth === 3)) {
    depth = node.depth
    children = node.children as RootContent[]
  } else if (node.type === 'paragraph' && node.children.length === 1 && node.children[0].type === 'strong') {
    children = node.children as RootContent[]
  } else {
    return undefined
  }
  const title = inlineTitle(children)
  const key = title === undefined ? undefined : FINAL_RESPONSE_HEADINGS.get(normalizeTitle(title))
  if (key === undefined) {
    return undefined
  }
  // Level 2 opens any section; a level-3 heading or a bold line opens only the keys that allow that form.
  const allowed = depth === 2 || (depth === 3 ? LEVEL_3_KEYS.has(key) : BOLD_LINE_KEYS.has(key))
  return allowed ? { key, depth } : undefined
}

/**
 * Wraps each recognized final-response heading and the content after it (up to the next
 * recognized heading) in a `section` element. Any recognized heading triggers the wrapper, with
 * or without a `Conclusion` heading; a message with no recognized heading keeps its plain markdown
 * tree. A stage-result card always ends a final-response section, so the two never nest.
 *
 * A `Next step` section also ends at the next heading of the same or a higher level (a lone bold line ends at any
 * heading), so a `## Notes` after it is not swallowed into the step list's section. Position is otherwise not
 * checked: every `Next step` section is shaped, and the shaper makes only the last one selectable.
 */
export const remarkFinalResponseSections: Plugin<[], Root> = () => (tree) => {
  let open: SectionStart | null = null
  groupByHeadings(tree, {
    wrapperType: FINAL_RESPONSE_WRAPPER_TYPE,
    resolveGroup: (node) => {
      const start = getSectionStart(node)
      if (start) {
        open = start
      }
      return start && { key: start.key, properties: { [SECTION_DATA_ATTRIBUTE]: start.key } }
    },
    // Wrappers from earlier plugins are not mdast node types, hence the widened comparison.
    endsGroup: (node) => {
      if ((node as { type: string }).type === STAGE_RESULT_WRAPPER_TYPE) {
        return true
      }
      const current = open as SectionStart | null
      return current?.key === 'next-step' && node.type === 'heading' && (current.depth === 0 || node.depth <= current.depth)
    },
  })
}
