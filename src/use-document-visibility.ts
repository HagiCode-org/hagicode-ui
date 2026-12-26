import { useEffect, useState } from 'react'

const getIsDocumentVisible = () => {
  if (typeof document === 'undefined') {
    return true
  }

  return !document.hidden
}

/** False while the page is hidden (another tab, a minimised window), so timers and animations can rest. True on the server. */
export function useDocumentVisibility() {
  const [isDocumentVisible, setIsDocumentVisible] = useState(getIsDocumentVisible)

  useEffect(() => {
    if (typeof document === 'undefined') {
      return undefined
    }

    const handleVisibilityChange = () => {
      setIsDocumentVisible(!document.hidden)
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  return isDocumentVisible
}
