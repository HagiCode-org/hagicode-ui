import { DropdownMenu, DropdownMenuContent, DropdownMenuItem } from '@hagicode/ui/dropdown-menu'
import { HeroAvatar } from '@hagicode/ui/hero-avatar'
import { HeroSplitButton } from '@hagicode/ui/hero-split-button'

export default function Example() {
  return (
    <DropdownMenu>
      <HeroSplitButton
        onPrimaryClick={() => undefined}
        primaryAriaLabel="New session with Aya"
        triggerAriaLabel="Choose a hero"
        avatar={<HeroAvatar legacyIcon="sparkles" size="sm" />}
        primaryTestId="demo-primary"
        avatarTestId="demo-avatar"
        triggerTestId="demo-trigger"
      />
      <DropdownMenuContent>
        <DropdownMenuItem>Aya</DropdownMenuItem>
        <DropdownMenuItem>Ren</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
