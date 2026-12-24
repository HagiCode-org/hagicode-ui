import { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount } from '@hagicode/ui/avatar'

export default function Example() {
  return (
    <AvatarGroup>
      <Avatar size="lg">
        <AvatarFallback>CC</AvatarFallback>
        <AvatarBadge />
      </Avatar>
      <Avatar size="lg">
        <AvatarFallback>CX</AvatarFallback>
      </Avatar>
      <AvatarGroupCount>+3</AvatarGroupCount>
    </AvatarGroup>
  )
}
