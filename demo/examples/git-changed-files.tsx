import { GitChangedFiles } from '@hagicode/ui/git-changed-files'

export default function Example() {
  return (
    <div className="w-full max-w-lg">
      <GitChangedFiles
        onRefresh={() => undefined}
        state={{
          phase: 'ready',
          entries: [
            { path: 'src/app.tsx', unstagedReason: 'modified' },
            { path: 'src/theme/colors.css', stagedReason: 'added' },
            { path: 'docs/old.md', stagedReason: 'deleted' },
            { path: 'notes.txt', unstagedReason: 'untracked' },
            { path: 'src/new-name.ts', originalPath: 'src/old-name.ts', stagedReason: 'renamed', unstagedReason: 'modified' },
          ],
        }}
      />
    </div>
  )
}
