import { HeaderActionButton, HeaderActionGroupDivider } from '@hagicode/ui/header-action-button'
import { Bell, BookOpen, HeartPulse, RefreshCw, Sparkles } from 'lucide-react'

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <HeaderActionButton actionId="agents" accent="work">
        <Sparkles aria-hidden="true" />
        Agents
      </HeaderActionButton>
      <HeaderActionGroupDivider />
      <HeaderActionButton actionId="skills" accent="library">
        <BookOpen aria-hidden="true" />
        Skills
      </HeaderActionButton>
      <HeaderActionGroupDivider />
      <HeaderActionButton actionId="setup" accent="wizard" monitorStatus="healthy">
        <HeartPulse aria-hidden="true" />
        Healthy
      </HeaderActionButton>
      <HeaderActionButton actionId="refresh" layout="icon" aria-label="Refresh" title="Refresh">
        <RefreshCw aria-hidden="true" />
      </HeaderActionButton>
      <HeaderActionButton actionId="notifications" layout="icon" aria-label="Notifications" title="Notifications" disabled>
        <Bell aria-hidden="true" />
      </HeaderActionButton>
    </div>
  )
}
