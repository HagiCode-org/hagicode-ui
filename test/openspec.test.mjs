// OpenSpec rendering moved from the web app: the document model, the change data, the section, mark and artifact markup,
// the remark structure plugin and the document stylesheet. The web's DOM tests become static-markup assertions here.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import remarkGfm from 'remark-gfm'
import remarkParse from 'remark-parse'
import { unified } from 'unified'
import { UiTextProvider } from '../dist/ui-text.js'
import { findOpenSpecHeadingEffect, findOpenSpecHeadingRole, getOpenSpecDocumentKind } from '../dist/openspec/document-kind.js'
import { OpenSpecArtifactList } from '../dist/openspec/openspec-artifact-list.js'
import { OpenSpecChangeMetadataPanel } from '../dist/openspec/openspec-change-metadata-panel.js'
import { OpenSpecFoldProvider } from '../dist/openspec/openspec-fold-context.js'
import { OpenSpecMark } from '../dist/openspec/openspec-mark.js'
import { OpenSpecSection } from '../dist/openspec/openspec-section.js'
import { getOpenSpecFileTypeColor, getOpenSpecFileTypeOrder } from '../dist/openspec/file-tab-style.js'
import {
  findArtifactIdForPath,
  getOpenSpecSessionId,
  hasZeroTasksWarning,
  normalizeArtifactSource,
  normalizeOpenSpecChangeDetails,
  normalizeOpenSpecChangeTaskProgress,
} from '../dist/openspec/openspec-change.js'
import { remarkOpenSpecStructure } from '../dist/openspec/remark-openspec-structure.js'

// The English strings the components read, as in the web app's en-US `proposal.yml`. The package's own `ui-text-en.ts`
// carries the same keys once they are added there (see the report); these tests supply them through UiTextProvider.
const EN = {
  'proposal.thirdArea.fileViewer.collapseSection': 'Collapse {{title}}',
  'proposal.thirdArea.fileViewer.expandSection': 'Expand {{title}}',
  'proposal.thirdArea.fileViewer.progress': '{{done}}/{{total}} done',
  'proposal.openSpecChange.metadataLabel': 'Change metadata',
  'proposal.openSpecChange.noMetadata': 'No .openspec.yaml metadata for this change.',
  'proposal.openSpecChange.schema': 'Schema',
  'proposal.openSpecChange.preset': 'Preset',
  'proposal.openSpecChange.created': 'Created',
  'proposal.openSpecChange.goal': 'Goal',
  'proposal.openSpecChange.areas': 'Areas',
  'proposal.openSpecChange.specs': 'Specs',
  'proposal.openSpecChange.specsSkipped': 'skipped (skip_specs: true)',
  'proposal.openSpecChange.specsIncluded': 'included',
  'proposal.openSpecChange.capabilities': 'Capabilities',
  'proposal.openSpecChange.retiresCapabilities': 'retires capabilities',
  'proposal.openSpecChange.openSession': 'Open session',
  'proposal.openSpecChange.artifactsLabel': 'Artifacts',
  'proposal.openSpecChange.source.cli': 'source: CLI',
  'proposal.openSpecChange.source.files': 'source: files',
  'proposal.openSpecChange.sourceHint.cli': 'Statuses come from openspec status.',
  'proposal.openSpecChange.sourceHint.files': 'The OpenSpec CLI did not answer. The list is built from the change files.',
  'proposal.openSpecChange.status.done': 'done',
  'proposal.openSpecChange.status.ready': 'ready',
  'proposal.openSpecChange.status.blocked': 'blocked',
  'proposal.openSpecChange.status.missing': 'missing',
  'proposal.openSpecChange.status.skipped': 'skipped',
  'proposal.openSpecChange.needs': 'needs {{deps}}',
  'proposal.openSpecChange.taskCounts': 'Tasks {{completed}} / {{total}} complete',
  'proposal.openSpecChange.taskRemaining': '({{count}} remaining)',
  'proposal.openSpecChange.zeroTasksWarning': 'No checkbox found in the task files. This change counts as having zero tasks.',
}

const translate = (key, values) => {
  const template = EN[key] ?? key
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, name) => (values && name in values ? String(values[name]) : match))
}

const withText = (element) => h(UiTextProvider, { t: translate }, element)

test('a document kind follows the artifact id when there is one, and the file name otherwise', () => {
  const byArtifact = [
    ['proposal', 'proposal'],
    ['design', 'design'],
    ['tasks', 'tasks'],
    ['specs', 'spec'],
  ]
  for (const [artifactId, kind] of byArtifact) {
    assert.equal(getOpenSpecDocumentKind('notes.md', 'notes.md', artifactId), kind)
  }
  assert.equal(getOpenSpecDocumentKind('research.md', 'research.md', 'research'), 'generic')
  assert.equal(getOpenSpecDocumentKind('proposal.md', 'proposal.md', 'research'), 'generic')
  assert.equal(getOpenSpecDocumentKind('tasks.md', 'tasks.md', 'toString'), 'generic')

  assert.equal(getOpenSpecDocumentKind('proposal.md'), 'proposal')
  assert.equal(getOpenSpecDocumentKind('Design.md'), 'design')
  assert.equal(getOpenSpecDocumentKind('tasks.md', 'tasks.md', undefined), 'tasks')
  assert.equal(getOpenSpecDocumentKind('spec.md', 'specs/auth/spec.md', null), 'spec')
  assert.equal(getOpenSpecDocumentKind('spec.md', 'spec.md', ''), 'generic')
  assert.equal(getOpenSpecDocumentKind('research.md', 'research.md'), 'generic')
})

test('a heading role or effect is found by its normalized title, within its artifact type only', () => {
  assert.equal(findOpenSpecHeadingRole('proposal', '  What   Changes ')?.role, 'what-changes')
  assert.equal(findOpenSpecHeadingRole('design', 'Goals / Non-Goals')?.role, 'goals')
  assert.equal(findOpenSpecHeadingRole('generic', 'why'), undefined)
  assert.equal(findOpenSpecHeadingEffect('spec', 'Added Requirements'), 'added')
  assert.equal(findOpenSpecHeadingEffect('proposal', 'Modified Capabilities'), 'modified')
  assert.equal(findOpenSpecHeadingEffect('design', 'Added Requirements'), undefined)
})

test('the change reader keeps a full session snapshot and drops malformed entries', () => {
  const details = normalizeOpenSpecChangeDetails({
    basePath: 'openspec/changes/demo',
    files: [],
    metadata: {
      schema: 'spec-driven',
      created: '2026-12-20',
      affectedAreas: ['web', '', 3],
      skipSpecs: true,
      extensions: { 'x-hagicode-session': 'session-1', 'x-other': 5 },
    },
    artifacts: [
      { id: 'proposal', outputPath: 'proposal.md', status: 'done', requires: [], missingDeps: [], existingPaths: ['proposal.md'] },
      { id: 'tasks', outputPath: 'tasks.md', status: 'blocked', requires: ['design'], missingDeps: ['design'] },
      { outputPath: 'no-id.md' },
      'garbage',
    ],
    artifactSource: 'CLI',
    taskProgress: { completed: 2, total: 5, remaining: 3, source: 'CLI', warnings: [] },
  })

  assert.deepStrictEqual(details.metadata, {
    schema: 'spec-driven',
    preset: undefined,
    created: '2026-12-20',
    goal: undefined,
    affectedAreas: ['web'],
    skipSpecs: true,
    retireCapabilities: undefined,
    extensions: { 'x-hagicode-session': 'session-1' },
  })
  assert.deepStrictEqual(
    details.artifacts.map((artifact) => artifact.id),
    ['proposal', 'tasks'],
  )
  assert.deepStrictEqual(details.artifacts[1].existingPaths, [])
  assert.equal(details.artifactSource, 'CLI')
  assert.deepStrictEqual(details.taskProgress, { completed: 2, total: 5, remaining: 3, source: 'CLI', warnings: [] })
  assert.equal(getOpenSpecSessionId(details.metadata), 'session-1')
})

test('an older backend that sends only files shows nothing new', () => {
  assert.deepStrictEqual(normalizeOpenSpecChangeDetails({ basePath: 'x', files: [] }), {
    metadata: undefined,
    artifacts: [],
    artifactSource: undefined,
    taskProgress: undefined,
  })
  assert.deepStrictEqual(normalizeOpenSpecChangeDetails(undefined), { artifacts: [] })
})

test('task progress derives the remaining count and rejects malformed counts', () => {
  assert.deepStrictEqual(normalizeOpenSpecChangeTaskProgress({ completed: 1, total: 4 }), {
    completed: 1,
    total: 4,
    remaining: 3,
    source: undefined,
    warnings: [],
  })
  assert.equal(normalizeOpenSpecChangeTaskProgress({ completed: 5, total: 4 }), undefined)
  assert.equal(normalizeOpenSpecChangeTaskProgress({ completed: -1, total: 4 }), undefined)
  assert.equal(normalizeOpenSpecChangeTaskProgress({ completed: 1.5, total: 4 }), undefined)
  assert.equal(normalizeOpenSpecChangeTaskProgress(null), undefined)
})

test('only the CLI and FILES sources are known, and a file maps to the artifact that lists it', () => {
  assert.equal(normalizeArtifactSource('CLI'), 'CLI')
  assert.equal(normalizeArtifactSource('FILES'), 'FILES')
  assert.equal(normalizeArtifactSource(''), undefined)
  assert.equal(normalizeArtifactSource('cli'), undefined)

  const artifacts = normalizeOpenSpecChangeDetails({
    artifacts: [{ id: 'specs', outputPath: 'specs/**/*.md', status: 'done', existingPaths: ['specs/auth/spec.md'] }],
  }).artifacts
  assert.equal(findArtifactIdForPath(artifacts, 'specs\\auth\\spec.md'), 'specs')
  assert.equal(findArtifactIdForPath(artifacts, 'notes.md'), undefined)
  assert.equal(hasZeroTasksWarning(['zero-tasks']), true)
  assert.equal(hasZeroTasksWarning([]), false)
  assert.equal(hasZeroTasksWarning(undefined), false)
  assert.equal(getOpenSpecSessionId(undefined), undefined)
})

test('the artifact list labels a CLI answer, lists each artifact with its dependencies and counts the tasks', () => {
  const artifacts = [
    { id: 'proposal', outputPath: 'proposal.md', status: 'done', requires: [], missingDeps: [], existingPaths: ['proposal.md'] },
    { id: 'specs', outputPath: 'specs/**/*.md', status: 'skipped', requires: ['proposal'], missingDeps: [], existingPaths: [] },
    { id: 'design', outputPath: 'design.md', status: 'ready', requires: ['proposal'], missingDeps: [], existingPaths: [] },
    { id: 'tasks', outputPath: 'tasks.md', status: 'blocked', requires: ['design', 'specs'], missingDeps: ['design'], existingPaths: [] },
  ]
  const html = renderToStaticMarkup(
    withText(h(OpenSpecArtifactList, { artifacts, artifactSource: 'CLI', taskProgress: { completed: 3, total: 7, remaining: 4, source: 'CLI', warnings: [] } })),
  )

  assert.match(html, /^<section aria-label="Artifacts" class="flex flex-col gap-2 text-xs" data-testid="openspec-artifact-list">/)
  assert.match(html, /<span class="[^"]*" title="Statuses come from openspec status\." data-source="CLI">[\s\S]*source: CLI<\/span>/)
  const rows = [...html.matchAll(/<li [^>]*data-artifact-id="([^"]+)"/g)].map((match) => match[1])
  assert.deepStrictEqual(rows, ['proposal', 'specs', 'design', 'tasks'])
  assert.match(html, /data-artifact-id="proposal" data-status="done"/)
  assert.match(html, />blocked · needs design</)
  assert.match(html, /title="proposal\.md">proposal\.md</)
  assert.match(html, /data-testid="openspec-task-counts">Tasks 3 \/ 7 complete \(4 remaining\)</)
  assert.doesNotMatch(html, /openspec-zero-tasks-warning/)
})

test('the artifact list names a file-based answer, shows an unknown status as it comes and drops the counts without progress', () => {
  const html = renderToStaticMarkup(
    withText(h(OpenSpecArtifactList, { artifacts: [{ id: 'proposal', outputPath: 'proposal.md', status: 'stale', requires: [], missingDeps: [], existingPaths: [] }], artifactSource: 'FILES' })),
  )
  assert.match(html, /title="The OpenSpec CLI did not answer\. The list is built from the change files\." data-source="FILES"/)
  assert.match(html, /source: files/)
  assert.match(html, /data-status="stale"[^>]*>[\s\S]*stale<\/span>/)
  assert.doesNotMatch(html, /openspec-task-counts/)
})

test('the artifact list warns when the task files hold no checkbox, and renders nothing with no data', () => {
  const warning = renderToStaticMarkup(
    withText(h(OpenSpecArtifactList, { artifacts: [], taskProgress: { completed: 0, total: 0, remaining: 0, source: 'FILES', warnings: ['zero-tasks'] } })),
  )
  assert.match(warning, /data-testid="openspec-task-counts">Tasks 0 \/ 0 complete \(0 remaining\)</)
  assert.match(warning, /<p role="status"[^>]*data-testid="openspec-zero-tasks-warning"[^>]*>[\s\S]*No checkbox found in the task files\. This change counts as having zero tasks\.<\/p>/)
  assert.doesNotMatch(warning, /<ul/)

  assert.equal(renderToStaticMarkup(withText(h(OpenSpecArtifactList, { artifacts: [] }))), '')
})

test('the metadata panel shows every field and offers to open the creating session', () => {
  const metadata = {
    schema: 'spec-driven',
    preset: 'hagicode',
    created: '2026-12-20',
    goal: 'Show change metadata on both OpenSpec pages',
    affectedAreas: ['web', 'hagicode-core'],
    skipSpecs: true,
    retireCapabilities: true,
    extensions: { 'x-hagicode-session': '7f3a1b2c-0000-4000-8000-00000000c91e' },
  }
  const html = renderToStaticMarkup(withText(h(OpenSpecChangeMetadataPanel, { metadata, currentSessionId: 'another-session', onOpenSession: () => {} })))

  assert.match(html, /^<section aria-label="Change metadata"/)
  for (const text of ['spec-driven', 'hagicode', '2026-12-20', 'Show change metadata on both OpenSpec pages', 'web, hagicode-core', 'skipped (skip_specs: true)', 'retires capabilities']) {
    assert.ok(html.includes(text), `expected the panel to show ${text}`)
  }
  assert.match(html, /title="7f3a1b2c-0000-4000-8000-00000000c91e">7f3a…91e</)
  assert.match(html, /<button[^>]*>Open session<svg/)
})

test('the metadata panel shows the session without a link inside that session or without a handler', () => {
  const metadata = { affectedAreas: [], extensions: { 'x-hagicode-session': '7f3a1b2c-0000-4000-8000-00000000c91e' } }
  const inside = renderToStaticMarkup(
    withText(h(OpenSpecChangeMetadataPanel, { metadata, currentSessionId: '7f3a1b2c-0000-4000-8000-00000000c91e', onOpenSession: () => {} })),
  )
  assert.match(inside, /x-hagicode-session/)
  assert.doesNotMatch(inside, /Open session/)

  const noHandler = renderToStaticMarkup(withText(h(OpenSpecChangeMetadataPanel, { metadata })))
  assert.match(noHandler, /7f3a…91e/)
  assert.doesNotMatch(noHandler, /Open session/)
})

test('the metadata panel shows placeholders for missing fields and leaves out optional rows', () => {
  const html = renderToStaticMarkup(withText(h(OpenSpecChangeMetadataPanel, { metadata: { schema: 'spec-driven', affectedAreas: [], extensions: {} } })))
  assert.match(html, /<dt class="text-muted-foreground">Preset<\/dt><dd class="truncate font-mono">—<\/dd>/)
  assert.match(html, /<dt class="text-muted-foreground">Specs<\/dt><dd class="truncate">included<\/dd>/)
  assert.doesNotMatch(html, />Goal</)
  assert.doesNotMatch(html, />Areas</)
  assert.doesNotMatch(html, /x-hagicode-session/)
})

test('the metadata panel says so when the change has no metadata', () => {
  const html = renderToStaticMarkup(withText(h(OpenSpecChangeMetadataPanel)))
  assert.equal(html, '<p class="text-xs text-muted-foreground" data-testid="openspec-change-metadata-empty">No .openspec.yaml metadata for this change.</p>')
})

test('a section that is not foldable renders as a plain block around its children', () => {
  const html = renderToStaticMarkup(
    withText(h(OpenSpecSection, { 'data-kind': 'section', 'data-title': 'Notes', 'data-section-key': 'section:notes#0' }, h('p', null, 'Plain body'))),
  )
  assert.equal(html, '<div class="os-section" data-kind="section" data-title="Notes" data-section-key="section:notes#0"><p>Plain body</p></div>')
})

test('a foldable section labels its toggle, tints its bar by slot and shows no count without tasks', () => {
  const heading = h('h2', { 'data-slot': 'amber' }, 'Why')
  const html = renderToStaticMarkup(
    withText(
      h(
        OpenSpecFoldProvider,
        null,
        h(OpenSpecSection, { 'data-kind': 'section', 'data-title': 'Why', 'data-section-key': 'section:why#0', 'data-role': 'why' }, heading, h('p', null, 'Body')),
      ),
    ),
  )
  assert.match(html, /<div class="os-section-header" data-bar="amber">/)
  assert.match(html, /<button[^>]*aria-label="Collapse Why"[^>]*class="os-section-toggle"|<button[^>]*class="os-section-toggle"[^>]*aria-label="Collapse Why"/)
  assert.match(html, /<div class="os-section-heading"><h2 data-slot="amber">Why<\/h2><\/div>/)
  assert.doesNotMatch(html, /os-section-count/)
  assert.match(html, /<div class="os-section-body-inner"><p>Body<\/p><\/div>/)
})

test('a completed task group starts folded, with a check mark and its progress', () => {
  const html = renderToStaticMarkup(
    withText(
      h(
        OpenSpecSection,
        { 'data-kind': 'group', 'data-title': '1. Setup', 'data-section-key': 'group:1. setup#0', 'data-role': 'group-done', 'data-done': '2', 'data-total': '2' },
        h('h2', { 'data-slot': 'slate' }, '1. Setup'),
        h('ul', null, h('li', null, 'task')),
      ),
    ),
  )
  assert.match(html, /aria-label="Expand 1\. Setup"/)
  assert.match(html, /aria-expanded="false"/)
  assert.match(html, /<span class="os-section-count" title="2\/2 done">✓ 2\/2<\/span>/)
  assert.match(html, /hidden=""[^>]*class="os-section-body"/)
})

test('an open task group starts expanded and counts without a check mark', () => {
  const html = renderToStaticMarkup(
    withText(
      h(
        OpenSpecSection,
        { 'data-kind': 'group', 'data-title': '2. Ship', 'data-section-key': 'group:2. ship#0', 'data-role': 'group-open', 'data-done': '1', 'data-total': '3' },
        h('h2', { 'data-slot': 'teal' }, '2. Ship'),
      ),
    ),
  )
  assert.match(html, /aria-label="Collapse 2\. Ship"/)
  assert.match(html, /<span class="os-section-count" title="1\/3 done">1\/3<\/span>/)
  assert.doesNotMatch(html, /✓/)
})

test('a mark renders its kind and keyword, and no keyword attribute without one', () => {
  assert.equal(renderToStaticMarkup(h(OpenSpecMark, null, 'SHALL')), '<span class="os-mark os-mark-normative" data-mark="normative">SHALL</span>')
  assert.equal(
    renderToStaticMarkup(h(OpenSpecMark, { 'data-mark': 'task-id', 'data-keyword': '1.2' }, '1.2')),
    '<span class="os-mark os-mark-task-id" data-mark="task-id" data-keyword="1.2">1.2</span>',
  )
})

test('the file tab order and colour follow the file type', () => {
  assert.equal(getOpenSpecFileTypeOrder('proposal'), 1)
  assert.equal(getOpenSpecFileTypeOrder('design'), 2)
  assert.equal(getOpenSpecFileTypeOrder('tasks'), 3)
  assert.equal(getOpenSpecFileTypeOrder('spec'), 4)
  assert.equal(getOpenSpecFileTypeOrder('other'), 999)
  assert.equal(getOpenSpecFileTypeColor('proposal'), 'var(--status-info)')
  assert.equal(getOpenSpecFileTypeColor('tasks'), 'var(--status-success)')
  assert.equal(getOpenSpecFileTypeColor('design'), 'var(--status-warning)')
  assert.equal(getOpenSpecFileTypeColor('spec'), undefined)
})

// ---- remark structure plugin -------------------------------------------------------------------------------------

// remark-gfm supplies the task-list checkboxes the plugin counts, as the web app's Markdown pipeline does.
const processorFor = (kind) => unified().use(remarkParse).use(remarkGfm).use(remarkOpenSpecStructure, { kind })

const transform = (markdown, kind) => {
  const processor = processorFor(kind)
  return processor.runSync(processor.parse(markdown))
}

const textOf = (node) => (typeof node.value === 'string' ? node.value : (node.children ?? []).map(textOf).join(''))

/** Every node the plugin stamped with an element name (`os-section`, `os-mark`), in document order. */
const stamped = (node, out = []) => {
  if (node.data?.hName) {
    out.push({ name: node.data.hName, props: node.data.hProperties ?? {} })
  }
  for (const child of node.children ?? []) {
    stamped(child, out)
  }
  return out
}

const findHeading = (node, title) => {
  if (node.type === 'heading' && textOf(node) === title) {
    return node
  }
  for (const child of node.children ?? []) {
    const found = findHeading(child, title)
    if (found) {
      return found
    }
  }
  return undefined
}

const headingProps = (tree, title) => findHeading(tree, title)?.data?.hProperties ?? {}

test('a spec document gets its section tree, requirement and scenario keywords, and no text changes', () => {
  const markdown = [
    '# Auth Spec',
    '',
    '## ADDED Requirements',
    '',
    '### Requirement: Login',
    '',
    'The system SHALL allow login. 系统必须保存会话。',
    '',
    '#### Scenario: Good',
    '',
    '- **GIVEN** a user',
    '- **WHEN** the user submits',
    '- **AND** the form is valid',
    '- **THEN** the session starts',
    '',
  ].join('\n')

  const original = unified().use(remarkParse).use(remarkGfm).parse(markdown)
  const tree = transform(markdown, 'spec')
  assert.equal(textOf(tree), textOf(original))

  const nodes = stamped(tree)
  const containers = nodes.filter((node) => node.name === 'os-section')
  assert.deepStrictEqual(
    containers.map((node) => node.props['data-kind']),
    ['section', 'requirement', 'scenario'],
  )
  assert.equal(containers[0].props['data-effect'], 'added')
  assert.equal(containers[0].props['data-label'], 'ADDED')
  assert.equal(containers[1].props['data-effect'], 'added', 'a requirement inherits the delta effect')
  assert.equal(containers[1].props['data-title'], 'Requirement: Login')

  const marks = nodes.filter((node) => node.name === 'os-mark').map((node) => [node.props['data-mark'], node.props['data-keyword']])
  assert.deepStrictEqual(marks, [
    ['requirement-tag', 'Requirement:'],
    ['normative', 'SHALL'],
    ['normative', '必须'],
    ['scenario-tag', 'Scenario:'],
    ['scenario-condition', 'GIVEN'],
    ['scenario-condition', 'WHEN'],
    ['scenario-condition', 'AND'],
    ['scenario-outcome', 'THEN'],
  ])
  assert.equal(tree.children[0].data.hProperties['data-slot'], 'slate')
  assert.equal(tree.children[0].data.hProperties['data-label'], 'SPEC')
})

test('a proposal gets its heading roles and marks BREAKING', () => {
  const markdown = ['# Change', '', '## Why', '', 'Needed.', '', '## What Changes', '', '**BREAKING** the API moves.', '', '## New Capabilities', '', 'Items.', ''].join('\n')
  const tree = transform(markdown, 'proposal')

  assert.equal(tree.children[0].data.hProperties['data-slot'], 'blue')
  assert.equal(tree.children[0].data.hProperties['data-label'], 'PROPOSAL')
  assert.deepStrictEqual(headingProps(tree, 'Why'), { 'data-role': 'why', 'data-slot': 'amber', 'data-edge': 'solid', 'data-weight': 'regular' })
  assert.equal(headingProps(tree, 'What Changes')['data-role'], 'what-changes')
  const sections = stamped(tree).filter((node) => node.name === 'os-section')
  assert.equal(sections.at(-1).props['data-effect'], 'added')
  assert.deepStrictEqual(
    stamped(tree).filter((node) => node.name === 'os-mark').map((node) => node.props['data-mark']),
    ['breaking'],
  )
})

test('a tasks document groups its checkboxes, marks task IDs and Verify, and folds a finished group', () => {
  const markdown = [
    '# Tasks',
    '',
    '## 1. Setup',
    '',
    '- [x] 1.1 Write the thing',
    '- [x] 1.2 Verify: it works',
    '',
    '## 2. Ship',
    '',
    '- [ ] 2.1 Release',
    '',
  ].join('\n')
  const original = unified().use(remarkParse).use(remarkGfm).parse(markdown)
  const tree = transform(markdown, 'tasks')
  assert.equal(textOf(tree), textOf(original))

  const groups = stamped(tree).filter((node) => node.name === 'os-section')
  assert.deepStrictEqual(
    groups.map((node) => [node.props['data-kind'], node.props['data-role'], node.props['data-done'], node.props['data-total']]),
    [
      ['group', 'group-done', '2', '2'],
      ['group', 'group-open', '0', '1'],
    ],
  )
  const marks = stamped(tree).filter((node) => node.name === 'os-mark').map((node) => [node.props['data-mark'], node.props['data-keyword']])
  assert.deepStrictEqual(marks, [
    ['task-id', '1.1'],
    ['task-id', '1.2'],
    ['verify', 'Verify:'],
    ['task-id', '2.1'],
  ])
})

test('a design document marks normative words, and a generic document is left as it is', () => {
  const markdown = ['# Design', '', '## Decisions', '', 'We MUST keep the format.', ''].join('\n')
  const marks = stamped(transform(markdown, 'design')).filter((node) => node.name === 'os-mark')
  assert.deepStrictEqual(
    marks.map((node) => node.props['data-keyword']),
    ['MUST'],
  )
  assert.equal(stamped(transform(markdown, 'generic')).length, 0)
})

// ---- stylesheet -------------------------------------------------------------------------------------------------

test('the OpenSpec sheet styles the document profile and leaves the viewer shell to the app', () => {
  const source = readFileSync(new URL('../openspec.css', import.meta.url), 'utf8')
  const css = source.replace(/\/\*[\s\S]*?\*\//g, '')
  assert.match(css, /^@import '\.\/semantic-marks\.css';/m)
  assert.match(css, /\.openspec-document \.os-section-header\[data-bar\] \{/)
  assert.match(css, /\.openspec-document \.os-mark-normative \{/)
  assert.match(css, /\.openspec-document\.openspec-document-compact \.os-section\[data-kind='scenario'\] \{/)
  assert.doesNotMatch(css, /openspec-document-scroll|openspec-file-content|scroll-area-viewport/)
  assert.doesNotMatch(css, /^\.openspec-document p \{/m)
})
