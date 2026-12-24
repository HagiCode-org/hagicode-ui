import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from '@hagicode/ui/sidebar'

export default function Example() {
  return (
    // The sidebar is fixed to its containing block; the transform keeps it inside this frame.
    <div className="h-64 w-full translate-x-0 overflow-hidden rounded-lg border">
      <SidebarProvider className="h-full min-h-0" style={{ '--sidebar-width': '12rem' } as React.CSSProperties}>
        <Sidebar className="h-full">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Project</SidebarGroupLabel>
              <SidebarMenu>
                {['Sessions', 'Proposals', 'Settings'].map((name) => (
                  <SidebarMenuItem key={name}>
                    <SidebarMenuButton isActive={name === 'Sessions'}>{name}</SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <SidebarInset className="p-2">
          <SidebarTrigger />
        </SidebarInset>
      </SidebarProvider>
    </div>
  )
}
