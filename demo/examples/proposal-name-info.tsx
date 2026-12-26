import { ProposalNameInfo } from '@hagicode/ui/proposal-name-info'
import { useState } from 'react'

export default function Example() {
  const [copied, setCopied] = useState(false)

  return <ProposalNameInfo className="w-full max-w-xs" proposalName="add-offline-search" isCopied={copied} onCopy={() => setCopied(true)} />
}
