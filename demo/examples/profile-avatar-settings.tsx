import { useState } from 'react'
import { ProfileAvatarSettings } from '@hagicode/ui/profile-avatar-settings'

export default function Example() {
  const [saved, setSaved] = useState('')
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <ProfileAvatarSettings
        displayName="Hagi"
        validateFile={(file) => (file.size > 2_000_000 ? 'The image is larger than 2 MB.' : null)}
        onSave={(change) => setSaved(change.avatarFile?.name ?? 'Removed')}
      />
      <ProfileAvatarSettings variant="avatar" autoSave displayName="Code" hasCustomAvatar onSave={(change) => setSaved(change.avatarFile?.name ?? 'Removed')} />
      <p className="text-xs text-muted-foreground">{saved ? `Saved: ${saved}` : 'Nothing saved yet'}</p>
    </div>
  )
}
