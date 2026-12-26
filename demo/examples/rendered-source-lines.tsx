import { RenderedSourceLines } from '@hagicode/ui/markdown/rendered-source-lines'

export default function Example() {
  return (
    <div className="w-full max-w-md overflow-x-auto rounded-lg border border-border/60 py-2">
      <RenderedSourceLines content={'name: queue\nstatus: active\n\ntasks: 4'} className="min-w-max" />
    </div>
  )
}
