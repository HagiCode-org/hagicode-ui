# @hagicode/ui

HagiCode design tokens and base React components. Pilot release (0.1.x).

Components: `accordion`, `alert`, `alert-dialog`, `back-to-top-button`, `badge`, `button`, `button-press-bloom`, `card`, `checkbox`, `collapsible`, `collapsible-chevron`, `dialog`, `drawer`, `dropdown-menu`, `empty`, `image-lightbox`, `inline-help-tooltip`, `input`, `kbd`, `label`, `letter-avatar`, `morph-icon`, `native-select`, `popover`, `progress`, `radio-group`, `scroll-area`, `search-input`, `select`, `separator`, `sheet`, `skeleton`, `spinner`, `standard-action-button`, `switch`, `tabs`, `textarea`, `toaster`, `tooltip`, `view-standby` (plus `morph-glyphs`, `toast-lifetime`, `use-view-standby`, `utils` and `floating-layer`).

Optional peers: `vaul` for `drawer`; `morphicons` for `morph-icon`, `accordion`, `collapsible-chevron` and `toaster`; `sonner` for `toaster`.

`source.css` also brings in `view-standby.css`, `toast.css` and `press-bloom.css`. The click bloom starts once `installButtonPressBloom()` from `button-press-bloom` is called; it covers every `button` and `role="button"`, raw ones included. `Toaster` takes `theme` and `position` (sonner's six anchors plus `center-left` and `center-right`); raise `--toast-clear-bottom` in `:root` to clear a fixed bar.

Vitest keeps dependencies external, so `vi.mock('morphicons/react')` needs `server.deps.inline: ['@hagicode/ui']`.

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

An app with its own Tailwind mapping imports `@hagicode/ui/source.css` instead of `tailwind.css`.
Both bring in `shell.css`, the surface styles of dialogs, sheets, drawers, popovers and tooltips.
An app without Tailwind (Astro, Docusaurus) can use `theme.css` alone.

## Demo

Live examples: <https://ui.hagicode.com>. Each one lives in `demo/examples/`, and the page shows that file as its code.

```bash
pnpm run demo          # local dev server
pnpm run demo:build    # type check and build into demo/dist
pnpm run demo:deploy   # build and deploy to Cloudflare by hand (needs `wrangler login`)
```

Pushing `main` deploys the site: `.github/workflows/demo-deploy-gh-pages.yml` publishes the build to `gh-pages`, and Cloudflare Workers Builds deploys that branch.

## Brand colors

Override the tokens after the imports, in **both** `:root` and `.dark`. Changing the accent means setting `--primary`, `--primary-foreground`, `--primary-text` and `--ring`.

## Text

Components ship no i18n and default to English. Pass `closeLabel` to `DialogContent`, `DialogFooter` and `SheetContent`; `fallbackTitle` and `fallbackDescription` to `DrawerContent`; `label` to `Spinner` and `BackToTopButton`; `labels` and `locale` to `ImageLightbox`.

## Sources of truth

- Components: `alert`, `alert-dialog`, `back-to-top-button`, `badge`, `button`, `card`, `checkbox`, `collapsible`, `dialog`, `drawer`, `dropdown-menu`, `empty`, `image-lightbox`, `inline-help-tooltip`, `input`, `kbd`, `label`, `letter-avatar`, `native-select`, `popover`, `progress`, `radio-group`, `scroll-area`, `search-input`, `select`, `separator`, `sheet`, `skeleton`, `spinner`, `standard-action-button`, `switch`, `tabs`, `textarea`, `tooltip` (plus `utils` and `floating-layer`).

`drawer` needs the optional peer `vaul`.
- Token values: `themes/light.css`, `themes/dark.css` and `styles/effect-tokens.css` of the HagiCode web app. Run `pnpm run sync:theme` after they change; `pnpm run check:theme` fails on drift.

## Release

Raise `version` in `package.json` and push `main`. GitHub Actions (`.github/workflows/npm-publish.yml`) tests, builds and publishes it to npm with trusted publishing. A version that npm already has is not published again.

## License

Apache-2.0. See `LICENSE` and `NOTICE`.
