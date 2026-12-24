import type { ImageLightboxLabels } from './image-lightbox.js'
import { useUiText } from './ui-text.js'

/** The lightbox labels from the UI text. */
export function useImageLightboxLabels(): ImageLightboxLabels {
  const t = useUiText()
  return {
    title: t('common.imageLightbox.title'),
    description: t('common.imageLightbox.description'),
    position: (current, total) => t('common.imageLightbox.position', { current, total }),
    zoomIn: t('common.imageLightbox.zoomIn'),
    zoomOut: t('common.imageLightbox.zoomOut'),
    zoomFit: t('common.imageLightbox.zoomFit'),
    actualSize: t('common.imageLightbox.actualSize'),
    fit: t('common.imageLightbox.fit'),
    close: t('common.close'),
    loadFailed: t('common.imageLightbox.loadFailed'),
    previous: t('common.imageLightbox.previous'),
    next: t('common.imageLightbox.next'),
  }
}
