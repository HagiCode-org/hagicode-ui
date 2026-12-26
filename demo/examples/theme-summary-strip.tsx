import { ThemeSummaryStrip } from '@hagicode/ui/theme-summary-strip'

export default function Example() {
  return (
    <div className="w-full max-w-xs">
      <ThemeSummaryStrip swatches={{ background: '#f6f7f2', card: '#ffffff', primary: '#2f9e63', foreground: '#1d2a22' }} themeName="Spring Light" familyName="Spring" modeLabel="Light" showPreviewingBadge />
    </div>
  )
}
