import { useCallback, useState, type ReactNode } from 'react'
import { Smartphone } from 'lucide-react'
import { HeaderActionButton } from './header-action-button.js'
import { HoverCard, HoverCardContent, HoverCardTrigger } from './hover-card.js'

export interface HeaderMobileQrCodeLabels {
  /** Name of the header button. */
  label: string
  title: string
  imageAlt: string
  hint: string
}

const DEFAULT_LABELS: HeaderMobileQrCodeLabels = {
  label: 'Open on a phone',
  title: 'Open on your phone',
  imageAlt: 'QR code of this page',
  hint: 'Scan to open this page.',
}

export interface HeaderMobileQrCodeProps {
  /** Draws the code for an address, 144px square and dark on white. The package has no QR dependency. */
  renderQrCode: (url: string) => ReactNode
  /** The address, read each time the card opens. The page's own by default. */
  getUrl?: () => string
  actionId?: string
  labels?: Partial<HeaderMobileQrCodeLabels>
}

const currentUrl = () => window.location.href

/** A header button whose hover card shows a QR code of the page, so it can be opened on a phone. */
export function HeaderMobileQrCode({ renderQrCode, getUrl = currentUrl, actionId = 'mobile-qr', labels }: HeaderMobileQrCodeProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const [openUrl, setOpenUrl] = useState('')

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (open) setOpenUrl(getUrl())
    },
    [getUrl],
  )

  return (
    <HoverCard openDelay={300} onOpenChange={handleOpenChange}>
      <HoverCardTrigger asChild>
        <HeaderActionButton actionId={actionId} layout="icon" title={text.label} aria-label={text.label}>
          <Smartphone className="h-4 w-4" aria-hidden="true" />
        </HeaderActionButton>
      </HoverCardTrigger>
      <HoverCardContent side="bottom" align="end" className="w-56 p-3 motion-reduce:animate-none!">
        <div className="flex flex-col items-center gap-3">
          <p className="w-full text-center text-sm font-semibold">{text.title}</p>
          <div role="img" aria-label={text.imageAlt} className="rounded-lg bg-white p-3">
            {renderQrCode(openUrl)}
          </div>
          <div className="flex w-full flex-col items-center gap-1">
            <p className="text-center text-xs leading-4 text-muted-foreground">{text.hint}</p>
            <p className="w-full truncate font-mono text-xs leading-4 text-muted-foreground" title={openUrl}>
              {openUrl}
            </p>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}
