import { ThemeIcon, type ThemeIconToken } from '@hagicode/ui/theme-icon'
import { Leaf } from 'lucide-react'

const tokens: ThemeIconToken[] = ['sun', 'moon', 'sprout', 'spring-night', 'summer-sun', 'summer-night', 'vacation-icecream', 'vacation-firefly', 'autumn-leaf', 'snowflake', 'lantern', 'soccer-ball', 'cyber-chip', 'graduation-cap', 'space-rocket', 'eye-shield']

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {tokens.map((token) => (
        <ThemeIcon key={token} token={token} decorative={false} title={token} />
      ))}
      {/* Without a token, a glyph of the app's choice takes the tint. */}
      <ThemeIcon glyph={Leaf} tint="#2f9e63" />
    </div>
  )
}
