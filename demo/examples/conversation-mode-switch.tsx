import { ConversationModeSwitch } from '@hagicode/ui/conversation-mode-switch'

export default function Example() {
  return (
    <div className="flex items-center gap-4">
      <ConversationModeSwitch defaultChecked />
      <ConversationModeSwitch size="sm" />
      <ConversationModeSwitch disabled />
    </div>
  )
}
