# @hagicode/ui

HagiCode design tokens and base React components. Pilot release (0.1.x).

Components: `button`, `input`, `textarea`, `card`, `badge`, `dialog`, `sheet`, `dropdown-menu`, `tooltip`, `tabs` (plus `utils` and `floating-layer`).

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

Components ship no i18n. Pass `closeLabel` to `DialogContent`, `DialogFooter` and `SheetContent` (default `Close`).

## Sources of truth

- Components: this package.
- Token values: `themes/light.css` and `themes/dark.css` of the HagiCode web app. Run `pnpm run sync:theme` after they change; `pnpm run check:theme` fails on drift.

## Release

Raise `version` in `package.json` and push `main`. GitHub Actions (`.github/workflows/npm-publish.yml`) tests, builds and publishes it to npm with trusted publishing. A version that npm already has is not published again.

## License

Apache-2.0. See `LICENSE` and `NOTICE`.
