import { LanguageList, LanguageLoadFailure } from '@hagicode/ui/language-list'
import { useState } from 'react'

const options = [
  { code: 'en-US', nativeLabel: 'English' },
  { code: 'zh-CN', nativeLabel: '简体中文' },
  { code: 'ja-JP', nativeLabel: '日本語' },
]

export default function Example() {
  const [value, setValue] = useState('en-US')

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <LanguageList options={options} value={value} onValueChange={setValue} aria-label="Interface language" />
      <LanguageList variant="buttons" options={options} value={value} onValueChange={setValue} />
      <LanguageLoadFailure>Couldn&apos;t load 日本語. Still using English.</LanguageLoadFailure>
    </div>
  )
}
