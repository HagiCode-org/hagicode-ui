import { useCallback, useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { ImagePlus, Loader2 } from 'lucide-react'

export interface ImageUploadButtonProps {
  onSelectFiles: (files: File[]) => void
  disabled?: boolean
  isUploading?: boolean
  uploadLabel?: string
  uploadingLabel?: string
  /** Extra classes for the button, for example a larger touch target. */
  className?: string
}

const ACCEPTED_IMAGE_TYPES = 'image/jpeg,image/png,image/webp,image/gif'

/** A button that picks JPEG, PNG, WebP or GIF files, and takes them dropped on it. */
export function ImageUploadButton({ onSelectFiles, disabled = false, isUploading = false, uploadLabel = 'Upload image', uploadingLabel = 'Uploading...', className = '' }: ImageUploadButtonProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [dragActive, setDragActive] = useState(false)

  const handleFileSelect = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files ?? [])
      if (files.length > 0) {
        onSelectFiles(files)
      }

      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    },
    [onSelectFiles],
  )

  const handleClick = useCallback(() => {
    if (!disabled && !isUploading) {
      fileInputRef.current?.click()
    }
  }, [disabled, isUploading])

  const handleDrag = useCallback((event: DragEvent) => {
    event.preventDefault()
    event.stopPropagation()
    setDragActive(event.type === 'dragenter' || event.type === 'dragover')
  }, [])

  const handleDrop = useCallback(
    (event: DragEvent) => {
      event.preventDefault()
      event.stopPropagation()
      setDragActive(false)

      if (disabled || isUploading) {
        return
      }

      const files = Array.from(event.dataTransfer.files ?? [])
      if (files.length > 0) {
        onSelectFiles(files)
      }
    },
    [disabled, isUploading, onSelectFiles],
  )

  return (
    <div className={`relative inline-flex ${disabled ? 'cursor-not-allowed opacity-50' : ''}`} onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}>
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || isUploading}
        className={`
          flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium transition-colors
          ${dragActive ? 'border border-primary bg-primary/10 text-primary-text' : 'hover:bg-accent hover:text-accent-foreground'}
          ${disabled || isUploading ? 'cursor-not-allowed' : 'cursor-pointer'}
          ${className}
        `}
        title={isUploading ? uploadingLabel : uploadLabel}
      >
        {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
        <span className="inline">{isUploading ? uploadingLabel : uploadLabel}</span>
      </button>

      <input ref={fileInputRef} type="file" accept={ACCEPTED_IMAGE_TYPES} multiple onChange={handleFileSelect} disabled={disabled || isUploading} className="hidden" />
    </div>
  )
}
