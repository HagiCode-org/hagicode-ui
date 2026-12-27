import { ReleaseNotesList } from '@hagicode/ui/release-notes-list'

const entry = (index: number, scope: string, description: string) => ({ scope, description, sha: `a1b2c${index}`, url: 'https://github.com/HagiCode-org' })

export default function Example() {
  return (
    <ReleaseNotesList
      className="w-full max-w-md"
      previewLimit={2}
      releaseNotes={{
        repositories: [
          {
            name: 'HagiCode-org/web',
            features: [entry(1, 'session', 'group sessions by status'), entry(2, '', 'add a release notes list'), entry(3, 'git', 'show the run strip')],
            fixes: [entry(4, 'theme', 'keep the accent in dark mode')],
          },
        ],
      }}
    />
  )
}
