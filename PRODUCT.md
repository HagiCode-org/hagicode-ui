# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Developers of HagiCode's own apps, and the coding agents working with them. They build with `@hagicode/ui` and come
to the demo site (<https://ui.hagicode.com>) to find a component, see it working and copy its code.

The HagiCode apps are the only audience the package is designed for. It is public on npm as a means of distribution,
with no promise about the experience of outside users.

## Product Purpose

`@hagicode/ui` is the shared presentation layer of the HagiCode apps: design tokens and React components for base
controls, Markdown and agent views.

The demo site is a component reference and nothing else. It carries no marketing content. Success: a visitor reaches
the right component quickly without knowing its exact name.

## Operating Context

The package is used by `web`, `hagicode-desktop`, `cost`, `docker-compose-builder-web`, `fullstack`, `gallery`,
`ModSift`, `soul` and `SuperDucky`. The HagiCode web app is where many components came from and where the token
values are maintained; this package is now the source of the moved components.

Desktop screens come first. Phones must still work.

## Capabilities and Constraints

### Components

- What belongs here: any presentational component that depends on no app state and no API, even if only the web app
  uses it today. What a component cannot know, the app passes in through props or adapters.
- Compact desktop density is the default. On a narrow screen nothing may break or become unreachable; not every
  control has to reach a touch-size target.
- Components carry no app text. Strings come through props or `UiTextProvider`, and the default is English. The
  package ships no i18n.
- Optional integrations are optional peer dependencies.
- Token values come from the HagiCode web app; `theme.css` is generated and is not edited by hand.
- Breaking changes are acceptable when the HagiCode apps need them; outside compatibility does not hold them back.

### Demo site

- Each example lives in `demo/examples/`; the code the site shows is the file that renders the preview.
- Built with React 19, Vite and Tailwind v4 on this package's own components and tokens.
- Served as static assets from Cloudflare.
- Light and dark themes, and switchable brand color presets.
- The interface, component names and summaries are in Chinese and English, and search covers both. Example contents
  stay as their source files write them.
- Desktop first; finding and reading a component must also work on a phone.

## Brand Commitments

The name "HagiCode UI" and the token values in `theme.css`.

## Evidence on Hand

The components and examples in this repository. No testimonials, usage figures or benchmarks.

## Product Principles

1. Decide for the HagiCode apps. Do not add options or abstractions for hypothetical outside users.
2. Presentation lives here; state, data and app wording stay in the app.
3. Everything on the demo site serves finding a component, seeing it work and copying its code.
4. What the demo site shows is what actually runs.
5. Design for the desktop, and never break on a phone.

## Accessibility & Inclusion

Best effort, for both the components and the demo site. Keep the keyboard and screen reader behavior the underlying
primitives provide, and do not regress focus styles or reduced-motion handling that already exist. No formal standard
is required, and no conformance is claimed.
