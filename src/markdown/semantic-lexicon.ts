/**
 * Phrase lists for semantic emphasis (openspec change bilingual-semantic-rendering, design D2).
 *
 * The lists are typed data. The plugin in remarkSemanticEmphasis.ts reads them and applies the position, label and
 * narration rules, so a phrase can be added or removed here without touching the matching code. Chinese entries
 * are written as `Simplified/Traditional` where the two scripts differ, and English entries are case-insensitive.
 */

export type SemanticLevel = 1 | 2 | 3 | 4

export type SemanticKind = 'caution' | 'caveat' | 'ask' | 'conclusion' | 'recommendation' | 'rationale' | 'contrast' | 'result' | 'cause' | 'sequence' | 'addition'

/**
 * `transition`: a sentence or clause start. `label`: the start of a block, followed by a colon.
 * `disclosure`: a clause start, followed by an action verb (negation forms) or alone (requests for a decision).
 */
export type SemanticForm = 'transition' | 'label' | 'disclosure'

export type SemanticLanguage = 'en' | 'zh'

/** One spelling of a word. `traditional` is set only where Traditional Chinese differs from `phrase`. */
export interface SemanticWord {
  phrase: string
  traditional?: string
}

export interface SemanticEntry extends SemanticWord {
  form: SemanticForm
  kind: SemanticKind
  level: SemanticLevel
  /** Transitions only: the phrase must be followed by a comma (`,` in English, `，`, `,` or `：` in Chinese). */
  requireTrailingPunctuation?: boolean
  /** Sequence and addition only: skipped when the clause that follows continues in first person. */
  narrationGuard?: boolean
  /** Disclosures only: the phrase must be followed by one of these action verbs, and the mark covers both. */
  verbs?: readonly SemanticWord[]
}

export interface SemanticLexicon {
  en: readonly SemanticEntry[]
  zh: readonly SemanticEntry[]
}

export const SEMANTIC_KIND_LEVEL: Readonly<Record<SemanticKind, SemanticLevel>> = {
  caution: 1,
  caveat: 1,
  ask: 1,
  conclusion: 2,
  recommendation: 2,
  rationale: 2,
  contrast: 3,
  result: 3,
  cause: 3,
  sequence: 4,
  addition: 4,
}

const en = (...phrases: string[]): SemanticWord[] => phrases.map((phrase) => ({ phrase }))

/** `风险/風險` is one word; a plain `注意` has no Traditional spelling. */
const zh = (...spellings: string[]): SemanticWord[] =>
  spellings.map((spelling) => {
    const [phrase, traditional] = spelling.split('/')
    return traditional ? { phrase, traditional } : { phrase }
  })

const labels = (kind: SemanticKind, words: SemanticWord[]): SemanticEntry[] =>
  words.map((word) => ({
    ...word,
    form: 'label',
    kind,
    level: SEMANTIC_KIND_LEVEL[kind],
  }))

const transitions = (kind: SemanticKind, words: SemanticWord[], options: { requireTrailingPunctuation?: boolean; narrationGuard?: boolean } = {}): SemanticEntry[] =>
  words.map((word) => ({
    ...word,
    form: 'transition',
    kind,
    level: SEMANTIC_KIND_LEVEL[kind],
    ...options,
  }))

/**
 * Verbs whose omission the reader must know about (design D2). Base and past-participle forms are both listed,
 * because "I did not" and "I haven't" take different forms of the same verb.
 */
const EN_NOT_DONE_VERBS = en(
  'run',
  'verify',
  'verified',
  'test',
  'tested',
  'commit',
  'committed',
  'archive',
  'archived',
  'implement',
  'implemented',
  'change',
  'changed',
  'modify',
  'modified',
  'deploy',
  'deployed',
  'push',
  'pushed',
)
const EN_NOTHING_VERBS = en('committed', 'archived', 'implemented', 'staged', 'changed')
const ZH_NOT_DONE_VERBS = zh('运行/運行', '执行/執行', '验证/驗證', '测试/測試', '提交', '归档/歸檔', '改动/改動', '修改', '实现/實現', '部署')

const EN_ENTRIES: SemanticEntry[] = [
  ...labels('caution', en('Warning', 'Warnings', 'Caution', 'Risk', 'Risks', 'Danger', 'Breaking', 'Limitation', 'Limitations')),
  ...labels('caveat', en('Not verified', 'Not done', 'Not run', 'Unverified', 'Still open', 'Uncertain', 'Non-goals', 'Out of scope')),
  ...labels('ask', en('Decisions for you', 'Needs your decision', 'Needs your confirmation')),
  ...labels('conclusion', en('Conclusion', 'Root cause', 'Result', 'Results', 'Summary', 'Verification')),
  ...labels('recommendation', en('Recommendation', 'Recommended', 'Decision', 'Chosen')),
  ...labels(
    'rationale',
    en(
      'Reason',
      'Impact',
      'Assumption',
      'Assumptions',
      'Rationale',
      'Trade-off',
      'Alternative',
      'Alternatives',
      'Alternative considered',
      'Alternatives considered',
      'Rejected',
      'Why',
      'Consequence',
      'Advantage',
      'Advantages',
      'Disadvantage',
      'Disadvantages',
    ),
  ),
  {
    form: 'disclosure',
    kind: 'caveat',
    level: 1,
    phrase: 'I did not',
    verbs: EN_NOT_DONE_VERBS,
  },
  { form: 'disclosure', kind: 'caveat', level: 1, phrase: "I didn't", verbs: EN_NOT_DONE_VERBS },
  { form: 'disclosure', kind: 'caveat', level: 1, phrase: 'I didn’t', verbs: EN_NOT_DONE_VERBS },
  { form: 'disclosure', kind: 'caveat', level: 1, phrase: "I haven't", verbs: EN_NOT_DONE_VERBS },
  { form: 'disclosure', kind: 'caveat', level: 1, phrase: 'I haven’t', verbs: EN_NOT_DONE_VERBS },
  { form: 'disclosure', kind: 'caveat', level: 1, phrase: 'I have not', verbs: EN_NOT_DONE_VERBS },
  { form: 'disclosure', kind: 'caveat', level: 1, phrase: 'Nothing was', verbs: EN_NOTHING_VERBS },
  { form: 'disclosure', kind: 'caveat', level: 1, phrase: 'Nothing is', verbs: EN_NOTHING_VERBS },
  { form: 'disclosure', kind: 'ask', level: 1, phrase: 'Please confirm' },
  ...transitions('contrast', en('However', 'But', 'Nevertheless', 'Nonetheless', 'In contrast', 'On the other hand')),
  ...transitions('contrast', en('Yet', 'Instead', 'Otherwise', 'Actually', 'Still', 'That said'), {
    requireTrailingPunctuation: true,
  }),
  ...transitions('result', en('Therefore', 'Thus', 'Hence', 'Consequently', 'As a result', 'In summary', 'In short', 'In conclusion', 'To summarize')),
  ...transitions('result', en('So', 'Overall', 'In the end', 'Put simply', 'Put plainly', 'In other words'), {
    requireTrailingPunctuation: true,
  }),
  ...transitions('cause', en('Because')),
  ...transitions('cause', en('After all'), { requireTrailingPunctuation: true }),
  ...transitions('sequence', en('First', 'Second', 'Third', 'Finally', 'Lastly'), {
    requireTrailingPunctuation: true,
    narrationGuard: true,
  }),
  ...transitions('addition', en('Additionally', 'Moreover', 'Furthermore', 'Meanwhile'), { narrationGuard: true }),
  ...transitions('addition', en('Also', 'Separately'), { requireTrailingPunctuation: true, narrationGuard: true }),
]

const ZH_ENTRIES: SemanticEntry[] = [
  ...labels('caution', zh('警告', '注意', '风险/風險', '限制', '危险/危險')),
  ...labels('caveat', zh('未验证/未驗證', '没验证的部分/沒驗證的部分', '未提交', '不在范围/不在範圍', '非目标/非目標')),
  ...labels('ask', zh('需要你决定/需要你決定', '需要你确认/需要你確認', '请确认/請確認')),
  ...labels('conclusion', zh('结论/結論', '根因', '结果/結果', '验证/驗證', '验证结果/驗證結果', '测试结果/測試結果')),
  ...labels('recommendation', zh('建议/建議', '推荐/推薦', '决定/決定', '方案')),
  ...labels('rationale', zh('原因', '影响/影響', '假设/假設', '代价/代價', '理由', '失败原因/失敗原因')),
  // Negation prefixes combined with an action verb; the prefix alone is never marked.
  {
    form: 'disclosure',
    kind: 'caveat',
    level: 1,
    phrase: '我没有',
    traditional: '我沒有',
    verbs: ZH_NOT_DONE_VERBS,
  },
  { form: 'disclosure', kind: 'caveat', level: 1, phrase: '没有', traditional: '沒有', verbs: ZH_NOT_DONE_VERBS },
  { form: 'disclosure', kind: 'caveat', level: 1, phrase: '还没有', traditional: '還沒有', verbs: ZH_NOT_DONE_VERBS },
  { form: 'disclosure', kind: 'caveat', level: 1, phrase: '尚未', verbs: ZH_NOT_DONE_VERBS },
  { form: 'disclosure', kind: 'caveat', level: 1, phrase: '未', verbs: ZH_NOT_DONE_VERBS },
  ...zh('需要你确认/需要你確認', '需要你决定/需要你決定', '请确认/請確認').map((word): SemanticEntry => ({
    ...word,
    form: 'disclosure',
    kind: 'ask',
    level: 1,
  })),
  ...transitions('contrast', zh('但是', '但', '然而', '不过/不過', '可是', '相反', '反之', '而不是', '而非', '否则/否則', '另一方面', '其实/其實')),
  ...transitions('result', zh('所以', '因此', '于是/於是', '从而/從而', '总之/總之', '综上/綜上', '综上所述/綜上所述', '总而言之/總而言之', '简而言之/簡而言之')),
  ...transitions('result', zh('说到底/說到底', '说白了/說白了', '结局/結局'), { requireTrailingPunctuation: true }),
  ...transitions('cause', zh('因为/因為', '由于/由於', '毕竟/畢竟')),
  ...transitions('sequence', zh('首先', '其次', '第一', '第二', '第三', '第四', '最后/最後'), {
    requireTrailingPunctuation: true,
    narrationGuard: true,
  }),
  ...transitions('addition', zh('另外', '此外', '而且', '同时/同時'), {
    requireTrailingPunctuation: true,
    narrationGuard: true,
  }),
]

export const DEFAULT_SEMANTIC_LEXICON: SemanticLexicon = {
  en: EN_ENTRIES,
  zh: ZH_ENTRIES,
}

/**
 * Chinese words that begin with a lexicon word but are not a transition (`但愿` is "to hope", not "but").
 * A match is rejected when one of these starts at the same position and is longer than the match.
 */
export const ZH_COMPOUND_EXCEPTIONS: readonly string[] = ['但愿', '但凡', '但求', '最后一个', '最後一個', '同时保持', '同時保持']

/** Labels whose chain may continue after a semicolon: `Assumption: …; Reason: …; Impact: …`. */
export const CHAIN_STARTER_PHRASES: readonly string[] = ['assumption', 'assumptions', 'reason', 'impact', '假设', '假設', '原因', '影响', '影響']

/** Text that follows a sequence or addition word and makes it narration of the agent's own work. */
export const NARRATION_PREFIX = /^[\s,，:：]*(?:I(?:['’](?:ll|m|ve))?(?![\p{L}\p{N}_])|let(?:\s+me|['’]s)(?![\p{L}\p{N}_])|we(?![\p{L}\p{N}_])|我|让我|咱们)/iu

/**
 * Phrases that are deliberately never marked, kept here so tests can pin them. They are progress narration,
 * offers, conditions, ambiguous words and metadata labels. None of them appears in the lists above.
 */
export const NEVER_MARKED_PHRASES: readonly string[] = [
  'Next',
  'Then',
  'Now',
  'Last',
  '接下来',
  '然后',
  '接着',
  '现在',
  '继续',
  'Status',
  '状态',
  'Let me know',
  'Tell me',
  '告诉我',
  '需要的话',
  'For example',
  '比如',
  'If',
  '如果',
  '只是',
  'Author',
  'Copyright notice',
  'Original link',
  '本文作者',
  '版权声明',
  'Co-authored-by',
  'Signed-off-by',
  'Push',
]
