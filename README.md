# @hagicode/ui

HagiCode design tokens and React components: base controls, Markdown and agent views.

Components: `accordion`, `action-emphasis`, `action-empty-state`, `alert`, `alert-dialog`, `back-to-top-button`, `badge`, `button`, `button-press-bloom`, `card`, `checkbox`, `collapsible`, `collapsible-chevron`, `connection-test-panel`, `demo-bar`, `demo-tour`, `avatar`, `breadcrumb`, `button-group`, `choice-rail`, `combobox`, `command-palette`, `confirm-dialog`, `count-up`, `flip-list`, `hero-built-in-skills-group`, `hero-equipment-option`, `hero-kit-bay`, `hero-kit-library`, `hero-kit-model`, `hero-loadout-slot`, `hero-portrait-status`, `kit-parts`, `language-list`, `loadout-panel-parts`, `loadout-status`, `meter`, `model-picker`, `no-cli-fallback`, `progress-ring`, `section-nav`, `skill-card`, `skill-kit-tag-filter`, `stat-readout`, `use-composed-input`, `context-menu`, `dialog`, `disabled-tooltip-wrapper`, `field`, `field-row`, `fieldset-card`, `correction-button`, `mention-textarea`, `proposal-name-section`, `remote-input-arrival`, `remote-input-field`, `header-action-button`, `running-border-highlight`, `scheduled-message-marker`, `hero-avatar`, `hero-avatar-sprite-image`, `viewport-lazy-hero-avatar`, `hero-avatar-thumbnail-tile`, `avatar-series-card`, `sprite-icon`, `icon-group-browser`, `icon-picker-dialog`, `project-avatar`, `repository-icon`, `repository-status-indicator`, `repository-change-marker`, `repository-sync-lane`, `project-list-header`, `project-running-indicator`, `global-view-card`, `theme-icon`, `theme-swatch-preview`, `theme-summary-strip`, `theme-family-card`, `theme-preview-card`, `saga-progress-meter`, `saga-state-chip`, `saga-status-row`, `header-saga-status`, `saga-worker-group-card`, `loop-group-card`, `status-notice`, `error-fallback`, `tab-error-fallback`, `startup-status`, `discard-changes-dialog`, `type-to-confirm-dialog`, `blocked-action-dialog`, `rebase-dialog`, `conversation-mode-switch`, `send-steer-button`, `quick-send-steer-buttons`, `side-dock`, `session-status-pill`, `session-list-states`, `proposal-name-info`, `session-list-collapsed`, `session-list-header`, `session-list-item`, `submit-dispatch-stage`, `dispatch-stage-model`, `creation-drawer-badge`, `creation-more-options`, `creation-checklist-panel`, `image-upload-button`, `image-preview-item`, `image-preview-list`, `favorites-list-popover`, `favorite-load-confirm-dialog`, `save-favorite-prompt`, `recent-setups-strip`, `status-tone`, `use-matrix-cue`, `matrix-header`, `matrix-row`, `matrix-cell`, `matrix-session-line`, `matrix-group-line`, `repository-card`, `repository-row`, `repository-card-error-boundary`, `access-zones`, `all-scope-option`, `scope-galaxy`, `repository-selection-panel`, `other-projects-selector`, `other-project-row`, `scope-summary-line`, `hero-selection-card`, `hero-selection-card-content`, `hero-selection-card-utils`, `hero-selection-card-layout`, `hero-status-markers`, `hero-commit-motion`, `hero-roster-motion`, `hero-split-button`, `agent-cli-feature-indicators`, `model-capability-summary`, `model-catalog-status`, `form`, `hagi-panel`, `hover-card`, `input-group`, `input-otp`, `item`, `menubar`, `navigation-menu`, `pagination`, `resizable`, `responsive-overflow-actions`, `rolling-number`, `select-field`, `settings-card`, `settings-page-header`, `settings-row`, `sidebar`, `skill-icon`, `slider`, `tab-panel-fixed`, `table`, `text-field`, `text-switch`, `toggle`, `toggle-group`, `trace`, `truncated-tab-label`, `drawer`, `dropdown-menu`, `empty`, `image-lightbox`, `inline-help-tooltip`, `input`, `kbd`, `label`, `letter-avatar`, `morph-icon`, `native-select`, `popover`, `progress`, `radio-group`, `scroll-area`, `search-input`, `select`, `separator`, `sheet`, `shortcut-keys`, `skeleton`, `spinner`, `standard-action-button`, `switch`, `tabs`, `textarea`, `toaster`, `tooltip`, `view-standby` (plus `morph-glyphs`, `toast-lifetime`, `use-view-standby`, `choice-rail-layout`, `mention-tokens`, `timestamp`, `trigger-hue`, `use-roomy-density`, `use-document-visibility`, `use-side-dock-state`, `use-disclosure-presence`, `repository-status`, `repository-scope`, `scope-flight`, `scope-galaxy-orbits`, `session-bucket`, `remote-controls-placement`, `palette/*`, `progress-tier`, `utils` and `floating-layer`, `wizard-choice-card`, `wizard-step-shell`, `wizard-tab-list`, `version-display`, `firework`, `release-notes-list`, `profile-avatar-settings`, `agent-type-filter-bar`, `balanced-pill-rows`, `header-mobile-qr-code`, `rotating-mark`, `layout-switcher`, `layout-preview`, `layout-storyboard-stage`, `use-storyboard-playback`, `roving-focus`, `droplet-icon`, `hydration-popover`, `hydration-reminder-chip`, `super-commit-run-strip`, `ai-commit-ready-cue`, `shortcut-help-dialog`, `commit-exclusions-drawer`, `git-repository-list`, `git-changed-files`, `git-repository-brief`, `option-toggle`, `file-diff-page`, `project-card`, `project-card-meta`, `project-workspace-nav`, `project-icon-settings`, `metadata-editor`, `folder-selector`, `git-repo-list`, `batch-create-results`, `lucide-icon-picker-dialog`, `repository-detail-zone`, `repository-more-disclosure`, `failed-projects-notice`, `super-commit-row-cue`, `demo-tour-list`).

Optional peers: `vaul` for `drawer`; `morphicons` for `morph-icon`, `accordion`, `collapsible-chevron`, `hero-kit-bay`, `toaster`, `send-steer-button`, `side-dock`, `creation-more-options` and the Markdown views with a copy button (`markdown/markdown`, `conversation/conversation-markdown`, `conversation/thinking-block`); `sonner` for `toaster`; `@base-ui/react` for `combobox`; `framer-motion` for `rolling-number`, `count-up`, `section-nav`, `tab-panel-fixed`, `running-border-highlight`, `header-saga-status`, `saga-worker-group-card`, `loop-group-card`, `session-list-item`, `droplet-icon`, `hydration-reminder-chip` and `repository-status-zone`; `react-hook-form` for `form`; `input-otp` for `input-otp`; `react-resizable-panels` for `resizable`; `driver.js` for `demo-tour`; `react-diff-view` and `refractor` (3.x) for `conversation/file-diff-view`. `layout-switcher` and `commit-exclusions-drawer` also need `vaul`.

`source.css` also brings in `view-standby.css`, `toast.css` and `press-bloom.css`. The click bloom starts once `installButtonPressBloom()` from `button-press-bloom` is called; it covers every `button` and `role="button"`, raw ones included. `Toaster` takes `theme` and `position` (sonner's six anchors plus `center-left` and `center-right`); raise `--toast-clear-bottom` in `:root` to clear a fixed bar.

Vitest keeps dependencies external, so `vi.mock('morphicons/react')` needs `server.deps.inline: ['@hagicode/ui']`.

## Command palette

`CommandPalette` draws the dialog, search field and grouped list; the app decides what is in it. `palette/filter`
turns entries, groups and a query into the list (`filterPaletteEntries`), `palette/match` scores a label,
`palette/recent` remembers choices in local storage under a key the app names, and `palette/sources` lets a feature
add its own group while it is mounted (`usePaletteSource`). Shortcut hints are `ShortcutKeys`.

## Instruments

`ProgressRing`, `Meter` / `SegmentedMeter` and `StatReadout` / `NotchGauge` each need their stylesheet once:
`progress-ring.css`, `meter.css` and `stat-readout.css`. `StatReadout` takes its tone from `--stat-tone` on an ancestor.

`ProgressRing` is decorative on its own. Pass `label` to make it a focusable `progressbar` named by that text, and
`tooltip` to show it on hover and focus.

## Header actions, row marks and hooks

`HeaderActionButton` and `HeaderActionGroupDivider` take their colours from the app's `--header-action-*` tokens;
`header-action-button.css` gives defaults at zero specificity to an app that has none. `actionId` lands in
`data-header-action`, and other attributes (`data-tour`) pass through.

`ScheduledMessageMarker` shows a session's waiting messages; `buildScheduledMarkerText` gives the same phrases to an
entry's accessible name. Both take `labels` (English by default). `RunningBorderHighlight` needs
`running-border-highlight.css` once and reads `--theme-running-color`.

`timestamp` formats times in a locale the app names: `formatRelativeTime` (with `precision: 'minute'` for "now" under a
minute and weeks), `formatCompactRecency`, `formatDateTimeLocalized`, `formatFullDate` and `formatSmartTimestamp`.
`trigger-hue` hashes an id to one of ten colour slots; the app defines `--trigger-hue-0` to `--trigger-hue-9`.
`useRoomyDensity` is true from `128rem`, the query of the app's `3xl:` breakpoint, and `useDocumentVisibility` is false
while the page is hidden.

## Versions, releases and header parts

`PlainVersionDisplay` and `GamifiedVersionDisplay` (`version-display`, with `version-display.css`) are status bar
chips; their surface is the app's `statusbar-chip` class. When an update is worth showing, how urgent it is and what a
press opens stay in the app, which passes `intensity` and `urgencyMessage`. `ReleaseNotesList` draws release notes by
repository. `ProfileAvatarSettings` keeps the unsaved draft of a picture; the app validates (`validateFile`), uploads
and stores it (`onSave`). `AgentTypeFilterBar` is a row of filter pills that wraps evenly. `HeaderMobileQrCode` takes
the app's QR component through `renderQrCode`. `RotatingMark` and `useRotatingKey` (`rotating-mark.css`) crossfade a
logo slot; the app draws each mark. `Firework` (`firework.css`) is a decorative sparkle. All texts come through
`labels` or `label` props, English by default.

## View switcher

`LayoutSwitcher` (`layout-switcher.css`) is a button that opens a drawer of views. The app passes the groups and, per
view, its wording, icon, `accent`, the miniature it draws (`preview`) and the storyboard's `steps`
(`LAYOUT_STORYBOARD` holds the English), and does the switching in `onSelect`. `attributes` and `triggerProps` carry
guided-tour anchors.

## Roving focus and break reminder

`roving-focus` gives a toolbar or list one Tab stop: `useRovingFocus` for a container that keeps it,
`moveFocusWithin` for one that only moves focus, and `nextRovingIndex` for the key rule. `DropletIcon`,
`HydrationPopover` and `HydrationReminderChip` draw a break reminder; the schedule, the themes and the wording stay in
the app.

## Git panels

`GitRepositoryList` (with `super-commit-run.css` for the landing ring) and `GitChangedFiles` draw what the app read;
searching, selecting, refreshing and reading files stay in the app. `SuperCommitRunStrip` follows a commit run by the
`stage` the app reports. `useAiCommitReadyCueKey` with `ai-commit-ready-cue.css` sweeps a button once when it gains
something to commit. `CommitExclusionsDrawer` and `ShortcutHelpDialog` take their rows and groups from the app.

`GitRepositoryBriefPanel` (`ai-commit-ready-cue.css` with the commit action) is one repository's summary and actions;
the app runs them and draws the changed files as its child. `FileDiffHeader` (`file-diff-page.css`),
`FileDiffStateMessage` and `OptionToggle` frame a one-file diff page.

## Proposal name and remote input

`ProposalNameSection` and `CorrectionButton` need `proposal.css` once. The app maps its own statuses to the section's
`mode` and passes the folder path and its texts (`labels`). The colour tokens have defaults that an app's `:root`,
`.dark` or theme rules override.

`MentionTextarea` is a composer textarea: an `@` mention deletes as a whole (`mention-tokens`), nothing triggers while
an input method composes, and text from elsewhere goes in at the caret through the element's `insertTextAtCursor`.
The app draws the picker in `renderPicker` and hands back a token: an `id`, a `displayValue` and any fields of its own.

`RemoteInputField` wraps a field that another device can send text to. It draws the floating toggle and open-page link,
places them (`remote-controls-placement`), shows the link's hover preview and plays the arrival marks
(`remote-input-arrival`, which needs `remote-input-arrival.css` once) each time `arrival` goes up. The connection, its
state and every text stay in the app. `qrCode` takes the app's QR component, so the package needs no QR dependency.

```tsx
<RemoteInputField value={value} state={state} onToggle={toggle} openPageHref="/remote" arrival={arrival}>
  {(field) => <MentionTextarea {...field} value={value} onChange={setValue} />}
</RemoteInputField>
```

## Avatars

The avatar components draw what they are given; which picture an id means stays in the app.

```tsx
import { HeroAvatar } from '@hagicode/ui/hero-avatar'

<HeroAvatar art={{ alt, seriesName, sprite }} previewSrc={customUrl} legacyIcon={id} fallback={<AgentAvatar name="Codex" />} />
```

`ViewportLazyHeroAvatar` and `HeroAvatarThumbnailTile` take a render function, so the app draws its own avatar in the
frame they hold.

Cat heads and other icon sheets go through `SpriteIcon` (`sprite-icon`): the app passes the sheet's address and
geometry and the cell index, and keeps the mapping from a project or session to a cell. `IconGroupBrowser` and
`IconPickerDialog` browse such a library. `ProjectAvatar` takes the project's colour and initials, and
`RepositoryIcon` takes the text, image address or Lucide component the app resolved.

## Repositories and the project list

`repository-status` turns a repository's state into symbols, words and colour classes (`getRepositoryDirtySummary`,
`getRepositorySyncSummary`, `getRepositoryStatusAriaLabel`, `getRepositoryChangeMarker`). It reads `syncState` as
given and derives nothing: the app normalizes the state and reads the scan result. `RepositoryStatusIndicator`,
`RepositoryStatusUnavailable`, `RepositoryChangeMarker` and `RepositorySyncLane` draw them; texts come through
`labels`, English by default. The lane needs `repository-sync-lane.css` once.

`ProjectListHeader`, `ProjectRunningIndicator` and `GlobalViewCard` are the small parts of a project list.

## Kanban board

`Swimlane` (`swimlane.css`) is one lane: a title, a count that ticks when it changes, the cards with their entry motion
and a footer slot. It reads the `@container/kanban` of the board around it, and an app that sizes the footer passes
`scrollRef`, `contentRef` and `footerRef`. `RepositoryStatusZone` (`repository-status-zone.css`) lists a project's
repositories or several projects' as one list; the app sorts them, says which stay visible and draws each status mark
and icon. A row with `onDoubleClick` answers with the Super Commit cue (`useSuperCommitRowCue`) and shows the check only
for the outcome `submitted`. `RepositoryDetailZone` shows one repository with the app's actions, `RepositoryMoreDisclosure`
is the More button on its own, and `FailedProjectsNotice` names what did not load.

`ProjectCard` is one project of a list, as a card (with `ProjectCardMeta` as its second line) or as the round button of
a collapsed rail; the app passes its colour, initials or head, image and running indicator, and its `id`, `data-tour`
and test ids go to the button. `ProjectWorkspaceNav` draws direct entries into the selected project's sections.

The project page is built from `ProjectDetailLayout`, `ProjectDetailHeader`, `ProjectDetailSection`,
`ProjectDetailDescription`, `ProjectDetailFacts` and `ProjectDetailFlag` (all in `project-detail-layout`);
`ProjectIconSettings` chooses how the icon is drawn, and `MetadataEditor` edits key and value pairs. Adding projects in
a batch uses `FolderSelector`, `GitRepoList` and `BatchCreateResults`. `LucideIconPickerDialog` picks from the
repository icon catalog in `lucide-repository-icons`; the app passes `colorFor` to colour the icons. Saving, uploading,
scanning and the data types stay in the app.

## Themes

`ThemeIcon` draws a theme's glyph from its `token`; with none it draws the `glyph` the app passes, in `tint`.
`ThemeSwatchPreview` draws a miniature from four colours and is used by `ThemeSummaryStrip` and `ThemeFamilyCard`.
`ThemePreviewCard` paints its miniature through `data-theme-preview`, so the app's own theme rules colour it. Which
theme an id means, its names and pictures, favorites and what a choice applies stay in the app.

## Sagas and group cards

`SagaProgressMeter`, `SagaStateChip`, `SagaStatusRow` and `HeaderSagaStatus` draw what the app read; which Saga is
unfinished, stale or unreadable, and how rows are ordered, is the app's rule. `saga-progress.css` styles the meter,
`header-saga-status.css` the badge's arrival, and a row also needs `progress-ring.css`. `HeaderSagaStatus` asks for each
row through `renderEntry` and hands it `close`.

`SagaWorkerGroupCard` and `LoopGroupCard` are the rows a group of sessions takes in a list. The app does the grouping and
passes avatars as nodes or through `renderAvatar`. Both need `running-border-highlight.css`. `session-bucket` holds the
status buckets and their tones; the app defines `--theme-running-color` and may animate `command-running-dot`.

## States, fallbacks and confirmations

`status-notice` holds the loading line, the toned notices, a failed read with its retry and a titled empty list.
`error-fallback` draws what an error boundary shows (`ErrorFallback`, `PartitionErrorFallback`,
`StatusBarErrorFallback`) and `TabErrorFallback` the card of a settings tab. The boundary, error reporting and the
clipboard stay in the app, which also decides whether to show the stack. `StartupWaiting` and `StartupFailure` fill the
screen while a service starts.

`DiscardChangesDialog`, `TypeToConfirmDialog`, `BlockedActionDialog` and `RebaseDialog` are each one kind of question,
built on `alert-dialog` or `dialog`. `ConfirmDialog` stays the plain two-button one.

## Composer and side dock

`ConversationModeSwitch`, `ConversationSendSteerButton` and `QuickSendSteerButtons` sit under a composer. The app says
what can be sent or steered and why not; `data-tour` lands on the Send part of the merged button. Test ids have
neutral defaults; an app that needs its own passes `testIds` (both buttons), `testId` (`SessionSideDock`,
`ProposalNameInfo`), `summaryTestId` (`SessionListHeader`) or `testIds` (`StartupFailure`).

`SessionSideDock` fuses a few lists above a composer into a banner that opens into tabs, and needs `side-dock.css`.
The app builds the tabs, keeps their state with `useSideDockState` and puts its own attributes (such as a guided-tour
anchor) on each through `tabAttributes`. `useDisclosurePresence` holds a closing body until its transition has played.
`conversation/process-tree-glance` draws the Processes tab's figures and state line; its orphan badge also needs
`process-tree.css`.

## Session lists

`SessionListItem` is one row or card: the app passes its accessible name, the code badge, marks, avatar, icon, time,
status and footer, and says whether it is selected, running, just finished or archived. It handles Enter, Space and the
Context Menu key, moves the status into the head row below 17rem, and needs `running-border-highlight.css`.
`StatusPill` is the status badge for it; both rely on the `@container/session-card` name the row sets.

`SessionListHeader` (`session-list-header.css`) and `SessionListCollapsed` frame the list; the collapsed rail scrolls
with the app's `scrollbar-hide` class where it has one. The header draws the buttons under a
`data-header-button-group` element at its compact size. `SessionListEmptyState`, `SessionListErrorState` and
`ProposalNameInfo` are the smaller parts.

## Hero picking

`HeroSelectionCard` is the card a hero is picked with. The app draws the avatar through `renderAvatar` (and the agent's
mark through `renderCornerBadge`, with `AgentAvatarCornerBadge` from `agent-avatar`), says which card is `committed`,
and passes `data-tour`. It needs `hero-spotlight.css`, which also styles `HeroStatusMarkers` and the app's own quick
chips (`data-hero-chip`, `data-hero-quick-more`, `data-committing`). `hero-selection-card-utils` and
`hero-selection-card-layout` hold the summary helpers and the compact width.

`hero-commit-motion` flies the chosen avatar into the new session's card: call `captureHeroCommit` where the choice is
made and `flyHeroToNewSessionCard` before the drawer closes. It finds the hero cards by `data-hero-id` and
`data-hero-commit-avatar`; the app passes a `HeroFlightTarget` that finds the session's card (`findCards`) and the
avatar slot in it (`findAvatarSlot`). `SessionListItem` marks them `data-session-card-id` and
`data-session-hero-avatar`. `hero-roster-motion` moves a card
between two lists (`data-roster-card`, `data-roster-zone`); the app styles `.hero-roster-ghost` and the landing.

`HeroSplitButton`, `AgentCliFeatureIndicators`, `ModelCapabilitySummary` and `ModelCatalogStatus` take what to show
already worded.

## Loadout

The pieces of an equipment loadout need `hero-loadout.css`. The app lays them out, inside a `hero-loadout` size
container, and gives the slot rail `--rail-pad`. `HeroLoadoutSlot` is a Radix `Tabs.Trigger`, so it goes in a `Tabs`
list with the `hero-equipment-rail` class; the app passes `data-tour` and `data-testid`. `LoadoutSectionContext` hands
a panel's `LoadoutPanelHeader` its state pip. `HeroPortraitStatus` sits on a round, `position: relative` frame and is
told whether the save `failed` or is `busy`. `HeroEquipmentOption` takes the item's `icon` and `badge`. `kit-parts` draws
a skill kit: the app says which skills are on.

`HeroKitBay` is the equipment screen of skill kits and opens `HeroKitLibrary`. Both take the `HeroSkillKitModel` and the
`entries` the app derives from it: each kit with its slot and its skills, each skill already marked `active`. The
`hero-station`, `hero-inventory-split` and `hero-kit-split` classes are layout hooks the deck styles; `listProps` and
`shelfProps` carry tour hooks. `HeroBuiltInSkillsGroup` switches each skill on, off or back to the global setting.
`SkillKitTagFilter` filters by tag (`formatTag` words a tag), `SkillCard` is one card of a skill gallery
(`SKILL_GALLERY_GRID_CLASS`), and `HagiWorkspacePanel` (`hagi-panel`) is a panel with a header, a toolbar row and its
own scrolling body.

## Setup wizard and languages

The parts of a step-by-step setup: `WizardTabList` (inside a `Tabs` root, with `wizard-motion.css` for the completion
stamp), `WizardStepShell` around each step (it uses `view-standby.css` while loading) and `WizardChoiceCard` inside a
`radiogroup`. The app decides the steps, their state and which one was just completed, and passes `data-tour` per tab.
`ConnectionTestPanel`, `ModelPicker` and `NoCliFallback` are the panels of a CLI and model step; the app runs the probe,
filters the models and, with `onGuideClick`, opens the install guides itself. `LanguageList` is the language list of
both a setup step (`variant="listbox"`) and a dialog that confirms afterwards (`variant="buttons"`), with
`LanguageLoadFailure` for a language that did not load; the app supplies the languages.

## Markdown and agent views

| Module | What it gives |
| --- | --- |
| `markdown/markdown` | `Markdown`: GFM, CJK emphasis, alerts, highlighted code |
| `markdown/markdown-components` | `createMarkdownComponents` for an app that drives `react-markdown` itself |
| `markdown/code-block`, `markdown/syntax-highlighter`, `markdown/copy-button` | the parts of a fenced block |
| `markdown/mermaid-diagram` | a themed Mermaid diagram, never wider than it was drawn |
| `markdown/list-class`, `markdown/remark-semantic-emphasis`, `markdown/semantic-mark` | list markers and semantic marks |
| `agent-avatar` | `AgentAvatar` and its queued or completed `AgentAvatarBadge` |
| `conversation/conversation-markdown` | `ConversationMarkdown`: a transcript message with structured response, stage result and prompt sections, local paths and image footnotes |
| `markdown/document-markdown` | `DocumentMarkdown`: a document view with OpenSpec structure and a `wrapBlock` hook for line annotation |
| `markdown/description-markdown`, `markdown/image-link` | compact description text and `hagiimag://` images |
| `conversation/final-response-section`, `conversation/next-step-item`, `conversation/next-step-selection`, `conversation/session-continuation` | the final response parts and the Next Step selection |
| `conversation/stage-result-card`, `conversation/prompt-section` | stage result cards and expanded prompt sections |
| `conversation/local-path-link`, `conversation/path-open-mode-menu`, `conversation/message-image-thumbnails` | local path links and message images |
| `conversation/visualizer-widget` | a `visualizer` fence in a sandboxed frame |
| `openspec/*` | OpenSpec document structure, artifact list and change metadata |
| `conversation/thinking-block` | an agent's reasoning, collapsed to one line |
| `conversation/tool-ledger-row`, `conversation/tool-detail-dialog`, `conversation/tool-result/tool-result-router` | a tool call as a row, its detail dialog and result views |
| `conversation/agent-work-list` | the subagents and monitors a run waits on |
| `conversation/todo-list` | an agent's task list with its progress (`todo-list.css`) |
| `conversation/tool-tally` | folded tool calls as one count with ticks |
| `conversation/tool-summary-card` | one tool call as a clickable card; the app passes the finished texts and classes |
| `conversation/process-tree-row`, `conversation/process-tree-model` | a session's processes as rows, inside a `ptree` container (`process-tree.css`) |
| `conversation/process-tree-glance` | the same processes as a side dock's figures and state line (`side-dock.css`) |
| `conversation/file-diff-view` | one file's unified or split diff (`file-diff-view.css`) |

Stylesheets are imported by the app, once, next to the module that needs them: `markdown.css` (Markdown),
`mermaid.css` (diagrams) and `agent-work.css` (agent work).
The structured sections of `ConversationMarkdown` also need `final-response.css` and `stage-result.css`, and the
OpenSpec views need `openspec.css`. Some of their colours are tokens the app defines (`--game-success`,
`--game-warning`, `--monospecs-primary`).

The app supplies what these views cannot know: `LocalPathProvider` (open mode, opening on the host, fetching an
image), `ImageLinkProvider` (`hagiimag://` URLs), `SessionContinuationContext` with
`ContinuationDestinationDialogContext`, and the `renderMermaid`, `renderVisualizer`, `renderChart` and `wrapBlock` props. Without
them the views show plain content.

A tool call is a `ToolCall` (`conversation/tool-types`): set `kind` to pick its presentation, and `fields` and
`output` for what the views read. The app normalizes its provider's records into that shape.

To draw a diagram inside Markdown:

```tsx
<Markdown content={source} renderCodeBlock={({ language, code }) => (language === 'mermaid' ? <MermaidDiagram chart={code} /> : undefined)} />
```

The Markdown and agent peers are optional: install `react-markdown`, `remark-gfm`, `remark-cjk-friendly`,
`remark-github-blockquote-alert`, `react-syntax-highlighter`, `unist-util-visit`, `unified` and `remark-parse` for Markdown (tool results and the
thinking block use them too), and `@hagicode/hagilight-mermaid` for diagrams.

## Use (React + Tailwind v4)

```css
@import 'tailwindcss';
@import 'tw-animate-css';               /* open / close animations (`animate-in`, `animate-out`) */
@import 'shadcn/tailwind.css';          /* provides the data-open / data-closed variants */
@import '@hagicode/ui/theme.css';       /* token values */
@import '@hagicode/ui/tailwind.css';    /* token mapping, dark variant, class scanning */
```

```tsx
import { Button } from '@hagicode/ui/button'
```

Two things the package leaves to the app:

```css
@theme {
  --breakpoint-3xl: 128rem;             /* the roomier `3xl:` spacing of some components */
}

:root {
  --app-font-mono: var(--font-mono);    /* the monospace stack of the view stylesheets */
}
```

Without the breakpoint, `ConfirmDialog`, `SettingsCard`, the final response sections and the search tool results keep
their smaller size at every width. Without `--app-font-mono`, `agent-work.css`, `mermaid.css`, `openspec.css` and
`stage-result.css` draw their monospace text in the inherited font.

An app with its own Tailwind mapping imports `@hagicode/ui/source.css` instead of `tailwind.css`.
Both bring in `shell.css`, the surface styles of dialogs, sheets, drawers, popovers and tooltips.
An app without Tailwind (Astro, Docusaurus) can use `theme.css` alone.

## Demo

Live examples: <https://ui.hagicode.com>, a gallery of the 258 examples in eight categories, searchable in Chinese and English. Each one lives in `demo/examples/`, and its page shows that file as its code.

```bash
pnpm run demo          # local dev server
pnpm run demo:build    # type check and build into demo/dist
pnpm run demo:deploy   # build and deploy to Cloudflare by hand (needs `wrangler login`)
```

Pushing `main` deploys the site: `.github/workflows/demo-deploy-gh-pages.yml` publishes the build to `gh-pages`, and Cloudflare Workers Builds deploys that branch.

## Brand colors

Override the tokens after the imports, in **both** `:root` and `.dark`. Changing the accent means setting `--primary`, `--primary-foreground`, `--primary-text` and `--ring`.

## Demo tours

`@hagicode/ui/demo-tour` runs named, guided tours of a web demo: it highlights one element after another, explains it,
and clicks or types for the visitor on Next. A tour starts from `?tour=<id>` (or the list `open()` shows, which links
there), so every run begins from a fresh load: the list keeps its links from the app's own link handlers. The demo
owns the tours and every text.

```ts
import '@hagicode/ui/demo-tour.css'
import { createDemoTours } from '@hagicode/ui/demo-tour'

// Before the app is imported: reads `?tour=` and runs that tour's `prepare`.
const tours = createDemoTours({
  tours: () => [
    {
      id: 'send-message',
      title: 'Send a message',
      summary: 'Watch the reply arrive',
      steps: [
        { target: 'composer-input', title: 'Write', body: 'Say what you want.', act: { type: 'fill', value: 'Hello' } },
        { target: 'composer-send', title: 'Send', body: 'The agent gets it.', act: { type: 'press' } },
        { target: 'conversation-history', title: 'Reply', body: 'It streams in.' },
      ],
    },
  ],
  labels: () => ({ heading: 'Guided tours', next: 'Next', done: 'Done', close: 'Close', stepCount: '{{total}} steps' }),
})
// A demo bar item: { label: 'Guided tours', onClick: tours.open }
void import('../main').then(tours.start)
```

A demo with many tours files them in catalogs and gives each what helps to find it. All of it is optional:

```ts
import { MessageSquare } from 'lucide-react'

createDemoTours({
  catalogs: () => [{ id: 'sessions', title: 'Sessions', icon: MessageSquare }],
  tours: () => [
    {
      id: 'send-message',
      title: 'Send a message',
      summary: 'Watch the reply arrive',
      icon: MessageSquare, // else the catalog's
      catalog: 'sessions',
      level: 'beginner', // or 'basic', 'advanced'
      tags: ['chat'],
      keywords: 'prompt ask', // searched, never shown
      steps: [],
    },
  ],
  labels: () => ({ heading: 'Guided tours', next: 'Next', done: 'Done', close: 'Close', stepCount: '{{total}} steps' }),
})
```

- The list opens as a large dialog with a search field once there are more than six tours, or any has a catalog, a level
  or tags; a shorter plain list stays small. Only the filters the tours carry are shown. The demo bar is hidden while
  the large dialog is open.
- The search needs every word to appear in the title, summary, tags, catalog title or `keywords`. Enter starts the first
  match. Catalog, level and tags narrow each other; any one of the chosen tags is enough.
- `title`, `summary`, `tags` and catalog titles are in the app's language. The texts of search and filters default to
  English: pass `search`, `clearSearch`, `all`, `beginner`, `basic`, `advanced`, `catalogs`, `level`, `tags`, `empty`,
  `clear` and `tourCount` in `labels` to translate them.
- `DemoTourBrowser` and `filterDemoTours` are exported for a demo that places the list itself.

- `target` is the `data-tour` value of an element in the app. The first visible one is taken, and the tour waits for it.
  For `press` it goes on the control itself: the press is not passed down to a button inside.
- `act` is `press`, `fill` (an `input` or `textarea`) or `shortcut` (`{ type: 'shortcut', code: 'KeyK' }`, which sends the primary chord, Ctrl or ⌘, with that key code to the page). It runs when the visitor moves on from the step, so a shortcut that opens a panel is set on the step before the panel's own step. There is no way back a step, since what was done stays done.
- A demo with a boot screen passes `readySelector`, such as `'.app[data-booted]'`: the tour begins once it matches.
- An element wider than the box that scrolls it is shown from its start, not from its middle.
- A tour that cannot find or work its element ends and calls `onFail`.
- Needs `driver.js` 1.14 or newer, and Tailwind as for the other components.

## Demo bar

The web demos share `@hagicode/ui/demo-bar`. A demo's entry calls `mountDemoBar` with its own notice, links and actions;
the bar lives in a React root of its own, so the app under demonstration stays unmodified:

```ts
import { mountDemoBar } from '@hagicode/ui/demo-bar'

const bar = mountDemoBar({
  title: 'Online demo',
  notice: 'All data here is made up.',
  collapseLabel: 'Collapse',
  expandLabel: 'Expand',
  items: [{ label: 'Download', href: 'https://hagicode.com', primary: true }],
})
bar.flash('The demo does not do this.')
```

The visitor can collapse the bar to one button that shows `title`; the choice lasts as long as the tab, and
`onCollapsedChange` reports it. `update` changes the texts, for example after a language change. `placement: 'top'` gives a full-width row above the
app instead of the floating bar. The bar takes its colours from the app's theme tokens, so the app's stylesheet has to
be on the page. While a Hagilight consent popup is open, a floating bar stays at the bottom and centres in the room left of the popup
in a window 75rem or wider; in a narrower one it moves above the popup (`--hagilight-consent-clearance`). A `className`
that sets the bar's `bottom` or `left` has to repeat the `min-[75rem]:in-[[data-hagilight-consent-open]]:` variants to
hold on wide windows.

## Text

Components ship no i18n and default to English. The Markdown and agent views take an app's translator through
`UiTextProvider` (`ui-text`; the keys are listed in `ui-text-en`), and read light or dark from the `.dark` class or
`ColorModeProvider` (`color-mode`). For the base components, pass `closeLabel` to `DialogContent`, `DialogFooter` and `SheetContent`; `fallbackTitle` and `fallbackDescription` to `DrawerContent`; `label` to `Spinner` and `BackToTopButton`; `cancelText`, `confirmText`, `closeLabel` and `skipLabel` to `ConfirmDialog`; `label` to `SidebarTrigger`, `BreadcrumbEllipsis` and `PaginationEllipsis`; `text` to `PaginationPrevious` and `PaginationNext`; `title`, `notice`, `collapseLabel`, `expandLabel` and the `items` labels to `DemoBar`; `labels` and `locale` to `ImageLightbox`; `label` and `tooltip` to `CorrectionButton`; `labels` and `locale` to `ScheduledMessageMarker`; `label` and `tooltip` to `ProgressRing`; `labels` to `ProposalNameSection`; `customLabel` and `legacyIconLabels` to `HeroAvatar`; `title` and `preview` to `HeroAvatarThumbnailTile`; `label`, `items` and `unavailableReason` to `AvatarSeriesCard`; `previousLabel`, `nextLabel`, `groupSelectLabel`, `groupLabel`, `items` and `summary` to `IconGroupBrowser`; `title`, `randomLabel`, `cancelLabel`, `confirmLabel` and `closeLabel` to `IconPickerDialog`; `label` to `ProjectAvatar` and `SpriteIcon`; `label` and `formatLabel` to `RepositoryIcon`; `buttonLabel`, `statusLabel`, `openPageLabel` and `receivedMessage` to `RemoteInputField`. The moved presentational components have no text of their own either: `ActionEmptyState` takes `title`, `description`, `actionLabel` and `secondaryActionLabel`; `FieldRow`, `TextField` and `SelectField` take `label`, `hint` and `error`; `FieldsetCard` takes `title`; `SkillIcon` takes `name` (its initials are derived from it); `SettingsPageHeader` takes `description` and `actions`; `loadingLabel` to `HeroSelectionCard`; `markers` (each with its `label`) to `HeroStatusMarkers`; `primaryAriaLabel` and `triggerAriaLabel` to `HeroSplitButton`; `slots` to `AgentCliFeatureIndicators`; `projectColumnLabel`, `openSettingsLabel` and `highlightColumnLabel` to `MatrixHeader`; `unnamedLabel` and `attentionLabel` to `MatrixRow`; `ariaLabel`, `emptyLabel`, `scheduledLabel` and `moreLabel` to `MatrixCell`; `patienceMessages` to `SubmitDispatchStage`; `label` to `CreationMoreOptions`; `title`, `progressLabel`, `allCompleteLabel`, `doneLabel` and `notDoneLabel` to `CreationChecklistPanel`; `uploadLabel` and `uploadingLabel` to `ImageUploadButton`; `removeLabel` to `ImagePreviewList`; the trigger, title, empty, loading, load and delete labels to `FavoritesListPopover`; `title` and `modifierLabels` to `RecentSetupsStrip`; `labels` to `RepositoryCard` and `RepositoryRow`; `label` to `RepositoryCardSkeleton`; `message` to `RepositoryCardErrorBoundary`; the title, description, hint, group, access, coverage, pause and play labels to `AllScopeOption`; `labels` and `emptyMessage` to `RepositorySelectionPanel`; `labels` to `OtherProjectsSelector`, `OtherProjectRow` and `OtherProjectCard`; `editBadge` and `referenceBadge` to `OtherProjectRepository`; `title` and `clearLabel` to `ScopeSummaryLine`; `requiredLabel` to `LoadoutPanelHeader`; `label` to `KitGlobalMarker`, `KitSlotMeter` and `KitPowerBar`; `totalLabel` to `KitEffects`; `labels` to `HeroKitBay`, `HeroKitLibrary`, `HeroBuiltInSkillsGroup`, `SkillKitTagFilter` and `SkillCard`; `labels` to `WizardStepShell`, `WizardTabList`, `ConnectionTestPanel`, `ModelPicker` and `NoCliFallback`; `aria-label` to `LanguageList`; the message is the children of `LanguageLoadFailure`.

## Class hooks

`DialogContent` and `SheetContent` take `overlayClassName` for the overlay behind them; `ScrollArea` takes `viewportClassName` and `scrollBarClassName`. Each value is merged after the component's own classes. The overlay's background comes from the unlayered `.shell-drawer-overlay` rule in `shell.css`, which beats utility classes, so a background set through `overlayClassName` needs `!` or an inline style; blur, z-index and the like apply as usual.

## Sources of truth

- Components: `alert`, `alert-dialog`, `back-to-top-button`, `badge`, `button`, `card`, `checkbox`, `collapsible`, `dialog`, `drawer`, `dropdown-menu`, `empty`, `image-lightbox`, `inline-help-tooltip`, `input`, `kbd`, `label`, `letter-avatar`, `native-select`, `popover`, `progress`, `radio-group`, `scroll-area`, `search-input`, `select`, `separator`, `sheet`, `shortcut-keys`, `skeleton`, `spinner`, `standard-action-button`, `switch`, `tabs`, `textarea`, `tooltip` (plus `utils` and `floating-layer`).

`drawer` needs the optional peer `vaul`.
- `action-emphasis`, `action-empty-state`, `avatar`, `breadcrumb`, `button-group`, `choice-rail`, `combobox`, `command-palette`, `confirm-dialog`, `count-up`, `flip-list`, `meter`, `progress-ring`, `section-nav`, `stat-readout`, `use-composed-input`, `context-menu`, `disabled-tooltip-wrapper`, `field-row`, `fieldset-card`, `correction-button`, `mention-textarea`, `mention-tokens`, `proposal-name-section`, `remote-controls-placement`, `remote-input-arrival`, `remote-input-field`, `header-action-button`, `running-border-highlight`, `scheduled-message-marker`, `hero-avatar`, `hero-avatar-sprite-image`, `viewport-lazy-hero-avatar`, `hero-avatar-thumbnail-tile`, `avatar-series-card`, `sprite-icon`, `icon-group-browser`, `icon-picker-dialog`, `project-avatar`, `repository-icon`, `timestamp`, `trigger-hue`, `use-roomy-density`, `use-document-visibility`, `hagi-panel`, `hover-card`, `input-group`, `input-otp`, `item`, `menubar`, `navigation-menu`, `pagination`, `resizable`, `responsive-overflow-actions`, `rolling-number`, `select-field`, `settings-card`, `settings-page-header`, `settings-row`, `sidebar`, `skill-icon`, `slider`, `tab-panel-fixed`, `table`, `text-field`, `text-switch`, `toggle`, `toggle-group`, `trace`, `truncated-tab-label`, `hero-selection-card`, `hero-selection-card-content`, `hero-selection-card-utils`, `hero-selection-card-layout`, `hero-status-markers`, `hero-commit-motion`, `hero-roster-motion`, `hero-split-button`, `agent-cli-feature-indicators`, `model-capability-summary`, `model-catalog-status`, `status-tone`, `use-matrix-cue`, `matrix-header`, `matrix-row`, `matrix-cell`, `matrix-session-line`, `matrix-group-line`, `submit-dispatch-stage`, `dispatch-stage-model`, `creation-drawer-badge`, `creation-more-options`, `creation-checklist-panel`, `image-upload-button`, `image-preview-item`, `image-preview-list`, `favorites-list-popover`, `favorite-load-confirm-dialog`, `save-favorite-prompt`, `recent-setups-strip`, `repository-card`, `repository-row`, `repository-card-error-boundary`, `repository-scope`, `access-zones`, `all-scope-option`, `scope-galaxy`, `scope-galaxy-orbits`, `scope-flight`, `repository-selection-panel`, `other-projects-selector`, `other-project-row`, `scope-summary-line`, `loadout-status`, `loadout-panel-parts`, `hero-loadout-slot`, `hero-portrait-status`, `hero-equipment-option`, `kit-parts`, `hero-built-in-skills-group`, `hero-kit-bay`, `hero-kit-library`, `hero-kit-model`, `skill-kit-tag-filter`, `skill-card`, `connection-test-panel`, `language-list`, `model-picker`, `no-cli-fallback`, `wizard-choice-card`, `wizard-step-shell`, `wizard-tab-list` and the views below: moved from the HagiCode web app; this package is their source.
- Markdown and agent views: moved from the HagiCode web app, which now wraps them; this package is their source.
- Token values: `themes/light.css`, `themes/dark.css` and `styles/effect-tokens.css` of the HagiCode web app. Run `pnpm run sync:theme` after they change; `pnpm run check:theme` fails on drift.

## Release

Raise `version` in `package.json` and push `main`. GitHub Actions (`.github/workflows/npm-publish.yml`) tests, builds and publishes it to npm with trusted publishing. A version that npm already has is not published again.

## License

Apache-2.0. See `LICENSE` and `NOTICE`.

## Matrix

`MatrixHeader`, `MatrixRow`, `MatrixCell`, `MatrixSessionLine`, `MatrixGroupLine` and `MatrixLineBar` draw a group × status
board and need `matrix.css`, inside a `.matrix-grid` element (`data-density` and `--matrix-row-height` on it size the detail
rows). The app decides the rows, what is urgent, how many lines fit and every text; `status-tone` holds the hues, and the
app maps its statuses to them. `use-matrix-cue` gives the one-shot cue for a count that changes.

## Scope selection

`RepositoryCard` (`repository-card.css`) and `RepositoryRow` (`repository-access.css`, which the card's sheet brings in)
pick a repository for reading or editing: `access` is `'read'`, `'write'` or null, and `onAccessChange` gets the next one.
The app passes the icon, the avatar, the link and the context menu items. `AllScopeOption` (`all-scope.css`) selects
everything at once; while it is active its items turn as `ScopeGalaxy`, and `scope-flight` moves icons that share a
`data-flight-key` between the list and the galaxy. Keep the option and its list under one parent.

`RepositorySelectionPanel` puts these together with search, the recent and frequent rows, the More group and a summary of
the selection: the app passes the choices it remembers (`latestPaths`, `frequentPaths`), its search
(`filterRepositories`) and how to draw a repository (`renderRepository`). `OtherProjectsSelector` with `OtherProjectRow`,
`OtherProjectRepository` and `OtherProjectCard` does the same for other projects, with the app's filtering and batch
actions. Both scroll with `repository-list.css`. `ScopeSummaryLine` names what is in scope on one line.

## Creation forms

`SubmitDispatchStage` (`submit-dispatch-stage.css`) covers a form while it is sent; `dispatch-stage-model` builds its steps.
`CreationDrawerBadge`, `CreationMoreOptions` and `CreationChecklistPanel` (`creation-checklist-panel.css`) frame a creation
drawer; the app passes each checklist item its icon. `ImageUploadButton`, `ImagePreviewList` and `ImagePreviewItem` take
the files and show what was attached, from URLs the app resolves. `FavoritesListPopover`, `FavoriteLoadConfirmDialog`,
`SaveFavoritePrompt` and `RecentSetupsStrip` offer saved and recent setups; the app summarises them and applies them.

Besides the theme, these read tokens the app may define: `--creation-badge-border` (the badge; a tint of
`--primary` without it), `--status-success-dark` (the checklist's tick; `--status-success` without it) and
`--repo-access-read` / `--repo-access-write` (the setup counts).

## Send queue

`conversation/queue-trigger`, `conversation/queue-popover`, `conversation/steer-state-badge`, `conversation/queued-empty-state`
(all `queue.css`) and `conversation/mode-badge` show what waits to be sent. The app keeps the queue: it keys the rows with
`buildQueueRowKeys` (`conversation/queue-row-motion`), says what each row shows and cancels or steers it.

## Transcript blocks

`conversation/conversation-skeleton`, `conversation/document-block-renderer`, `conversation/orphan-tool-result-block`,
`conversation/message-debug-metadata-panel`, `conversation/conversation-awaiting-reply` (`awaiting-reply.css`),
`conversation/code-execution-block-renderer` and
`conversation/result-block-renderer`. The app hands them plain data: it decides whether a block is worth drawing, turns a
tool result into text and draws Markdown through `renderCode` / `renderMarkdown`.

## Tool and skill views

`conversation/tool-call-image-thumbnail`, `conversation/tool-call-image-row`, `conversation/tool-call-group-line`,
`conversation/tool-call-list-dialog`, `conversation/skill-load-card` (`skill-load.css` and `dynamic-kit-notice.css`, which
holds its keyframes) and `conversation/dynamic-kit-notice` (`dynamic-kit-notice.css`). The app reads its tool records,
skill catalog and kit metadata and passes what to show.

## OpenSpec and file views

`openspec/openspec-file-viewer`, `openspec/openspec-change-list` and `openspec/openspec-document-pane` draw a proposal's
files and a project's change history; the app loads them and draws the Markdown. Import `openspec-viewer.css` (the reading
profile of `.openspec-document`) and then `openspec.css`. They read the app's `--monospecs-primary`, `--app-font-mono` and
`--text-*` steps. `markdown/source-range-block`, `markdown/rendered-source-lines` and `markdown/quote-selection-action`
let a reader quote lines. `file-content-skeleton`, `message-list-skeleton`, `project-detail-skeleton` and
`repository-card-skeleton` stand in while things load; the last one draws inside the app's `monospecs-repository-card` rules.
