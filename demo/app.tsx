import { Button } from '@hagicode/ui/button'
import { Kbd } from '@hagicode/ui/kbd'
import { SearchInput } from '@hagicode/ui/search-input'
import { MoonIcon, SunIcon, XIcon } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { bestMatch, ENTRIES, searchEntries, type Lang } from './catalog'
import { Detail } from './detail'
import { Gallery } from './gallery'
import { initialLang, LangContext, LANGUAGE_KEY, useText } from './i18n'
import { toHash, useRoute, type Route } from './route'

const BRANDS = ['green', 'blue', 'violet'] as const
// The swatch of each preset in `styles.css`, shown whichever one is active.
const SWATCHES = { green: 'oklch(0.59 0.2 131.684)', blue: 'oklch(0.55 0.19 260)', violet: 'oklch(0.54 0.22 300)' }
const REPOSITORY = 'https://github.com/HagiCode-org/hagicode-ui'

function Header({ route, replace, onLang }: { route: Route; replace: (next: Route) => void; onLang: (lang: Lang) => void }) {
  const { lang, t } = useText()
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const [brand, setBrand] = useState<(typeof BRANDS)[number]>('green')
  const search = useRef<HTMLInputElement>(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])
  useEffect(() => {
    document.documentElement.dataset.brand = brand
  }, [brand])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]')) return
      event.preventDefault()
      search.current?.focus()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const toggleTheme = () => {
    localStorage.setItem('hagicode-ui-theme', dark ? 'light' : 'dark')
    setDark(!dark)
  }

  // Searching from a component page shows the gallery, where the results are.
  const setQuery = (query: string) => replace({ id: null, query, category: route.id ? null : route.category })

  const onSearchKeyDown = (event: ReactKeyboardEvent) => {
    // Enter that confirms an input method candidate is not a submit.
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Escape' && route.query) {
      event.preventDefault()
      setQuery('')
    }
    if (event.key === 'Enter' && route.query) {
      const shown = searchEntries(route.query).filter((item) => !route.category || item.category === route.category)
      const match = bestMatch(route.query, shown)
      if (match) {
        search.current?.blur()
        location.hash = toHash({ ...route, id: match.id })
      }
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-2 gap-y-2 px-4 py-2 sm:gap-x-4">
        <a href="#/" className="font-semibold whitespace-nowrap md:w-52">
          HagiCode UI
        </a>
        <SearchInput
          ref={search}
          type="search"
          className="order-last w-full sm:order-none sm:w-auto sm:max-w-md sm:flex-1"
          inputClassName="h-10 sm:h-9 [&::-webkit-search-cancel-button]:hidden"
          value={route.query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onSearchKeyDown}
          placeholder={t.searchPlaceholder}
          aria-label={t.searchLabel}
          aria-keyshortcuts="/"
          autoComplete="off"
          spellCheck={false}
          endAdornment={
            route.query ? (
              <Button variant="ghost" size="icon-sm" onClick={() => (setQuery(''), search.current?.focus())} aria-label={t.clearSearch}>
                <XIcon />
              </Button>
            ) : (
              <Kbd className="mr-1.5 hidden sm:inline-flex">/</Kbd>
            )
          }
        />
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <Button variant="ghost" size="sm" onClick={() => onLang(lang === 'zh' ? 'en' : 'zh')} aria-label={`${t.language}: ${lang === 'zh' ? 'English' : '中文'}`}>
            <span lang={lang === 'zh' ? 'en' : 'zh-CN'}>{lang === 'zh' ? 'EN' : '中文'}</span>
          </Button>
          <div className="flex" role="group" aria-label={t.brand}>
            {BRANDS.map((name) => (
              <Button key={name} variant="ghost" size="icon-sm" aria-label={t.brands[name]} title={t.brands[name]} aria-pressed={brand === name} onClick={() => setBrand(name)}>
                <span
                  className={`size-3.5 rounded-full ${brand === name ? 'ring-2 ring-foreground ring-offset-2 ring-offset-background' : ''}`}
                  style={{ background: SWATCHES[name] }}
                />
              </Button>
            ))}
          </div>
          <Button variant="outline" size="icon-sm" onClick={toggleTheme} aria-label={dark ? t.toLight : t.toDark}>
            {dark ? <SunIcon /> : <MoonIcon />}
          </Button>
          <Button variant="link" size="sm" className="px-1 sm:px-3" asChild>
            <a href={REPOSITORY}>GitHub</a>
          </Button>
        </div>
      </div>
    </header>
  )
}

export function App() {
  const { route, replace } = useRoute()
  const [lang, setLang] = useState(initialLang)

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
  }, [lang])
  useEffect(() => {
    const item = ENTRIES.find((candidate) => candidate.id === route.id)
    document.title = item ? `${item.name.en} · HagiCode UI` : 'HagiCode UI'
  }, [route.id])

  const changeLang = (next: Lang) => {
    localStorage.setItem(LANGUAGE_KEY, next)
    setLang(next)
  }

  return (
    <LangContext.Provider value={lang}>
      <Header route={route} replace={replace} onLang={changeLang} />
      {route.id ? <Detail route={route} replace={replace} /> : <Gallery route={route} replace={replace} />}
    </LangContext.Provider>
  )
}
