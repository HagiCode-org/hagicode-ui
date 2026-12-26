import { ThemeSwatchPreview } from '@hagicode/ui/theme-swatch-preview'

export default function Example() {
  return (
    <div className="flex gap-3">
      {/* A theme's swatches are data, so they are literal colours. */}
      <div className="h-16 w-24">
        <ThemeSwatchPreview swatches={{ background: '#f6f7f2', card: '#ffffff', primary: '#2f9e63', foreground: '#1d2a22' }} />
      </div>
      <div className="h-16 w-24">
        <ThemeSwatchPreview swatches={{ background: '#141a17', card: '#1f2823', primary: '#4fd18b', foreground: '#e8efe9' }} />
      </div>
    </div>
  )
}
