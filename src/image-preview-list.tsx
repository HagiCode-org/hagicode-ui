import { ImagePreviewItem } from './image-preview-item.js'

export interface PreviewImage {
  id: string
  src: string
  fileName: string
  fileSize: number
}

export interface ImagePreviewListProps {
  images: readonly PreviewImage[]
  onRemove: (id: string) => Promise<void> | void
  removeLabel?: string
}

/** The images attached to a form, one row each. Nothing is drawn without images. */
export function ImagePreviewList({ images, onRemove, removeLabel }: ImagePreviewListProps) {
  if (images.length === 0) {
    return null
  }

  return (
    <div className="flex flex-col gap-1">
      {images.map((image) => (
        <ImagePreviewItem key={image.id} src={image.src} fileName={image.fileName} fileSize={image.fileSize} onRemove={() => onRemove(image.id)} removeLabel={removeLabel} />
      ))}
    </div>
  )
}
