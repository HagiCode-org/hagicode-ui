import { SkillIcon } from '@hagicode/ui/skill-icon'

// A small inline picture, so the example needs no network.
const PICTURE = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#3b82f6"/><path d="M6 12h12M12 6v12" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>')}`

export default function Example() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 text-sm">
        <SkillIcon name="docker" icon={PICTURE} />
        <span>docker, with its picture</span>
      </div>
      <div className="flex items-center gap-2 text-sm">
        <SkillIcon name="go testing" />
        <span>go testing, with no picture: the letters of its name</span>
      </div>
      <div className="flex items-center gap-2 text-sm">
        <SkillIcon name="broken picture" icon="data:image/avif;base64,AAAA" size="md" />
        <span>a picture that fails to load falls back to the letters</span>
      </div>
    </div>
  )
}
