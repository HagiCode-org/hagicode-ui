import '@hagicode/ui/mermaid.css'
import { MermaidDiagram } from '@hagicode/ui/markdown/mermaid-diagram'

export default function Example() {
  return <MermaidDiagram chart={'flowchart LR\n  Plan --> Build --> Verify'} expandOnDoubleClick />
}
