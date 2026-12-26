import { OrphanToolResultBlock } from '@hagicode/ui/conversation/orphan-tool-result-block'

export default function Example() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <OrphanToolResultBlock content={{ toolId: 'toolu_01', resultText: 'src/button.tsx\nsrc/card.tsx\nsrc/dialog.tsx' }} />
      <OrphanToolResultBlock content={{ toolId: 'toolu_02', isError: true, errorMessage: 'Command exited with code 1' }} />
    </div>
  )
}
