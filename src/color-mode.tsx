import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react'

export type ColorMode = 'light' | 'dark'

const ColorModeContext = createContext<ColorMode | null>(null)

/** Tells components that draw their own colours (code, diagrams) which mode the app is in. */
export function ColorModeProvider({ mode, children }: { mode: ColorMode; children: ReactNode }) {
  return <ColorModeContext.Provider value={mode}>{children}</ColorModeContext.Provider>
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  return () => observer.disconnect()
}

const readDocumentMode = (): ColorMode => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')

/** The provider's mode; without a provider, the `.dark` class on `<html>`, which the tokens in theme.css use too. */
export function useColorMode(): ColorMode {
  const provided = useContext(ColorModeContext)
  const documentMode = useSyncExternalStore(subscribe, readDocumentMode, () => 'light' as const)
  return provided ?? documentMode
}
