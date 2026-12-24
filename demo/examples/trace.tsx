import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceDescription, TraceLine, TraceTitle } from '@hagicode/ui/trace'

export default function Example() {
  return (
    <Trace>
      <TraceLine>
        <TraceTitle>Read package.json</TraceTitle>
        <TraceDescription>0.2s</TraceDescription>
      </TraceLine>
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <TraceLine status="error">
            <TraceTitle>Run tests</TraceTitle>
            <TraceDescription>1 failed</TraceDescription>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <p className="pt-1 text-sm text-muted-foreground">expected 2 to equal 3</p>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
