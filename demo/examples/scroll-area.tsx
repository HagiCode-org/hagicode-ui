import { ScrollArea } from '@hagicode/ui/scroll-area'

export default function Example() {
  return (
    <ScrollArea className="h-32 w-56 rounded-lg border">
      <div className="flex flex-col gap-1 p-3 text-sm">
        {Array.from({ length: 20 }, (_, index) => (
          <span key={index}>Session {index + 1}</span>
        ))}
      </div>
    </ScrollArea>
  )
}
