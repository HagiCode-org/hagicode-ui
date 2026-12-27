---
name: HagiCode UI
description: The shared HagiCode component kit, compact, flat and coloured only through theme tokens.
colors:
  evergreen-signal-light: "oklch(0.59 0.2 131.684)"
  evergreen-signal-dark: "oklch(0.648 0.2 131.684)"
  evergreen-text-light: "oklch(0.493 0.2 131.684)"
  evergreen-text-dark: "oklch(0.653 0.2 131.684)"
  evergreen-ink-light: "oklch(0.19 0.018 225)"
  evergreen-ink-dark: "oklch(0.18 0.012 220)"
  command-blue-light: "oklch(0.68 0.16 244)"
  command-blue-dark: "oklch(0.72 0.14 242)"
  signal-gold-light: "oklch(0.78 0.14 78)"
  signal-gold-dark: "oklch(0.82 0.13 82)"
  mist-light: "oklch(0.978 0.007 190)"
  night-deck: "oklch(0.182 0.012 220)"
  surface-light: "oklch(0.986 0.006 190)"
  surface-dark: "oklch(0.238 0.016 225)"
  ink-light: "oklch(0.19 0.018 225)"
  ink-dark: "oklch(0.965 0.01 220)"
  muted-light: "oklch(0.925 0.012 210)"
  muted-dark: "oklch(0.294 0.012 225)"
  quiet-ink-light: "oklch(0.42 0.02 225)"
  quiet-ink-dark: "oklch(0.75 0.02 225)"
  quiet-line-light: "oklch(0.58 0.035 220)"
  quiet-line-dark: "oklch(0.58 0.05 228)"
  destructive-light: "oklch(0.535 0.22 27)"
  destructive-dark: "oklch(0.704 0.191 22.216)"
  status-success: "rgb(34, 197, 94)"
  status-warning-light: "rgb(245, 158, 11)"
  status-warning-dark: "rgb(251, 191, 36)"
  status-error-light: "rgb(239, 68, 68)"
  status-error-dark: "rgb(248, 113, 113)"
  status-info-light: "rgb(59, 130, 246)"
  status-info-dark: "rgb(96, 165, 250)"
typography:
  headline:
    fontSize: "1.5rem"
    fontWeight: 600
  title:
    fontSize: "1.125rem"
    fontWeight: 600
  body:
    fontSize: "1rem"
    fontWeight: 400
  body-compact:
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: "1.25rem"
  label:
    fontSize: "0.875rem"
    fontWeight: 500
  dense:
    fontSize: "0.8125rem"
    fontWeight: 400
  caption:
    fontSize: "0.75rem"
    fontWeight: 500
  micro:
    fontSize: "0.6875rem"
    fontWeight: 500
rounded:
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "14px"
  2xl: "18px"
  3xl: "22px"
  4xl: "26px"
  pill: "999px"
spacing:
  2xs: "4px"
  compact: "6px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.evergreen-signal-light}"
    textColor: "{colors.evergreen-ink-light}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0 10px"
    height: "32px"
  button-outline:
    backgroundColor: "{colors.mist-light}"
    textColor: "{colors.ink-light}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0 10px"
    height: "32px"
  input:
    textColor: "{colors.ink-light}"
    typography: "{typography.body-compact}"
    rounded: "{rounded.lg}"
    padding: "4px 10px"
    height: "32px"
  badge:
    backgroundColor: "{colors.evergreen-signal-light}"
    textColor: "{colors.evergreen-ink-light}"
    typography: "{typography.caption}"
    rounded: "{rounded.4xl}"
    padding: "2px 8px"
    height: "20px"
  card:
    backgroundColor: "{colors.surface-light}"
    textColor: "{colors.ink-light}"
    rounded: "{rounded.xl}"
    padding: "16px"
  dialog:
    backgroundColor: "{colors.surface-light}"
    textColor: "{colors.ink-light}"
    rounded: "{rounded.xl}"
    padding: "16px"
  menu:
    backgroundColor: "{colors.surface-light}"
    textColor: "{colors.ink-light}"
    rounded: "{rounded.lg}"
    padding: "4px"
---

# Design System: HagiCode UI

## Overview

**Creative North Star: "The Compact Progress Deck"**

HagiCode UI shares the design language of the HagiCode web app, where many of its components came from. It serves
people who use these tools all day, so it is compact, tight and quick to scan. Structure comes from borders and tonal
layers, not from lifted cards. Energy shows up in bounded places, such as a press bloom, a toast's lifetime line or
the glow of an emphasised action, and never loosens the layout.

The web app's `DESIGN.md` (`repos/web/web/DESIGN.md`) holds the app's own rules: its theme families, shell layout,
density tiers, transcript typography and motion. They apply to the app, not to this package, unless this file repeats
them. This file covers the components and the demo site.

The demo site is a quiet reference surface. The component on show leads, and the site's chrome stays out of its way.

**Key Characteristics:**

- Compact by default, not sparse by default
- Flat, with shadows kept for floating layers
- Colour only through theme tokens, so an app can re-theme every component
- Light and dark equally credible
- Motion answers an event and then rests

Rejected looks, inherited from the web app: a generic SaaS admin template with interchangeable cards and oversized
empty sections, a purple-glass AI panel of blur and glow, a cheap cyberpunk neon, and a workbench so utilitarian that
all personality is gone.

## Colors

A lightly tinted blue-green neutral base with one evergreen accent. Values come from `theme.css`, which is generated
from the web app's themes; the light and dark value of a role share one token name.

### Primary

- **Evergreen Signal** (`--primary`): the fill of the default action, the checked state, progress and selection.
- **Evergreen Text** (`--primary-text`): the accent when it is read as text or a link.
- **Evergreen Ink** (`--primary-foreground`): text and icons on an evergreen fill. It is dark in both modes.

### Secondary

- **Command Blue** (`--command-blue`): orchestration and navigation emphasis. It also tints the sidebar border.

### Tertiary

- **Signal Gold** (`--signal-gold`): reward and milestone moments only. One exception came with the web app: the skill
  kit slot, socket and bay of `hero-loadout.css` are toned with it, to tell the kit lane from the engine and model lanes.

### Neutral

- **Mist Light / Night Deck** (`--background`): the page.
- **Surface** (`--card`, `--popover`): cards, dialogs, menus and popovers.
- **Muted** (`--muted`): footers, tab list tracks, placeholders and tonal grouping.
- **Ink** (`--foreground`) and **Quiet Ink** (`--muted-foreground`): primary and secondary text.
- **Quiet Line** (`--border`): the structuring line. `--input` outlines fields.

### State

`--destructive` marks destructive actions and invalid fields. `--status-success`, `--status-warning`,
`--status-error` and `--status-info` mark state. The `--validation-*` border, background and text triples colour the
badge variants.

Some views also read tokens the consuming app defines: `--game-success`, `--game-warning`, `--monospecs-primary`,
`--creation-badge-border` and `--status-success-dark`. `repository-access.css` defines the two scope colours,
`--repo-access-read` (information) and `--repo-access-write` (success), which other views read too.
The demo site's blue and violet presets override the accent tokens to show re-theming; they are not part of the
package.

### Named Rules

**The Theme Token Rule.** Every colour is a theme token or a `color-mix` of tokens. No hex, `rgb()` or `oklch()`
literal, no `bg-white` or `bg-black`, and no Tailwind palette shade in a new component.

Existing exceptions, not a precedent: the `bg-black/10` scrim behind overlays; palette shades with `dark:` partners
in `conversation/tool-status-config.ts`, `markdown/document-markdown.tsx` and `markdown/image-link.tsx`; and a 4%
`white` mix in `shell.css`. The glyph avatars of `hero-avatar.tsx` keep the web app's nine palette tones with `dark:`
partners, and the preview card of `hero-avatar-thumbnail-tile.tsx` keeps a `dark:bg-slate-950/40` well. `rebase-dialog.tsx` keeps the web app's
emerald shades for a clean tree and a successful run, and `conversation-mode-switch.tsx` its emerald (edit) and sky (read)
shades. `proposal-name-info.tsx` keeps its green copied button, `session-list-item.tsx` the purple of a just-finished
row, and `session-list-header.css` a `white` mix in its sweep. `hero-spotlight.css` mixes `white` into its light band,
and `hero-commit-motion.ts` mixes `black` into the flying avatar's shadow. `status-tone.ts` keeps the palette shades the web app tells session statuses apart by. `creation-checklist-panel.tsx`
keeps its emerald done chips and `image-preview-item.tsx` a red failed mark. `conversation/mode-badge.tsx` keeps the sky shades of its read-only pill.
`repository-card.css` mixes `white` into the hinted card's light band. `git-repository-brief.tsx` keeps the web app's emerald and amber result shades. `header-mobile-qr-code.tsx` and the link preview of `remote-input-field.tsx` keep a white
tile, because a QR code is scanned dark on white. `super-commit-run.css` keeps the web app's two `oklch(var())` uses. `folder-selector.tsx` keeps the web app's blue
shades for its hint, and `batch-create-results.tsx` a green dark-mode border.

**The Text Accent Rule.** Accent-coloured text uses `text-primary-text`, never `text-primary`. `bg-primary`, rings
and borders keep `--primary`.

## Typography

The package ships no font. Components inherit the app's sans stack; some view stylesheets read `--app-font-mono`,
which the app defines.

**Character:** compact, stable and workmanlike. The same components carry English and Chinese.

### Hierarchy

- **Headline** (600, `1.5rem`): page titles, such as a component's name on the demo site.
- **Title** (600, `1.125rem`): settings card titles and section anchors. Card and dialog titles are lighter: 500,
  `1rem`.
- **Body** (400, `1rem`): occasional reading text and large touch controls.
- **Body Compact** (400, `0.875rem`): the default for controls, menus, fields and card copy.
- **Label** (500, `0.875rem`): buttons, tabs and field labels.
- **Dense** (400, `0.8125rem`): small buttons and dense rows.
- **Caption** (500, `0.75rem`): badges, menu labels, tooltips and metadata.
- **Micro** (500, `0.6875rem`): count badges and tight status text.

### Named Rules

**The Eleven-Pixel Floor Rule.** No text renders below `0.6875rem`. New sizes are written in rem, so they follow the
browser's font size. The one exception is a decorative miniature with no readable copy, such as the button drawn inside
`theme-preview-card` or the row thumbnails of `layout-switcher.css`.

**The Three Weights Rule.** Only 400, 500 and 600. No `font-bold`, no light weights. One exception, not a precedent: the count in the middle of the
`all-scope.css` galaxy keeps the web app's 700.

A few view stylesheets still size text in `px` or `em`. Move them to rem when you touch them. `openspec-viewer.css` keeps the web app's `em` rhythm, so a document scales with its own size.

## Layout

Compact density is the only density the package sets. Spacing steps are 4, 6, 8, 12, 16 and 24px; `8px` is the usual
gap and `16px` the usual container padding. Card spacing drops to `12px` at `size="sm"`.

A component lays itself out from the space it is given: grow with `w-full` and `min-w-0`, fold with a container query
or a measured overflow (as `responsive-overflow-actions` and `choice-rail` do), and scroll a wide table sideways
inside its own wrapper. The `3xl:` variant some components use exists only when the app defines that breakpoint.

On the demo site the gallery is at most `80rem` wide with a `12rem` category column from `md`, and cards fill a grid
of `16rem` minimum columns with `12px` gaps. A component page is at most `56rem` wide in one column. Below `md` the
categories become one horizontally scrolling row.

## Elevation & Depth

Flat by default. A card is separated by a 1px ring of `foreground` at 10%, not by a shadow.

### Shadow Vocabulary

- **Menu** (`shadow-md`): dropdown menus, selects, comboboxes and hover cards.
- **Raised** (`shadow-lg`): submenus.
- **Floating Surface** (`0 18px 40px -28px`, `0 2px 8px -4px`, mixed from `--foreground`): `.shell-floating-surface`
  in `shell.css`, the surface of dialogs, sheets, drawers and popovers.
- **Shell Panel** (`--shell-panel-shadow`): a soft cast under settings cards in light mode, none in dark.

### Named Rules

**The Flat Layering Rule.** Separate regions with a line or a tonal fill. Add a shadow only to a layer that floats
over the page. `conversation/message-debug-metadata-panel.tsx` keeps the soft shadows of the web app, an
existing exception.

**The No Nested Panel Rule.** A panel does not wrap another panel. Group inside it with a divider, a tonal fill or
spacing.

## Shapes

Corners derive from `--radius` (`10px`), so an app changes them all from one token. Checkboxes use `4px`; menu items
and tooltips `8px`; buttons, fields and menus `10px`; cards, dialogs and toned action buttons `14px`; panel empty
states `18px`. Pills belong to badges, switches and status dots. Extra-small and small buttons cap their radius at
`10px` and `12px`.

Borders are quiet, 1px lines. A dashed border marks an empty state.

## Components

Built on Radix primitives where one exists, styled with Tailwind, and each with a `data-slot` hook.

### Buttons

Compact and tactile.

- **Sizes:** 24, 28, 32 (default), 36 and 44px (`mobile-lg`, for touch).
- **Variants:** default (evergreen fill), outline, secondary, ghost, destructive (tinted, not solid) and link.
- **Hover:** a background change; no lift.
- **Active:** 1px down, and a scale of 0.95 when motion is allowed.
- **Focus:** `--ring` border with a 3px ring at 50%.
- **Disabled:** 50% opacity, no pointer events. Where the reason matters, keep it reachable with
  `disabled-tooltip-wrapper`.
- **Toned action:** `StandardActionButton` mixes one tone into the card colour (neutral, success, info, warning, ai,
  indigo, highlight, destructive), with a loading state.
- **Header action:** `HeaderActionButton` is 36px with `14px` corners and four accents (neutral, work in the Command
  Blue lane, library in the Signal Gold lane, wizard, which takes colour only from a monitor status). Its colours are
  the `--header-action-*` tokens of the app's themes. A hairline divides the groups.

### Badges

Small pills, 20px high, for status and metadata. The semantic variants take the validation triples; `neutral`,
`outline` and `ghost` stay quiet.

### Cards and Containers

`14px` corners, `16px` padding, a ring instead of a shadow. A card footer is a muted band over a top border.
`SettingsCard` adds a compact density with flush rows and hairline dividers.

### Inputs and Fields

32px high, transparent in light and a 30% `--input` wash in dark. Focus matches buttons. Invalid fields take a
destructive border and ring through `aria-invalid`. `field`, `field-row`, `text-field` and `select-field` link the
label, hint and error to the control. Checkboxes and switches are visually small with an enlarged hit area.

### Overlays and Menus

Dialogs, sheets and drawers sit over a tinted scrim. Dialogs and menus fade in with a 95% zoom in 100ms; sheets and
drawers slide from their edge. Menu items highlight with the accent fill. Floating layers are portaled and marked so that
one does not dismiss another.

### Navigation

Tabs are a 32px muted track with the active tab raised on the page colour, or a `line` variant with an underline.
The sidebar is 16rem, collapsing to 3rem.

### Feedback

Empty states settle in once (220ms, 4px). Toasts carry their tone on a 2px rail with a lifetime line. Loading is a
spinner, a pulsing skeleton, a running dot or `view-standby`.

### Markdown and Agent Views

Dense rows for tool calls and agent work, collapsed to one line with detail on demand. Each tool kind keeps one
identity colour from the `--fx-tool-*` tokens.

`ConfirmDialog` predates the shared primitives and draws its own buttons and focus rings. Do not copy it; build new
dialogs on `dialog` or `alert-dialog` with `Button`.

## Do's and Don'ts

### Do:

- **Do** colour new UI with theme tokens and `color-mix` of tokens.
- **Do** check every new component in light and dark.
- **Do** keep everyday spacing on 4, 6, 8, 12, 16 and 24px.
- **Do** build on `Button` and the other shared primitives, so focus, disabled and invalid states match.
- **Do** separate regions with borders and tonal fills.
- **Do** keep a visible focus style, and give reduced motion a still alternative that still shows the state.
- **Do** write text sizes in rem, at `0.6875rem` or above.

### Don't:

- **Don't** write a literal colour, a palette shade, `bg-white` or `bg-black` in a new component.
- **Don't** use a weight other than 400, 500 or 600.
- **Don't** loop an animation except to show that something is loading or running.
- **Don't** animate layout properties in keyframes.
- **Don't** nest a panel inside a panel, or add a shadow to a surface that does not float.
- **Don't** drift into a generic SaaS admin template, purple glass or cyberpunk neon.
