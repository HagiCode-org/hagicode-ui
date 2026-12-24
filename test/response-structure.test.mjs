// Response structure moved from the web app: the Markdown plugins that shape stage-result cards, final-response
// sections and prompt sections, and the two components that draw them. Ported from the web app's `__tests__`.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import remarkGfm from 'remark-gfm'
import remarkParse from 'remark-parse'
import { unified } from 'unified'
import { PromptSection } from '../dist/conversation/prompt-section.js'
import { remarkPromptSections, PROMPT_SECTION_DATA_ATTRIBUTE, PROMPT_SUMMARY_DATA_ATTRIBUTE } from '../dist/conversation/prompt-sections.js'
import { FINAL_RESPONSE_TITLES, FINAL_RESPONSE_WRAPPER_TYPE, normalizeTitle, remarkFinalResponseSections } from '../dist/conversation/final-response-sections.js'
import { MAX_STEP_TEXT_LENGTH, remarkFinalResponseShapes } from '../dist/conversation/final-response-shapes.js'
import { StageResultCard, COMMIT_LIST_CLASSES } from '../dist/conversation/stage-result-card.js'
import { MAX_LADDER_CELLS, parseStageResultFacts, progressPercent, remarkStageResultFacts } from '../dist/conversation/stage-result-facts.js'
import { remarkStageResultParts } from '../dist/conversation/stage-result-parts.js'
import { remarkStageResultSections, STAGE_RESULT_WRAPPER_TYPE } from '../dist/conversation/stage-result-sections.js'
import { UiTextProvider } from '../dist/ui-text.js'

// ---------------------------------------------------------------------------------------------------------------------
// Helpers

const parts = unified().use(remarkParse).use(remarkGfm).use(remarkStageResultSections).use(remarkStageResultParts)
const sectionsAndFacts = unified().use(remarkParse).use(remarkGfm).use(remarkStageResultSections).use(remarkStageResultFacts)
const finalSections = unified().use(remarkParse).use(remarkFinalResponseSections).use(remarkFinalResponseShapes)
const promptSections = unified().use(remarkParse).use(remarkGfm).use(remarkPromptSections)

function runWith(processor, markdown) {
  return processor.runSync(processor.parse(markdown))
}

function run(markdown) {
  return runWith(parts, markdown)
}

function propsOf(node) {
  return node?.data?.hProperties
}

function findAll(node, predicate) {
  const found = predicate(node) ? [node] : []
  for (const child of node.children ?? []) {
    found.push(...findAll(child, predicate))
  }
  return found
}

function text(node) {
  if (node.type === 'text') {
    return node.value ?? ''
  }
  return (node.children ?? []).map(text).join('')
}

/** The list items that carry a decision option (they hold a `stageResultOption` name). */
function decisionItems(tree) {
  return findAll(tree, (node) => node.type === 'listItem' && findAll(node, (n) => propsOf(n)?.['data-stage-option'] === 'true').length > 0)
}

function recommendedItems(tree) {
  return findAll(tree, (node) => propsOf(node)?.['data-stage-recommended'] === 'true')
}

function badges(tree) {
  return findAll(tree, (node) => propsOf(node)?.['data-stage-badge'] === 'recommended')
}

function pauseCard(decisionList, heading = '## Implementation Paused', decisionHeading = '### Decision Needed') {
  return [heading, '', '**Reason:** spec contradicts the design', '', decisionHeading, '', decisionList].join('\n')
}

function finalTree(markdown) {
  return runWith(finalSections, markdown)
}

function sectionKeys(tree) {
  return tree.children.filter((node) => node.type === FINAL_RESPONSE_WRAPPER_TYPE).map((node) => propsOf(node)?.['data-final-section'])
}

function sections(tree) {
  return tree.children
    .filter((node) => node.type === FINAL_RESPONSE_WRAPPER_TYPE)
    .map((node) => ({ key: propsOf(node)?.['data-final-section'], children: node.children }))
}

function listItems(tree) {
  const list = (sections(tree)[0]?.children ?? []).find((node) => node.type === 'list')
  return list?.children ?? []
}

function stepProps(markdown) {
  const list = sections(finalTree(markdown))
    .flatMap((section) => section.children)
    .find((node) => node.type === 'list')
  return (list?.children ?? []).map((item) => ({
    index: propsOf(item)?.['data-step-index'],
    text: propsOf(item)?.['data-step-text'],
  }))
}

/** Only the items that are selectable steps. */
function selectable(markdown) {
  return stepProps(markdown).filter((step) => step.index !== undefined)
}

// ---------------------------------------------------------------------------------------------------------------------
// Stage result: recommendation marker in decision options (stage-result-parts)

test('the en-US marker is lifted into a badge with the marker word, and the name keeps the rest', () => {
  const tree = run(pauseCard('1. Update the spec (Recommended): I edit the delta\n2. Change the design: I rewrite it'))

  const [first] = decisionItems(tree)
  assert.equal(propsOf(first)?.['data-stage-recommended'], 'true')
  assert.equal(badges(tree).length, 1)
  assert.equal(text(badges(tree)[0]), 'Recommended')

  const name = findAll(first, (node) => propsOf(node)?.['data-stage-option'] === 'true')[0]
  assert.equal(text(name), 'Update the spec Recommended ')
  assert.equal(text(findAll(first, (node) => propsOf(node)?.['data-stage-next'] === 'true')[0]), 'I edit the delta')
})

test('the zh-CN marker is recognised in a 需要你决定 part', () => {
  const tree = run(pauseCard('1. 更新规格（推荐）：我修改增量规格\n2. 修改设计：我重写设计', '## 实现暂停', '### 需要你决定'))

  const [first] = decisionItems(tree)
  assert.equal(propsOf(first)?.['data-stage-recommended'], 'true')
  assert.equal(text(badges(tree)[0]), '推荐')
})

test('the marker matches either letter case and either bracket style', () => {
  for (const marker of ['(recommended)', '（Recommended）', '(RECOMMENDED)', '（推荐)']) {
    const tree = run(pauseCard(`1. Update the spec ${marker}: I edit the delta`))
    assert.equal(recommendedItems(tree).length, 1, marker)
  }
})

test('look-alikes are ignored: a leading word, a mid-name marker and a name without a separator', () => {
  const lookAlikes = ['1. Recommended changes: I edit the delta', '1. Use the (Recommended) flag: I edit the delta', '1. Update the spec (Recommended)'].join('\n')

  const tree = run(pauseCard(lookAlikes))

  assert.equal(recommendedItems(tree).length, 0)
  assert.equal(badges(tree).length, 0)
  assert.equal(findAll(tree, (node) => propsOf(node)?.['data-stage-recommended'] !== undefined).length, 0)
})

test('only the first marked option of a decision part is recommended', () => {
  const tree = run(pauseCard('1. Update the spec (Recommended): I edit the delta\n2. Change the design: I rewrite it\n3. Stop (Recommended): I stop here'))

  const items = decisionItems(tree)
  assert.equal(propsOf(items[0])?.['data-stage-recommended'], 'true')
  assert.equal(propsOf(items[2])?.['data-stage-recommended'], undefined)
  assert.equal(badges(tree).length, 1)
  // The later marker stays ordinary option text.
  assert.equal(text(findAll(items[2], (node) => propsOf(node)?.['data-stage-option'] === 'true')[0]), 'Stop (Recommended) ')
})

test('each decision part starts a fresh recommendation', () => {
  const markdown = [
    pauseCard('1. Update the spec (Recommended): I edit the delta'),
    '',
    '## Implementation Paused',
    '',
    '**Reason:** second pause',
    '',
    '### Decision Needed',
    '',
    '1. Stop (Recommended): I stop',
  ].join('\n')

  assert.equal(recommendedItems(run(markdown)).length, 2)
})

test('Not Done items and lists outside a card stay unmarked', () => {
  const notDone = ['## Implementation Paused', '', '**Reason:** blocked', '', '### Not Done', '', '- 3.2 Update the spec (Recommended): blocked'].join('\n')
  const outside = '1. Update the spec (Recommended): I edit the delta\n'

  assert.equal(recommendedItems(run(notDone)).length, 0)
  assert.equal(badges(run(notDone)).length, 0)
  assert.equal(recommendedItems(run(outside)).length, 0)
  assert.equal(badges(run(outside)).length, 0)
})

test('an unmarked decision list has no recommendation attribute or badge', () => {
  const tree = run(pauseCard('1. Update the spec: I edit the delta\n2. Change the design: I rewrite it'))

  assert.equal(decisionItems(tree).length, 2)
  assert.equal(recommendedItems(tree).length, 0)
  assert.equal(badges(tree).length, 0)
})

test('the badge carries the marker word as the executor wrote it, and the source is not edited', () => {
  const source = pauseCard('1. 更新规格（推荐）：我修改增量规格')
  const [badge] = badges(run(source))

  assert.ok(source.includes('（推荐）'))
  assert.ok(source.includes(text(badge)))
})

// ---------------------------------------------------------------------------------------------------------------------
// Stage result: sections, facts and the card

test('a stage heading opens a card that runs to the next level-2 heading, and text without one is untouched', () => {
  const tree = runWith(sectionsAndFacts, '## Implementation Complete\n\n**Progress:** 3/4\n\n### Completed This Session\n\n- a\n\n## Notes\n\nafter\n')
  assert.deepEqual(
    tree.children.map((node) => node.type),
    [STAGE_RESULT_WRAPPER_TYPE, 'heading', 'paragraph'],
  )
  assert.equal(propsOf(tree.children[0])?.['data-stage-result'], 'implementation-complete')
  assert.equal(propsOf(tree.children[0])?.['data-stage-tone'], 'success')

  const plain = runWith(sectionsAndFacts, '## Something\n\ntext\n')
  assert.equal(plain.children.some((node) => node.type === STAGE_RESULT_WRAPPER_TYPE), false)
})

test('a stage heading takes a reason after a colon, but not another suffix', () => {
  const card = runWith(sectionsAndFacts, '## Implementation Paused: spec drift\n\ntext\n')
  assert.equal(propsOf(card.children[0])?.['data-stage-result'], 'implementation-paused')
  const notCard = runWith(sectionsAndFacts, '## Implementation Completed\n\ntext\n')
  assert.equal(notCard.children.some((node) => node.type === STAGE_RESULT_WRAPPER_TYPE), false)
})

test('two leading facts become a fact list, and a single fact is left as it is', () => {
  const two = parseStageResultFacts(runWith(sectionsAndFacts, '**Progress:** 1/2\n**Reason:** blocked\n').children[0].children)
  assert.equal(two.facts.length, 2)
  assert.equal(two.facts[0].labelText, 'Progress')
  const one = parseStageResultFacts(runWith(sectionsAndFacts, '**Progress:** 1/2\n').children[0].children)
  assert.equal(one.facts.length, 0)
})

test('a progress ratio gives a percentage, capped at 100, and no percentage without a usable total', () => {
  assert.equal(progressPercent('3/4'), 75)
  assert.equal(progressPercent('5/3'), 100)
  assert.equal(progressPercent('0/0'), undefined)
  assert.equal(progressPercent('done'), undefined)
  assert.equal(MAX_LADDER_CELLS, 24)
})

test('a reason fact is marked for the plate, and a ladder is drawn only up to MAX_LADDER_CELLS', () => {
  const tree = runWith(sectionsAndFacts, '## Implementation Started\n\n**Progress:** 2/3\n**Reason:** spec drift\n')
  const list = tree.children[0].children[1]
  assert.equal(list.type, 'stageResultFacts')
  const [progress, reason] = list.children
  assert.equal(progress.children[1].data.hProperties['data-fact-ladder'], 'true')
  assert.equal(reason.data.hProperties['data-fact-kind'], 'reason')

  const many = runWith(sectionsAndFacts, `## Implementation Started\n\n**Progress:** 1/${MAX_LADDER_CELLS + 1}\n**Reason:** x\n`)
  const [manyProgress] = many.children[0].children[1].children
  assert.equal(manyProgress.children[1].data.hProperties['data-fact-ladder'], undefined)
  assert.equal(manyProgress.children[1].data.hProperties['data-fact-progress'], '4')
})

test('the card draws its tone label and its children, and commit results also get the list classes', () => {
  const english = renderToStaticMarkup(h(StageResultCard, { resultKey: 'implementation-complete', tone: 'success' }, h('p', null, 'body')))
  assert.match(english, /^<section data-stage-result="implementation-complete" data-stage-tone="success" class="[^"]*border-game-success\/60/)
  assert.match(english, /data-testid="stage-result-tone-label">Complete<\/span>/)
  assert.match(english, /<p>body<\/p><\/section>$/)
  // The class string is escaped in the markup (`>` becomes `&gt;`).
  const escapedCommitClass = COMMIT_LIST_CLASSES.split(' ')[0].replace(/&/g, '&amp;').replace(/>/g, '&gt;')
  assert.ok(!english.includes(escapedCommitClass))

  const warning = renderToStaticMarkup(h(StageResultCard, { resultKey: 'commits-incomplete', tone: 'warning' }))
  assert.match(warning, /Needs attention/)
  assert.ok(warning.includes(escapedCommitClass))
})

test('the card asks the app for its tone label through the UI text, with no app text of its own', () => {
  const html = renderToStaticMarkup(h(UiTextProvider, { t: (key) => `[${key}]` }, h(StageResultCard, { resultKey: 'archive-failed', tone: 'error' })))
  assert.match(html, /data-testid="stage-result-tone-label">\[chat\.stageResult\.tone\.error\]</)
})

// ---------------------------------------------------------------------------------------------------------------------
// Prompt sections

test('a prompt section marks its key, groups the output-format headings into a summary, and stays inert otherwise', () => {
  const markdown = [
    '## Run mode',
    '',
    'Read only.',
    '',
    '## Output format',
    '',
    'Use `## Conclusion` and this fence:',
    '',
    '```md',
    '## Implementation Complete',
    '## Conclusion',
    '```',
    '',
    '## User input',
    '',
    'Please fix it.',
    '',
    '## Guardrails',
    '',
    'stays outside',
  ].join('\n')
  const tree = promptSections.runSync(promptSections.parse(markdown))
  const wrappers = tree.children.filter((node) => node.type === 'promptSection')
  assert.deepEqual(
    wrappers.map((node) => propsOf(node)?.[PROMPT_SECTION_DATA_ATTRIBUTE]),
    ['run-mode', 'output-format', 'user-input'],
  )
  const output = wrappers[1]
  assert.equal(propsOf(output)?.[PROMPT_SUMMARY_DATA_ATTRIBUTE], 'Conclusion · Implementation Complete')
  assert.deepEqual(tree.children.slice(-2).map((node) => node.type), ['heading', 'paragraph'])

  const plain = promptSections.runSync(promptSections.parse('## Run mode\n\nno output format here\n'))
  assert.equal(plain.children.some((node) => node.type === 'promptSection'), false)
})

test('an instruction section starts collapsed with its default English label, and user input starts open', () => {
  const instruction = renderToStaticMarkup(h(PromptSection, { sectionKey: 'output-format', summary: 'Conclusion' }, h('p', null, 'x')))
  assert.match(instruction, /data-prompt-section="output-format"/)
  assert.match(instruction, /<details>/)
  assert.match(instruction, />Expected output</)
  assert.match(instruction, /data-testid="prompt-section-summary" title="Conclusion"/)
  assert.match(instruction, />Show details</)

  const input = renderToStaticMarkup(h(PromptSection, { sectionKey: 'user-input' }, h('p', null, 'x')))
  assert.match(input, /<details open="">/)
  assert.match(input, />User input</)
  assert.match(input, />Hide details</)
  assert.doesNotMatch(input, /data-testid="prompt-section-summary"/)
})

test('a prompt section reads its labels through the UI text', () => {
  const html = renderToStaticMarkup(h(UiTextProvider, { t: (key) => `[${key}]` }, h(PromptSection, { sectionKey: 'run-mode' })))
  assert.match(html, /\[chat\.promptSection\.runMode\]/)
  assert.match(html, /\[chat\.promptSection\.expand\]/)
})

// ---------------------------------------------------------------------------------------------------------------------
// Final response: titles and sections

test('the Next step heading is accepted at level 2 and level 3, and a level-3 Conclusion is not', () => {
  assert.deepEqual(sectionKeys(finalTree('### Next step\n\n1. **Do it**: now.\n')), ['next-step'])
  assert.deepEqual(sectionKeys(finalTree('## Next step\n\n1. **Do it**: now.\n')), ['next-step'])
  assert.deepEqual(sectionKeys(finalTree('### 下一步\n\n1. **做它**：现在。\n')), ['next-step'])
  assert.deepEqual(sectionKeys(finalTree('### Conclusion\n\nDone.\n')), [])
  assert.deepEqual(sectionKeys(finalTree('## Conclusion\n\nDone.\n')), ['conclusion'])
  assert.deepEqual(sectionKeys(finalTree('### Something else\n\nText.\n')), [])
})

test('each item of a Next step list gets its 1-based position and action phrase', () => {
  const tree = finalTree(['## Next step', '', '1. **Implement the tasks** (Recommended): do the work.', '2. **Review the design**: check the spec.', '3. **Run the tests**: verify it.'].join('\n'))

  const items = listItems(tree)
  assert.deepEqual(
    items.map((item) => propsOf(item)?.['data-step-index']),
    ['1', '2', '3'],
  )
  assert.deepEqual(
    items.map((item) => propsOf(item)?.['data-step-text']),
    ['Implement the tasks', 'Review the design', 'Run the tests'],
  )
  assert.equal(propsOf(items[0])?.['data-step-primary'], 'true')
  assert.equal(propsOf(items[1])?.['data-step-primary'], undefined)
})

test('a non-bold item gets no index or text, while its bold neighbours keep theirs', () => {
  const tree = finalTree(['### Next step', '', '1. **Implement the tasks**: do it.', '2. A plain item with no action phrase.', '3. **Run the tests**: verify it.'].join('\n'))

  const items = listItems(tree)
  assert.equal(propsOf(items[1])?.['data-step-index'], undefined)
  assert.equal(propsOf(items[1])?.['data-step-text'], undefined)
  assert.equal(propsOf(items[2])?.['data-step-index'], '3')
  assert.equal(propsOf(items[2])?.['data-step-text'], 'Run the tests')
})

test('a single sentence that is not a list is the primary step, with no index', () => {
  const tree = finalTree('## Next step\n\n**Run the tests** now.\n')

  const [, paragraph] = sections(tree)[0].children
  assert.equal(propsOf(paragraph)?.['data-step-primary'], 'true')
  assert.equal(propsOf(paragraph)?.['data-step-index'], undefined)
  assert.equal(propsOf(paragraph)?.['data-step-text'], undefined)
})

test('a message without a recognized heading gets no new attributes', () => {
  const tree = finalTree('## Other\n\n1. **Implement the tasks**: do it.\n')

  assert.deepEqual(sectionKeys(tree), [])
  const list = tree.children.find((node) => node.type === 'list')
  assert.equal(propsOf(list), undefined)
  assert.equal(propsOf(list.children[0])?.['data-step-index'], undefined)
})

test('the Next step headings of every UI locale are accepted at level 2 and 3', () => {
  const NEXT_STEP_HEADINGS = {
    'en-US': ['Next step', 'Next steps', 'Suggested next steps', 'Recommended next steps'],
    'zh-CN': ['下一步', '后续建议', '接下来'],
    'zh-Hant': ['下一步', '後續建議', '接下來'],
    'ja-JP': ['次のステップ'],
    'ko-KR': ['다음 단계'],
    'de-DE': ['Nächste Schritte'],
    'es-ES': ['Próximos pasos'],
    'fr-FR': ['Prochaines étapes'],
    'pt-BR': ['Próximos passos'],
    'ru-RU': ['Следующие шаги'],
  }
  assert.deepEqual(Object.keys(FINAL_RESPONSE_TITLES['next-step']).sort(), Object.keys(NEXT_STEP_HEADINGS).sort())
  for (const [locale, headings] of Object.entries(NEXT_STEP_HEADINGS)) {
    for (const heading of headings) {
      assert.ok(FINAL_RESPONSE_TITLES['next-step'][locale].includes(heading), `${locale} lists ${heading}`)
      assert.deepEqual(sectionKeys(finalTree(`## ${heading}\n\n1. **A**: b.\n`)), ['next-step'], `## ${heading}`)
      assert.deepEqual(sectionKeys(finalTree(`### ${heading}\n\n1. **A**: b.\n`)), ['next-step'], `### ${heading}`)
    }
  }
})

test('case, a leading emoji or number, a trailing colon and a trailing period are not part of a title', () => {
  for (const heading of ['NEXT STEPS', '🚀 Next step', '3. Next step', 'Next step:', '下一步：', '✅ 1) Nächste Schritte:']) {
    assert.deepEqual(sectionKeys(finalTree(`## ${heading}\n\n1. **A**: b.\n`)), ['next-step'], heading)
  }
  assert.deepEqual(sectionKeys(finalTree('## Next step.\n\n1. **A**: b.\n')), ['next-step'])
  assert.deepEqual(sectionKeys(finalTree('## 下一步。\n\n1. **A**：b。\n')), ['next-step'])
  assert.equal(normalizeTitle('  🚀 2. Próximos Pasos : '), 'próximos pasos')
})

test('a heading whose text is bold or italic, and a lone bold line, open a Next step section', () => {
  assert.deepEqual(sectionKeys(finalTree('## **Next step**\n\n1. **A**: b.\n')), ['next-step'])
  assert.deepEqual(sectionKeys(finalTree('### _Next steps_\n\n1. **A**: b.\n')), ['next-step'])
  assert.deepEqual(sectionKeys(finalTree('Done.\n\n**Next step**\n\n1. **A**: b.\n')), ['next-step'])
  assert.deepEqual(stepProps('**Next steps:**\n\n1. **A**: b.\n'), [{ index: '1', text: 'A' }])
})

test('a title that merely contains or starts with a next-step phrase is not a section', () => {
  for (const heading of ['Next steps in the migration plan', 'The next step', 'Next step options', '下一步骤详解', 'Steps']) {
    assert.deepEqual(sectionKeys(finalTree(`## ${heading}\n\n1. **A**: b.\n`)), [], heading)
  }
  assert.deepEqual(sectionKeys(finalTree('**Next step** is to run the tests.\n')), [])
  assert.deepEqual(sectionKeys(finalTree('#### Next step\n\n1. **A**: b.\n')), [])
  assert.deepEqual(sectionKeys(finalTree('# Next step\n\n1. **A**: b.\n')), [])
})

test('Conclusion and Assumptions take no bold-line form, and Assumptions opens at level 3 with an empty marker', () => {
  assert.deepEqual(sectionKeys(finalTree('**Conclusion**\n\nDone.\n')), [])
  assert.deepEqual(sectionKeys(finalTree('**Assumptions (if any)**\n\nNone.\n')), [])
  for (const heading of ['Assumptions (if any)', '假设（如有）']) {
    assert.deepEqual(sectionKeys(finalTree(`### ${heading}\n\nNone.\n`)), ['assumptions'], `### ${heading}`)
    assert.deepEqual(sectionKeys(finalTree(`## ${heading}\n\nNone.\n`)), ['assumptions'], `## ${heading}`)
  }
  const tree = finalTree('### Assumptions (if any)\n\nNone.\n')
  assert.equal(propsOf(tree.children[0])?.['data-final-empty'], 'true')
  assert.deepEqual(sectionKeys(finalTree('### Assumptions\n\ntext\n')), [])
  assert.deepEqual(sectionKeys(finalTree('### Assumptions about the plan (if any)\n\ntext\n')), [])
})

test('a Next step section ends at the next heading of the same or a higher level', () => {
  const markdown = '## Next step\n\n1. **A**: b.\n\n## Notes\n\n1. **Not a step**: x.\n'
  const tree = finalTree(markdown)
  assert.deepEqual(sectionKeys(tree), ['next-step'])
  assert.deepEqual(
    tree.children.map((node) => node.type),
    [FINAL_RESPONSE_WRAPPER_TYPE, 'heading', 'list'],
  )
  assert.deepEqual(stepProps(markdown), [{ index: '1', text: 'A' }])
})

test('a deeper heading stays inside a Next step section, and a bold-line section ends at any heading', () => {
  assert.equal(finalTree('## Next step\n\n1. **A**: b.\n\n### Detail\n\ntext\n').children.length, 1)
  assert.equal(finalTree('**Next step**\n\n1. **A**: b.\n\n### Detail\n\ntext\n').children.length, 3)
})

test('only the last of two Next step sections is selectable', () => {
  const markdown = '## Next step\n\n1. **Old one**: a.\n2. **Old two**: b.\n\n## Notes\n\ntext\n\n### Next steps\n\n1. **New one**: c.\n2. **New two**: d.\n'
  const [first, second] = sections(finalTree(markdown))
  const itemsOf = (section) => section.children.find((node) => node.type === 'list').children
  assert.equal(first.key, 'next-step')
  assert.deepEqual(
    itemsOf(first).map((item) => propsOf(item)?.['data-step-index']),
    [undefined, undefined],
  )
  assert.deepEqual(
    itemsOf(first).map((item) => propsOf(item)?.['data-step']),
    ['true', 'true'],
  )
  assert.deepEqual(
    itemsOf(second).map((item) => propsOf(item)?.['data-step-text']),
    ['New one', 'New two'],
  )
})

test('an empty section and a section of only a heading do not throw', () => {
  assert.deepEqual(sectionKeys(finalTree('## Next step\n')), ['next-step'])
  assert.deepEqual(selectable('## Next step\n\n## Notes\n'), [])
  assert.doesNotThrow(() => finalTree('## Next step\n\n1.\n'))
})

test('a Next step heading stays inert inside a blockquote, a code fence or a list item', () => {
  assert.deepEqual(sectionKeys(finalTree('> ## Next step\n>\n> 1. **A**: b.\n')), [])
  assert.deepEqual(sectionKeys(finalTree('```md\n## Next step\n\n1. **A**: b.\n```\n')), [])
  assert.deepEqual(sectionKeys(finalTree('- ## Next step\n\n  1. **A**: b.\n')), [])
  assert.deepEqual(sectionKeys(finalTree('    ## Next step\n\n    1. **A**: b.\n')), [])
})

test('a headline split by emphasis, code and a link reads as plain text', () => {
  assert.deepEqual(stepProps('## Next step\n\n1. **Run *all* the `npm test` [docs](https://x.y)**: go.\n'), [{ index: '1', text: 'Run all the npm test docs' }])
})

test('whitespace and line breaks in a headline collapse to single spaces', () => {
  assert.deepEqual(stepProps('## Next step\n\n1. **Run  the\\\ntests**: go.\n'), [{ index: '1', text: 'Run the tests' }])
})

test('an item whose bold phrase has no text gets no index', () => {
  assert.deepEqual(stepProps('## Next step\n\n1. **![](https://x.y/a.png)**: go.\n2. **B**: x.\n'), [
    { index: undefined, text: undefined },
    { index: '2', text: 'B' },
  ])
})

test('items that open with code, a link or plain text stay inert, and their neighbours stay stable', () => {
  assert.deepEqual(
    stepProps(['## Next step', '', '1. `npm test` and then more', '2. [Read the docs](https://x.y): now', '3. Run **the tests**', '4. **Ship it**: go'].join('\n')),
    [
      { index: undefined, text: undefined },
      { index: undefined, text: undefined },
      { index: undefined, text: undefined },
      { index: '4', text: 'Ship it' },
    ],
  )
})

test('steps are numbered by list position, whatever number the author typed', () => {
  assert.deepEqual(stepProps('## Next step\n\n3. **Three**: a.\n4. **Four**: b.\n'), [
    { index: '1', text: 'Three' },
    { index: '2', text: 'Four' },
  ])
})

test('a list of twelve steps marks each with its own position', () => {
  const items = Array.from({ length: 12 }, (_, i) => `${i + 1}. **Step ${i + 1}**: x.`).join('\n')
  const props = stepProps(`## Next step\n\n${items}\n`)
  assert.equal(props.length, 12)
  assert.deepEqual(props[11], { index: '12', text: 'Step 12' })
})

test('an unordered list is not selectable', () => {
  assert.deepEqual(selectable('## Next step\n\n- **A**: x.\n- **B**: y.\n'), [])
})

test('a loose list and a list with a nested list mark only the headline of each item', () => {
  assert.deepEqual(stepProps('## Next step\n\n1. **A**: x.\n\n2. **B**: y.\n\n   Extra paragraph.\n'), [
    { index: '1', text: 'A' },
    { index: '2', text: 'B' },
  ])
  const outer = sections(finalTree('## Next step\n\n1. **A**: x.\n   1. **Inner**: i.\n   2. **Other inner**: j.\n2. **B**: y.\n'))[0].children.find(
    (node) => node.type === 'list',
  )
  assert.deepEqual(
    outer.children.map((item) => propsOf(item)?.['data-step-index']),
    ['1', '2'],
  )
  const inner = outer.children[0].children.find((node) => node.type === 'list')
  assert.equal(propsOf(inner), undefined)
  assert.deepEqual(
    inner.children.map((item) => propsOf(item)?.['data-step-index']),
    [undefined, undefined],
  )
})

test('a very long headline is capped at MAX_STEP_TEXT_LENGTH characters, ending with an ellipsis', () => {
  const long = 'word '.repeat(200).trim()
  const [step] = stepProps(`## Next step\n\n1. **${long}**: x.\n`)
  assert.equal(Array.from(step.text ?? '').length, MAX_STEP_TEXT_LENGTH)
  assert.equal(step.text?.endsWith('…'), true)
  const emoji = '😀'.repeat(300)
  const [emojiStep] = stepProps(`## Next step\n\n1. **${emoji}**: x.\n`)
  assert.equal(Array.from(emojiStep.text ?? '').length, MAX_STEP_TEXT_LENGTH)
  assert.doesNotMatch(emojiStep.text, /[\ud800-\udbff](?![\udc00-\udfff])/)
})

test('a prefix of a message being written never throws, and a recognized item keeps its text from the first time it appears', () => {
  const FULL = ['Done.', '', '### Next step', '', '1. **Implement the tasks** (Recommended): start with `task 1`.', '2. **Review the *design* first**: check the spec.', '3. **Run the tests**: verify it.', ''].join('\n')
  const final = new Map(stepProps(FULL).map((step) => [step.index, step.text]))
  assert.equal(final.size, 3)
  for (let end = 0; end <= FULL.length; end += 1) {
    let props = []
    assert.doesNotThrow(() => {
      props = stepProps(FULL.slice(0, end))
    }, `prefix ${end}`)
    for (const step of props) {
      if (step.index !== undefined) {
        assert.equal(step.text, final.get(step.index), `prefix ${end}, step ${step.index}`)
      }
    }
  }
})

test('no step is selectable before the first bold phrase is closed', () => {
  assert.deepEqual(selectable('### Next step\n\n1. **Implement the ta'), [])
  assert.deepEqual(selectable('### Next step\n\n1. **Implement the tasks'), [])
  assert.deepEqual(stepProps('### Next step\n\n1. **Implement the tasks**'), [{ index: '1', text: 'Implement the tasks' }])
})

test('the section and shape plugins take one linear pass over a long message', () => {
  // Measured in the web app: these two plugins take a few milliseconds; remark's own parse dominates and is not ours.
  const body = Array.from({ length: 1500 }, (_, i) => `## Topic ${i}\n\nParagraph ${i} with **bold** text.\n\n- item\n`).join('\n')
  const tree = finalSections.parse(`${body}\n### Next step\n\n1. **A**: b.\n`)
  const start = performance.now()
  const result = finalSections.runSync(tree)
  const elapsed = performance.now() - start
  assert.deepEqual(sectionKeys(result), ['next-step'])
  assert.ok(elapsed < 250, `took ${elapsed} ms`)
})
