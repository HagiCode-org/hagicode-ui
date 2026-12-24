import { Button } from '@hagicode/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@hagicode/ui/collapsible'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from '@hagicode/ui/empty'
import { ChevronRightIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { CATEGORIES, searchEntries, type CategoryId, type Entry } from './catalog'
import { CodeBlock } from './code-block'
import { Example } from './examples'
import { useText } from './i18n'
import { toHash, type Route } from './route'

const INSTALL = `@import 'tailwindcss';
@import 'tw-animate-css';
@import 'shadcn/tailwind.css';
@import '@hagicode/ui/theme.css';
@import '@hagicode/ui/tailwind.css';`

/** A scaled, inert rendering of the example, mounted once the card comes near the viewport. */
function Thumbnail({ id }: { id: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([record]) => {
        if (!record.isIntersecting) return
        setNear(true)
        observer.disconnect()
      },
      { rootMargin: '400px' },
    )
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])

  return (
    // The transform below also makes this the containing block of anything an example pins with `position: fixed`.
    <div ref={ref} className="thumbnail relative h-40 overflow-hidden border-b border-foreground/10 bg-background/60" inert aria-hidden="true">
      <div className="absolute top-0 left-0 flex size-[133.34%] origin-top-left scale-75 flex-col justify-center-safe p-5">
        {near && <Example id={id} />}
      </div>
    </div>
  )
}

function Card({ item, route }: { item: Entry; route: Route }) {
  const { lang } = useText()

  return (
    <li className="group relative flex min-w-0 flex-col overflow-hidden rounded-xl bg-card text-card-foreground ring-1 ring-foreground/10 transition-shadow duration-200 hover:ring-2 hover:ring-primary has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring">
      <Thumbnail id={item.id} />
      <div className="flex flex-col gap-0.5 p-3">
        <h3 className="text-sm font-semibold">
          {/* Stretched over the card: the preview underneath holds buttons, which a link cannot contain. */}
          <a href={toHash({ ...route, id: item.id })} className="outline-none after:absolute after:inset-0">
            {item.name.en}
            {lang === 'zh' && item.name.zh !== item.name.en && <span className="ml-2 font-normal text-muted-foreground">{item.name.zh}</span>}
          </a>
        </h3>
        <p className="line-clamp-2 text-xs/relaxed text-muted-foreground">{item.summary[lang]}</p>
      </div>
    </li>
  )
}

export function Gallery({ route, replace }: { route: Route; replace: (next: Route) => void }) {
  const { lang, t } = useText()
  const matches = searchEntries(route.query)
  const shown = route.category ? matches.filter((item) => item.category === route.category) : matches
  const selected = CATEGORIES.find((category) => category.id === route.category)

  const filters: { id: CategoryId | null; name: string; count: number }[] = [
    { id: null, name: t.all, count: matches.length },
    ...CATEGORIES.map((category) => ({ id: category.id, name: category.name[lang], count: matches.filter((item) => item.category === category.id).length })),
  ]

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 md:flex-row md:gap-8 md:py-6">
      <nav className="min-w-0 md:sticky md:top-20 md:w-48 md:shrink-0 md:self-start" aria-label={t.categories}>
        <ul className="-mx-4 flex gap-1 overflow-x-auto px-4 py-1 md:mx-0 md:flex-col md:p-0">
          {filters.map(({ id, name, count }) => (
            <li key={id ?? 'all'} className="shrink-0">
              <Button
                variant={route.category === id ? 'secondary' : 'ghost'}
                size="sm"
                className="h-9 w-full justify-between gap-3 md:h-8"
                aria-pressed={route.category === id}
                disabled={count === 0 && route.category !== id}
                onClick={() => replace({ ...route, category: id })}
              >
                {name}
                <span className="text-xs tabular-nums opacity-70">{count}</span>
              </Button>
            </li>
          ))}
        </ul>
      </nav>

      <main className="flex min-w-0 flex-1 flex-col gap-8">
        <p className="sr-only" role="status">
          {t.results(shown.length)}
        </p>

        {!route.query && !route.category && (
          <Collapsible className="flex flex-col gap-2">
            <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
              <div className="flex flex-col gap-1">
                <h1 className="text-xl font-semibold text-balance">{t.title}</h1>
                <p className="text-sm text-muted-foreground">{t.intro}</p>
              </div>
              <CollapsibleTrigger asChild>
                <Button variant="outline" size="sm" className="group/install">
                  {t.install}
                  <ChevronRightIcon className="transition-transform group-data-[state=open]/install:rotate-90" />
                </Button>
              </CollapsibleTrigger>
            </div>
            <CollapsibleContent className="flex flex-col gap-2">
              <p className="text-sm text-muted-foreground">{t.installHint}</p>
              <CodeBlock code={INSTALL} />
            </CollapsibleContent>
          </Collapsible>
        )}

        {shown.length === 0 ? (
          <Empty variant="panel" className="flex-none py-12">
            <EmptyHeader>
              <EmptyTitle>{selected && matches.length > 0 ? t.emptyInCategory(route.query, selected.name[lang]) : t.emptyTitle(route.query)}</EmptyTitle>
              <EmptyDescription>{t.emptyText}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              {selected && matches.length > 0 ? (
                <Button size="sm" onClick={() => replace({ ...route, category: null })}>
                  {t.searchAll(matches.length)}
                </Button>
              ) : (
                <Button size="sm" onClick={() => replace({ ...route, query: '', category: null })}>
                  {t.clearSearch}
                </Button>
              )}
            </EmptyContent>
          </Empty>
        ) : (
          CATEGORIES.map((category) => {
            const items = shown.filter((item) => item.category === category.id)
            if (items.length === 0) return null
            return (
              <section key={category.id} aria-labelledby={`category-${category.id}`} className="flex flex-col gap-3">
                <h2 id={`category-${category.id}`} className="flex items-baseline gap-2 text-base font-semibold">
                  {category.name[lang]}
                  <span className="text-xs font-normal text-muted-foreground tabular-nums">{items.length}</span>
                </h2>
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(16rem,100%),1fr))] gap-3">
                  {items.map((item) => (
                    <Card key={item.id} item={item} route={route} />
                  ))}
                </ul>
              </section>
            )
          })
        )}
      </main>
    </div>
  )
}
