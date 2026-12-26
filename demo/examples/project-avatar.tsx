import { ProjectAvatar, ProjectAvatarImage, ProjectSelectorIcon } from '@hagicode/ui/project-avatar'
import { SpriteIcon, type SpriteSheet } from '@hagicode/ui/sprite-icon'

const face = '<path d="M8 6l16 14h16L56 6v32c0 30-48 30-48 0z" fill="#e8a23d"/><circle cx="23" cy="36" r="4" fill="#1b1b1b"/><circle cx="41" cy="36" r="4" fill="#1b1b1b"/>'
const url = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64">${face}</svg>`)}`
const sheet: SpriteSheet = { url, cellSize: 64, gutter: 0, columns: 1, sheetWidth: 64, sheetHeight: 64 }
const photo = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#2b6f8f"/><path d="M0 64l22-30 14 16 10-10 18 24z" fill="#cfe8f3"/></svg>')}`

export default function Example() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        {/* A project's colour is data, not a theme token. */}
        <ProjectAvatar name="Hagi Code" color="#10B981" initials="HC" />
        <ProjectAvatar name="Sprite" color="#F59E0B" initials="SP" icon={<SpriteIcon sheet={sheet} index={0} size={36} className="rounded-full" label="Project Sprite" />} />
        <ProjectAvatar name="Gallery" color="#8B5CF6" initials="GA" image={<ProjectAvatarImage src={photo} />} />
        {/* The initials stay when the image cannot be loaded. */}
        <ProjectAvatar name="Missing" color="#45B7D1" initials="MI" image={<ProjectAvatarImage src="data:image/png;base64,broken" />} />
      </div>
      <div className="flex items-center gap-2 text-sm">
        <ProjectSelectorIcon>
          <ProjectAvatar name="Hagi Code" color="#10B981" initials="HC" size={21} />
        </ProjectSelectorIcon>
        <span>Hagi Code</span>
      </div>
    </div>
  )
}
