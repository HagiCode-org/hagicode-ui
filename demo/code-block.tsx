import { Button } from '@hagicode/ui/button'
import { CheckIcon, CopyIcon } from 'lucide-react'
import { useState } from 'react'
import { useText } from './i18n'

export function CodeBlock({ code }: { code: string }) {
  const { t } = useText()
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="relative min-w-0 rounded-lg bg-muted/50">
      <Button variant="ghost" size="icon-sm" className="absolute top-2 right-2 bg-muted" onClick={copy} aria-label={copied ? t.copied : t.copy}>
        {copied ? <CheckIcon /> : <CopyIcon />}
      </Button>
      <pre className="overflow-x-auto p-4 pr-12 font-mono text-xs leading-relaxed" tabIndex={0}>
        <code>{code}</code>
      </pre>
    </div>
  )
}
