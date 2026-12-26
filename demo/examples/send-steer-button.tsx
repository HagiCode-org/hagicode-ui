import { ConversationSendSteerButton } from '@hagicode/ui/send-steer-button'
import { useState } from 'react'

export default function Example() {
  const [sentCue, setSentCue] = useState(0)

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <ConversationSendSteerButton sending={false} sentCue={sentCue} sendDisabled={false} onSend={() => setSentCue((value) => value + 1)} />
      <ConversationSendSteerButton sending={false} sendDisabled={false} onSend={() => {}} testIds={{ group: 'demo-a', send: 'demo-a-send', steer: 'demo-a-steer' }} steer={{ reasonText: null, steering: false, disabled: false, onSteer: () => {} }} />
      <ConversationSendSteerButton
        sending={false}
        sendDisabled
        sendReasonText="Type a message to send it"
        onSend={() => {}}
        defaultAction="steer"
        testIds={{ group: 'demo-b', send: 'demo-b-send', steer: 'demo-b-steer' }}
        steer={{ reasonText: null, steering: false, disabled: false, onSteer: () => {} }}
      />
    </div>
  )
}
