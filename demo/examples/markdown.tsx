import '@hagicode/ui/markdown.css'
import { Markdown } from '@hagicode/ui/markdown/markdown'

const SOURCE = `## Release notes

> [!TIP]
> Nested lists, tables and code all use the theme tokens.

1. Install the package
2. Import the stylesheet

\`\`\`ts
export const answer: number = 42
\`\`\`
`

export default function Example() {
  return <Markdown content={SOURCE} />
}
