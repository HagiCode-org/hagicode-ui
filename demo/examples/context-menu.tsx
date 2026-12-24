import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '@hagicode/ui/context-menu'

export default function Example() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-24 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">Right click here</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>Rename</ContextMenuItem>
        <ContextMenuItem>Delete</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}
