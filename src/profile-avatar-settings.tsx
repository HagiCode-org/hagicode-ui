import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { ImagePlus, Loader2, Trash2 } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from './avatar.js'
import { Button } from './button.js'
import { cn } from './utils.js'

export interface ProfileAvatarChange {
  removeAvatar: boolean
  avatarFile: File | null
}

export interface ProfileAvatarSettingsLabels {
  upload: string
  replace: string
  clear: string
  title: string
  hint: string
  cancel: string
  save: string
}

const DEFAULT_LABELS: ProfileAvatarSettingsLabels = {
  upload: 'Upload avatar',
  replace: 'Replace avatar',
  clear: 'Remove avatar',
  title: 'Avatar',
  hint: 'Click or drop an image.',
  cancel: 'Cancel',
  save: 'Save',
}

export interface ProfileAvatarSettingsProps {
  /** Alternative text of the picture; its first letter stands in when there is none. */
  displayName: string
  /** The stored picture. */
  avatarUrl?: string | null
  /** The stored picture is the user's own, so it can be removed. */
  hasCustomAvatar?: boolean
  /** Changes when the stored profile does; with `avatarUrl` it drops the unsaved draft. */
  revision?: unknown
  isLoading?: boolean
  isSaving?: boolean
  /** A failed save, shown under the control. */
  error?: string | null
  /** Why a picked file is refused, or null to take it. */
  validateFile?: (file: File) => string | null
  onSave: (change: ProfileAvatarChange) => Promise<void> | void
  onCancel?: () => void
  /** False draws no Save and Cancel, for a parent that owns saving. */
  showActions?: boolean
  /** `avatar` is the picture alone, clicked to upload. */
  variant?: 'panel' | 'avatar'
  /** Saves at once after a pick or a removal. */
  autoSave?: boolean
  accept?: string
  testIdPrefix?: string
  labels?: Partial<ProfileAvatarSettingsLabels>
}

/** A profile picture with a drop zone, a removal button and an unsaved draft. Uploading and storing stay in the app. */
export function ProfileAvatarSettings({
  displayName,
  avatarUrl = null,
  hasCustomAvatar = false,
  revision,
  isLoading = false,
  isSaving = false,
  error = null,
  validateFile,
  onSave,
  onCancel,
  showActions = true,
  variant = 'panel',
  autoSave = false,
  accept = 'image/jpeg,image/png,image/webp,image/gif',
  testIdPrefix = 'profile-avatar-settings',
  labels,
}: ProfileAvatarSettingsProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null)
  const [removeAvatar, setRemoveAvatar] = useState(false)
  const [fileError, setFileError] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const hintId = `${testIdPrefix}-avatar-hint`
  const uploadLabel = selectedFile || (!removeAvatar && hasCustomAvatar) ? text.replace : text.upload

  useEffect(() => {
    setSelectedFile(null)
    setRemoveAvatar(false)
    setFileError(null)
    setIsDragging(false)
    setLocalPreviewUrl((current) => {
      if (current) URL.revokeObjectURL(current)
      return null
    })
  }, [avatarUrl, revision])

  useEffect(
    () => () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl)
    },
    [localPreviewUrl],
  )

  const previewUrl = localPreviewUrl ?? (removeAvatar ? null : avatarUrl)
  const canSave = !isLoading && !isSaving && !fileError && (Boolean(selectedFile) || removeAvatar)
  const canClear = Boolean(selectedFile || hasCustomAvatar || removeAvatar)

  const resetDraft = (remove = false) => {
    if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl)
    setLocalPreviewUrl(null)
    setSelectedFile(null)
    setRemoveAvatar(remove)
    setFileError(null)
    setIsDragging(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const applyFile = (file: File) => {
    const refusal = validateFile?.(file)
    if (refusal) {
      setFileError(refusal)
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl)
    setSelectedFile(file)
    setLocalPreviewUrl(URL.createObjectURL(file))
    setRemoveAvatar(false)
    setFileError(null)

    if (autoSave) void onSave({ removeAvatar: false, avatarFile: file })
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) applyFile(file)
  }

  const handleDragOver = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault()
    if (!isSaving) setIsDragging(true)
  }

  const handleDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault()
    setIsDragging(false)
    if (isSaving) return
    const file = event.dataTransfer.files?.[0]
    if (file) applyFile(file)
  }

  const handleClear = () => {
    const removeStored = hasCustomAvatar
    resetDraft(removeStored)
    if (autoSave && removeStored) void onSave({ removeAvatar: true, avatarFile: null })
  }

  const handleCancel = () => {
    resetDraft()
    onCancel?.()
  }

  const handleSave = async () => {
    if (!canSave) return
    await onSave({ removeAvatar, avatarFile: selectedFile })
    resetDraft()
  }

  const uploadButton = (
    <button
      type="button"
      className={cn(
        'group relative flex items-center justify-center border border-dashed border-border/80 bg-background/80 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70',
        variant === 'avatar' ? 'h-20 w-20 rounded-[1.75rem]' : 'mx-0 h-28 w-28 rounded-[2rem]',
        isDragging && 'scale-[1.02] border-primary bg-primary/10',
      )}
      aria-label={uploadLabel}
      aria-describedby={hintId}
      onClick={() => fileInputRef.current?.click()}
      onDragOver={handleDragOver}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      disabled={isSaving}
      data-testid={`${testIdPrefix}-avatar-dropzone`}
    >
      <Avatar className={cn('shadow-md ring-1 ring-border/50', variant === 'avatar' ? 'h-20 w-20 rounded-[1.75rem]' : 'h-24 w-24 rounded-[1.75rem]')}>
        {previewUrl ? <AvatarImage src={previewUrl} alt={displayName} /> : null}
        <AvatarFallback className="rounded-[1.75rem] bg-gradient-to-br from-primary/20 to-muted text-2xl font-semibold">{displayName.slice(0, 1).toUpperCase()}</AvatarFallback>
      </Avatar>
      <span className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-1 rounded-full bg-background px-2 py-1 text-[0.6875rem] font-medium text-foreground opacity-0 shadow-sm ring-1 ring-border/60 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none">
        <ImagePlus className="h-3 w-3" aria-hidden="true" />
        {uploadLabel}
      </span>
    </button>
  )

  const fileInput = <input ref={fileInputRef} type="file" accept={accept} className="hidden" onChange={handleFileChange} data-testid={`${testIdPrefix}-file-input`} />

  const errorBox = (message: string, testId: string) => (
    <div className="rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm text-destructive" data-testid={testId}>
      {message}
    </div>
  )

  const feedback = (
    <>
      {fileError ? errorBox(fileError, `${testIdPrefix}-file-error`) : null}
      {error ? errorBox(error, `${testIdPrefix}-error`) : null}
    </>
  )

  if (variant === 'avatar') {
    return (
      <div className="space-y-2" data-testid={testIdPrefix}>
        <div className="relative w-fit">
          {uploadButton}
          {canClear ? (
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="absolute -right-2 -top-2 h-7 w-7 rounded-full border border-border/70 bg-background/95 text-muted-foreground shadow-sm hover:text-destructive"
              onClick={handleClear}
              disabled={isSaving}
              data-testid={`${testIdPrefix}-clear-avatar`}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">{text.clear}</span>
            </Button>
          ) : null}
        </div>
        <p id={hintId} className="sr-only">
          {text.hint}
        </p>
        {fileInput}
        {feedback}
      </div>
    )
  }

  return (
    <div className="space-y-4" data-testid={testIdPrefix}>
      <div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm">
        <div className="relative p-5">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-br from-primary/15 via-primary/5 to-transparent" />

          <div className="relative grid gap-4 grid-cols-[7rem_1fr] items-center">
            {uploadButton}

            <div className="min-w-0 space-y-4">
              <div className="space-y-1">
                <div className="text-sm font-semibold">{text.title}</div>
                <p id={hintId} className="text-xs leading-relaxed text-muted-foreground">
                  {text.hint}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="-ml-2 text-muted-foreground hover:text-destructive"
                  onClick={handleClear}
                  disabled={isSaving || !canClear}
                  data-testid={`${testIdPrefix}-clear-avatar`}
                >
                  <Trash2 className="h-4 w-4" />
                  {text.clear}
                </Button>
              </div>

              {selectedFile ? (
                <div className="inline-flex max-w-full items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary-text">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                  <span className="truncate">{selectedFile.name}</span>
                </div>
              ) : null}

              {fileInput}
            </div>
          </div>
        </div>
      </div>

      {feedback}

      {showActions ? (
        <div className="sticky bottom-0 -mx-1 flex flex-wrap justify-end gap-2 bg-background px-1 py-2">
          <Button type="button" variant="outline" onClick={handleCancel} disabled={isSaving} data-testid={`${testIdPrefix}-cancel`}>
            {text.cancel}
          </Button>
          <Button type="button" onClick={() => void handleSave()} disabled={!canSave} data-testid={`${testIdPrefix}-save`}>
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {text.save}
          </Button>
        </div>
      ) : null}
    </div>
  )
}
