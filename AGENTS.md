# AGENTS.md

Guide for coding agents working in this repository. The user-facing overview is in `README.md`.

## What this is

`@hagicode/ui`: HagiCode design tokens and React components (Tailwind v4, Radix), published to npm. The demo site at <https://ui.hagicode.com> is built from `demo/`.

## Layout

- `src/`: components and helpers, one module per component (`button.tsx`, `dialog.tsx`, ...). `markdown/` and `conversation/` hold the Markdown and agent views. `tsconfig.json` compiles only `src/` into `dist/`.
- `dist/`: build output, gitignored. The package exports `./*` maps to `dist/*.js`, so `@hagicode/ui/<name>` is the file `src/<name>.tsx` compiled.
- Root stylesheets (`theme.css`, `tailwind.css`, `source.css`, `shell.css` and the per-component `*.css`): imported by the consuming app. Each one is listed in both `exports` and `files` of `package.json`, so add a new one to both.
- `demo/`: the demo site. `demo/examples/*.tsx` are the examples; `demo/catalog.ts` lists them with bilingual names and summaries; `demo/gallery.tsx`, `demo/detail.tsx` and `demo/app.tsx` render them.
- `test/`: `node --test` files. `scripts/sync-theme.mjs`: generates `theme.css`.
- `PRODUCT.md`: who the components and the demo site are for, and their product constraints. `DESIGN.md`: their visual rules (colour, type, spacing, elevation, components). `.impeccable/design.json` is generated from `DESIGN.md`.
- `.github/workflows/` (GitHub Actions) and `.gitea/workflows/` (the NAS).
- `wrangler.jsonc` (Cloudflare Workers config of the demo site) and `Dockerfile` (the demo site built and served by nginx).

## Commands

Use pnpm (CI pins 12.16.1) and Node 24. Install with `pnpm install --frozen-lockfile`.

- `pnpm test`: runs `pnpm run build`, then `node --test test/*.test.mjs`. The build deletes and rewrites `dist/`.
- `pnpm run build`: `rm -rf dist && tsc -p tsconfig.json`.
- `pnpm run demo`: dev server (builds the package first).
- `pnpm run demo:build`: type-checks `demo/tsconfig.json` and builds the site into `demo/dist/`.
- `pnpm run sync:theme` / `pnpm run check:theme`: write, or check, `theme.css` against the web app's themes.
- `pnpm run demo:deploy`: deploys to Cloudflare Workers with `wrangler`. Needs `wrangler login`. Do not run it unless asked.

Run `pnpm test` before reporting a change as done. It is the same gate the npm workflow runs.

## Conventions

- Components stay free of app text. Strings reach them through props (`closeLabel`, `label`, `cancelText`, and so on, listed in the README) or through `UiTextProvider`. New keys for the Markdown and agent views go in `src/ui-text-en.ts`.
- Optional integrations are optional peers. Put a new peer in `peerDependencies` and in `peerDependenciesMeta` with `optional: true`, and add it to `devDependencies` so tests run. Do not add a runtime dependency unless the package cannot work without it.
- A new demo example needs one entry in `demo/catalog.ts` with both `en` and `zh` names and summaries. `test/demo-catalog.test.mjs` fails if an example file and its catalog entry disagree.
- Some `test/customizations.test.mjs` cases read a component's source text and match strings. Renaming a class or a helper there can fail a test that is about behaviour, so check the test before a refactor.
- Styles live in the root stylesheets, which the app imports (see the README's "Use" section).
- Before changing a component or the demo site, read `PRODUCT.md` and `DESIGN.md`; each covers the components and the site. A change that alters a rule they state updates that file too.

## Theme tokens

`theme.css` is generated, with the header "Do not edit". Change the source instead: `themes/light.css`, `themes/dark.css` and `styles/effect-tokens.css` in the web app. `scripts/sync-theme.mjs` reads them from `../web/web/src/themes` by default, so the `web` repository must be checked out next to this one (the app lives in its `web/` folder); pass `--from <dir>` to use another path. Then run `pnpm run sync:theme`. `check:theme` reports drift but is not part of `pnpm test`.

## Release and branches

- The default branch is `main`. Pushing `main` to the NAS runs `.gitea/workflows/sync-main.yml`, which fast-forwards GitHub's `main` only. It never force-pushes, so a diverged GitHub `main` fails the run instead of being overwritten.
- Pushing `main` on GitHub also runs `demo-deploy-gh-pages.yml`, which publishes the demo to `gh-pages`.
- A release is a higher `version` in `package.json` on `main`. `npm-publish.yml` publishes it through trusted publishing. If npm already has that version, the run only tests and builds, and nothing is published, so bump the version before expecting a release.

## Do not touch

- `theme.css` by hand (generated), `dist/`, `demo/dist/`, `.wrangler/`, `node_modules/`.
- `LICENSE` and `NOTICE` (Apache-2.0; `NOTICE` ships in the package).
