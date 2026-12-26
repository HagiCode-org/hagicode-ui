import { useState } from 'react'
import { ThemeFamilyCard, type ThemeFamilyCardProps } from '@hagicode/ui/theme-family-card'
import { ThemeIcon } from '@hagicode/ui/theme-icon'

const variants: ThemeFamilyCardProps['variants'] = {
  light: { id: 'spring-light', swatches: { background: '#f6f7f2', card: '#ffffff', primary: '#2f9e63', foreground: '#1d2a22' } },
  dark: { id: 'spring-dark', swatches: { background: '#141a17', card: '#1f2823', primary: '#4fd18b', foreground: '#e8efe9' } },
}

export default function Example() {
  const [applied, setApplied] = useState('spring-light')
  const [favorite, setFavorite] = useState(false)
  return (
    <div className="w-52">
      <ThemeFamilyCard
        familyId="spring"
        displayName="Spring"
        variants={variants}
        appliedThemeId={applied}
        isActive
        isFavorite={favorite}
        renderIcon={() => <ThemeIcon token="sprout" size={16} />}
        onChoose={setApplied}
        onToggleFavorite={() => setFavorite((value) => !value)}
        onActivate={() => {}}
      />
    </div>
  )
}
