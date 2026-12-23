import { NativeSelect, NativeSelectOption } from '@hagicode/ui/native-select'

export default function Example() {
  return (
    <NativeSelect aria-label="Language">
      <NativeSelectOption value="en">English</NativeSelectOption>
      <NativeSelectOption value="zh">中文</NativeSelectOption>
    </NativeSelect>
  )
}
