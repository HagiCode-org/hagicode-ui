import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { UI_TEXT_EN } from './ui-text-en.js'

/** The shape of an i18next `t`, so an app can pass its own translator straight in. */
export type UiTranslate = (key: string, values?: Record<string, unknown>) => string

function lookup(key: string, values?: Record<string, unknown>): string {
  const count = values?.count
  const plural = typeof count === 'number' ? UI_TEXT_EN[`${key}_${count === 1 ? 'one' : 'other'}`] : undefined
  const template = plural ?? UI_TEXT_EN[key] ?? key
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, name: string) => (values && name in values ? String(values[name]) : match))
}

interface UiTextValue {
  t: UiTranslate
  locale?: string
}

const UiTextContext = createContext<UiTextValue>({ t: lookup })

/**
 * Supplies the text of the Markdown and agent components. Without it they read English. `t` receives the keys listed
 * in `ui-text-en`; `locale` formats numbers where a component formats them.
 */
export function UiTextProvider({ t, locale, children }: { t: UiTranslate; locale?: string; children: ReactNode }) {
  const value = useMemo(() => ({ t, locale }), [t, locale])
  return <UiTextContext.Provider value={value}>{children}</UiTextContext.Provider>
}

export function useUiText(): UiTranslate {
  return useContext(UiTextContext).t
}

export function useUiLocale(): string | undefined {
  return useContext(UiTextContext).locale
}
