import { Component, type ComponentType, type ReactNode } from 'react'
import { useText } from './i18n'

const modules = import.meta.glob<ComponentType>('./examples/*.tsx', { eager: true, import: 'default' })
// The code shown is the file that renders the preview, so the two cannot drift apart.
const sources = import.meta.glob<string>('./examples/*.tsx', { eager: true, import: 'default', query: '?raw' })

export const exampleSource = (id: string) => sources[`./examples/${id}.tsx`].trim()

/** The library imports an example uses, read from its source. */
export const libraryImports = (id: string) =>
  exampleSource(id)
    .split('\n')
    .filter((line) => /^import .*'@hagicode\/ui\//.test(line))
    .join('\n')

function Unavailable() {
  const { t } = useText()
  return <p className="text-sm text-muted-foreground">{t.previewFailed}</p>
}

/** One broken example must not take the gallery down with it. */
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <Unavailable /> : this.props.children
  }
}

export function Example({ id }: { id: string }) {
  const Preview = modules[`./examples/${id}.tsx`]
  return (
    <Boundary>
      <Preview />
    </Boundary>
  )
}
