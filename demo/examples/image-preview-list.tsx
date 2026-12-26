import { ImagePreviewList, type PreviewImage } from '@hagicode/ui/image-preview-list'
import { useState } from 'react'

const picture = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><circle cx="24" cy="24" r="18" fill="seagreen"/></svg>')}`

export default function Example() {
  const [images, setImages] = useState<PreviewImage[]>([
    { id: 'a', src: picture, fileName: 'screenshot.png', fileSize: 183_500 },
    { id: 'b', src: 'data:image/png;base64,broken', fileName: 'missing.png', fileSize: 900 },
  ])

  return (
    <div className="w-full max-w-xs">
      <ImagePreviewList images={images} onRemove={(id) => setImages((current) => current.filter((image) => image.id !== id))} />
    </div>
  )
}
