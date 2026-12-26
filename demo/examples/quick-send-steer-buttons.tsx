import { QuickSendSteerButtons } from '@hagicode/ui/quick-send-steer-buttons'

export default function Example() {
  return (
    <div className="flex flex-col items-center gap-3">
      <QuickSendSteerButtons sending={false} sendDisabled={false} onSend={() => {}} steer={{ steering: false, reason: null, onSteer: () => {} }} />
      <QuickSendSteerButtons size="sm" sending={false} sendDisabled={false} onSend={() => {}} steer={{ steering: false, reason: 'attachments', onSteer: () => {} }} />
    </div>
  )
}
