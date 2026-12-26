import { ProjectAvatar } from '@hagicode/ui/project-avatar'
import { ProjectRunningIndicator } from '@hagicode/ui/project-running-indicator'

export default function Example() {
  return (
    <div className="flex items-center gap-6">
      <div className="flex items-center gap-2 text-sm font-medium">
        Hagi Code
        <ProjectRunningIndicator count={3} variant="inline" />
      </div>
      {/* The badge sits on a collapsed avatar and takes no space of its own. */}
      <div className="relative p-1">
        <ProjectAvatar name="Hagi Code" color="#10B981" initials="HC" />
        <ProjectRunningIndicator count={128} variant="badge" />
      </div>
    </div>
  )
}
