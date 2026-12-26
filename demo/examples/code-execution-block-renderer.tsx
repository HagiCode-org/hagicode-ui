import { CodeExecutionBlockRenderer } from '@hagicode/ui/conversation/code-execution-block-renderer'

export default function Example() {
  return (
    <div className="w-full max-w-md">
      <CodeExecutionBlockRenderer
        content={{ code: 'pnpm test', language: 'bash', output: 'tests 403, pass 403', errorOutput: 'warning: 1 deprecation', exitCode: 0, executionTimeMs: 5400 }}
        renderCode={(fenced) => <pre className="rounded-md bg-muted px-3 py-2 font-mono text-xs">{fenced}</pre>}
      />
    </div>
  )
}
