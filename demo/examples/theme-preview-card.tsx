import { useState } from 'react'
import { ThemeIcon } from '@hagicode/ui/theme-icon'
import { ThemePreviewCard } from '@hagicode/ui/theme-preview-card'

export default function Example() {
  const [active, setActive] = useState(true)
  return (
    <ThemePreviewCard
      themeId="demo"
      previewTheme="light"
      name="Spring Light"
      groupLabel="Seasons"
      modeLabel="Light"
      icon={<ThemeIcon token="sprout" size={18} className="text-muted-foreground" />}
      isActive={active}
      onSelect={() => setActive((value) => !value)}
      className="w-72"
    />
  )
}
