import { BatchCreateResults } from '@hagicode/ui/batch-create-results'

export default function Example() {
  return (
    <BatchCreateResults
      className="w-full max-w-md"
      summary={{
        succeeded: 1,
        failed: 1,
        results: [
          { repoPath: '/work/web', repoName: 'web', success: true },
          { repoPath: '/work/core', repoName: 'core', success: false, error: 'A project already uses this path.' },
        ],
      }}
      onRetry={() => {}}
      onDismiss={() => {}}
    />
  )
}
