import { useCallback, useState } from 'react'
import { AlertCircle, Image as ImageIcon, Loader2, X } from 'lucide-react'

export interface ImagePreviewItemProps {
  src: string
  fileName: string
  /** In bytes */
  fileSize: number
  /** Removes the image. The button stays busy until it settles; a rejection is logged and leaves the row. */
  onRemove: () => Promise<void> | void
  removeLabel?: string
}

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

/** One attached image: a thumbnail with its loading and failed states, the file name and size, and a remove button. */
export function ImagePreviewItem({ src, fileName, fileSize, onRemove, removeLabel = 'Remove image' }: ImagePreviewItemProps) {
  const [loadStatus, setLoadStatus] = useState<'loading' | 'loaded' | 'error'>('loading')
  const [isDeleting, setIsDeleting] = useState(false)

  const handleRemove = useCallback(async () => {
    setIsDeleting(true)
    try {
      await onRemove()
    } catch (error) {
      console.error('Failed to delete image:', error)
    } finally {
      setIsDeleting(false)
    }
  }, [onRemove])

  return (
    <div className="relative group flex items-center gap-2 p-2 rounded-md bg-accent/50 hover:bg-accent transition-colors">
      {/* Thumbnail */}
      <div className="relative w-12 h-12 rounded overflow-hidden bg-muted flex-shrink-0">
        {loadStatus === 'loading' && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
          </div>
        )}
        {loadStatus === 'error' && (
          <div className="absolute inset-0 flex items-center justify-center">
            <AlertCircle className="w-4 h-4 text-red-700 dark:text-red-400" />
          </div>
        )}
        <img
          src={src}
          alt={fileName}
          className={`w-full h-full object-cover ${loadStatus !== 'loaded' ? 'hidden' : ''}`}
          onLoad={() => setLoadStatus('loaded')}
          onError={() => setLoadStatus('error')}
        />
        {loadStatus === 'error' && (
          <div className="absolute inset-0 flex items-center justify-center bg-muted">
            <ImageIcon className="w-4 h-4 text-muted-foreground" />
          </div>
        )}
      </div>

      {/* File info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate" title={fileName}>
          {fileName}
        </p>
        <p className="text-xs text-muted-foreground">{formatFileSize(fileSize)}</p>
      </div>

      {/* Remove button */}
      <button
        type="button"
        onClick={handleRemove}
        disabled={isDeleting}
        className="p-1 rounded hover:bg-destructive/10 hover:text-destructive transition-colors disabled:opacity-50"
        title={removeLabel}
      >
        {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
      </button>
    </div>
  )
}
