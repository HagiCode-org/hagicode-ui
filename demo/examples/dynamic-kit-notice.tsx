import { DynamicKitNotice } from '@hagicode/ui/conversation/dynamic-kit-notice'

export default function Example() {
  return (
    <div className="w-full max-w-lg">
      <DynamicKitNotice
        kits={[
          { id: 'frontend', displayName: 'Frontend', reason: 'both', members: [{ id: 'a', name: 'accessibility' }, { id: 'b', name: 'tailwind' }] },
          { id: 'docs', displayName: 'Documentation', reason: 'prompt' },
        ]}
      />
    </div>
  )
}
