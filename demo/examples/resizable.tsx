import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@hagicode/ui/resizable'

export default function Example() {
  return (
    <div className="h-32 w-full rounded-lg border">
      <ResizablePanelGroup>
        <ResizablePanel defaultSize="30%" className="p-3 text-sm">
          Files
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel className="p-3 text-sm">Editor</ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
