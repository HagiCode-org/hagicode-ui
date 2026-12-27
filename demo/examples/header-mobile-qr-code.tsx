import { HeaderMobileQrCode } from '@hagicode/ui/header-mobile-qr-code'

// The app draws the code with its own QR library; this stands in for it.
const placeholder = () => (
  <svg width="144" height="144" viewBox="0 0 8 8" aria-hidden="true">
    <path d="M0 0h3v3H0zM5 0h3v3H5zM0 5h3v3H0zM4 4h1v1H4zM6 4h1v2H6zM4 6h2v1H4z" fill="currentColor" className="text-neutral-900" />
  </svg>
)

export default function Example() {
  return <HeaderMobileQrCode renderQrCode={placeholder} />
}
