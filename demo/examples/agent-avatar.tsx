import { AgentAvatar, AgentAvatarBadge, AgentAvatarCornerBadge, resolveAgentAvatarCornerSize } from '@hagicode/ui/agent-avatar'

export default function Example() {
  return (
    <div className="flex items-center gap-4">
      <AgentAvatar name="Claude Code" toneClassName="bg-primary/10 text-primary-text" />
      <AgentAvatarBadge overlay="queued" size="md">
        <AgentAvatar name="Codex" />
      </AgentAvatarBadge>
      <AgentAvatarBadge overlay="completed" size="md">
        <AgentAvatar name="Open Code" />
      </AgentAvatarBadge>
      <div className="relative">
        <AgentAvatar name="Aya" size="2xl" />
        <AgentAvatarCornerBadge>
          <AgentAvatar name="Codex" size={resolveAgentAvatarCornerSize('2xl')} />
        </AgentAvatarCornerBadge>
      </div>
    </div>
  )
}
