import { Button } from '@hagicode/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from '@hagicode/ui/empty'
import { ArrowLeftIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { useEffect, useRef, type MouseEvent } from 'react'
import { CATEGORIES, ENTRIES, searchEntries, type Entry } from './catalog'
import { CodeBlock } from './code-block'
import { Example, exampleSource, libraryImports } from './examples'
import { useText } from './i18n'
import { toHash, type Route } from './route'

/** Previous and next inside the list the visitor came from; the whole catalog when the component is not in it. */
function neighbours(route: Route, current: Entry) {
  const filtered = searchEntries(route.query).filter((item) => !route.category || item.category === route.category)
  const list = filtered.includes(current) ? filtered : searchEntries('')
  const index = list.indexOf(current)
  return { previous: list[index - 1], next: list[index + 1] }
}

export function Detail({ route, replace }: { route: Route; replace: (next: Route) => void }) {
  const { lang, t } = useText()
  const item = ENTRIES.find((candidate) => candidate.id === route.id)
  const { previous, next } = item ? neighbours(route, item) : { previous: undefined, next: undefined }
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    // Leave the focus alone while the visitor is on a control, such as the next button or the search field.
    if (document.activeElement === document.body) heading.current?.focus({ preventScroll: true })
  }, [route.id])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      // Arrow keys belong to whatever has the focus, including the preview's own controls.
      if (document.activeElement !== document.body && document.activeElement !== heading.current) return
      const target = event.key === 'ArrowLeft' ? previous : event.key === 'ArrowRight' ? next : undefined
      if (target) replace({ ...route, id: target.id })
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const galleryHash = toHash({ ...route, id: null })

  if (!item) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10">
        <Empty variant="panel" className="py-12">
          <EmptyHeader>
            <EmptyTitle>{t.notFoundTitle}</EmptyTitle>
            <EmptyDescription>{t.notFoundText(route.id ?? '')}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button size="sm" asChild>
              <a href={galleryHash}>{t.back}</a>
            </Button>
          </EmptyContent>
        </Empty>
      </main>
    )
  }

  const category = CATEGORIES.find((candidate) => candidate.id === item.category)!
  // Stepping through components replaces the history entry, so one Back returns to the gallery.
  const step = (target: Entry) => (event: MouseEvent) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    replace({ ...route, id: target.id })
  }
  const imports = libraryImports(item.id)

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-4 md:py-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="ghost" size="sm" asChild>
          <a href={galleryHash}>
            <ArrowLeftIcon />
            {t.back}
          </a>
        </Button>
        <div className="ml-auto flex gap-1">
          {([
            [previous, t.previous, true],
            [next, t.next, false],
          ] as const).map(([target, label, back]) =>
            target ? (
              <Button key={label} variant="outline" size="sm" asChild>
                <a href={toHash({ ...route, id: target.id })} onClick={step(target)} aria-label={`${label}: ${target.name.en}`}>
                  {back && <ChevronLeftIcon />}
                  <span className="max-w-32 truncate">{target.name.en}</span>
                  {!back && <ChevronRightIcon />}
                </a>
              </Button>
            ) : null,
          )}
        </div>
      </div>

      <header className="flex flex-col gap-2">
        <h1 ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none">
          {item.name.en}
          {lang === 'zh' && item.name.zh !== item.name.en && <span className="ml-3 text-lg font-normal text-muted-foreground">{item.name.zh}</span>}
        </h1>
        <p className="max-w-prose text-muted-foreground">{item.summary[lang]}</p>
        <a
          href={toHash({ id: null, query: '', category: category.id })}
          className="w-fit text-sm text-primary-text underline-offset-4 hover:underline"
        >
          {category.name[lang]}
        </a>
      </header>

      <section aria-label={t.preview} className="flex min-h-64 flex-col justify-center rounded-xl bg-card p-4 text-card-foreground ring-1 ring-foreground/10 sm:p-6">
        {/* Keyed so that a component's state does not carry over to the next one. */}
        <Example key={item.id} id={item.id} />
      </section>

      {imports && (
        <section className="flex min-w-0 flex-col gap-2">
          <h2 className="text-base font-semibold">{t.imports}</h2>
          <CodeBlock key={item.id} code={imports} />
        </section>
      )}

      <section className="flex min-w-0 flex-col gap-2">
        <h2 className="text-base font-semibold">{t.code}</h2>
        <CodeBlock key={item.id} code={exampleSource(item.id)} />
      </section>
    </main>
  )
}
