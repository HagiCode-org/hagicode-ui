import { ToolCallImageThumbnail } from '@hagicode/ui/conversation/tool-call-image-thumbnail'

const shot = (color: string) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="${color}"/></svg>`)}`

export default function Example() {
  return (
    <div className="w-full max-w-sm">
      <ToolCallImageThumbnail image={{ src: shot('slategray') }} alt="screenshot.png" />
    </div>
  )
}
