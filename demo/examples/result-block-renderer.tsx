import { ResultBlockRenderer } from '@hagicode/ui/conversation/result-block-renderer'

export default function Example() {
  return (
    <div className="w-full max-w-md">
      <ResultBlockRenderer
        content={{
          result: 'Added the queue views.\nMoved the stylesheets.\nUpdated the catalog.\nWrote tests.\nBumped the version.\nBuilt the package.\nAll checks pass.',
          usage: '{"inputTokens":1200,"outputTokens":340}',
          numTurns: 4,
          durationMs: 92_400,
          durationApiMs: 61_000,
          totalCostUsd: 0.0421,
        }}
        renderMarkdown={(markdown) => <p className="whitespace-pre-wrap text-sm">{markdown}</p>}
      />
    </div>
  )
}
