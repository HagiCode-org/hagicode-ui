import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CATEGORIES, ENTRIES, type CategoryId } from './catalog'

// Hash routes, so the static host needs no rewrite rules: `#/?q=…&c=…` and `#/c/<id>?q=…&c=…`.

export interface Route {
  /** The component shown, or null for the gallery. */
  id: string | null
  query: string
  category: CategoryId | null
}

export function toHash({ id, query, category }: Route): string {
  const params = new URLSearchParams()
  if (query) params.set('q', query)
  if (category) params.set('c', category)
  const search = params.toString()
  return `#/${id ? `c/${encodeURIComponent(id)}` : ''}${search ? `?${search}` : ''}`
}

function parse(hash: string): Route {
  // Links from before the gallery were `#<id>`.
  const legacy = hash.slice(1)
  if (ENTRIES.some((item) => item.id === legacy)) return { id: legacy, query: '', category: null }

  const [path = '', search = ''] = hash.replace(/^#\/?/, '').split('?')
  const params = new URLSearchParams(search)
  const category = CATEGORIES.find((item) => item.id === params.get('c'))?.id ?? null
  return { id: path.startsWith('c/') ? path.slice(2) : null, query: params.get('q') ?? '', category }
}

const filterKey = (route: Route) => toHash({ ...route, id: null })

export function useRoute() {
  const [route, setRoute] = useState(() => parse(location.hash))
  const current = useRef(route)
  // Where the gallery was left, so that coming back from a component lands on the same card.
  const gallery = useRef({ key: '', y: 0 })

  const apply = useCallback((next: Route) => {
    if (!current.current.id) gallery.current = { key: filterKey(current.current), y: window.scrollY }
    current.current = next
    setRoute(next)
  }, [])

  useEffect(() => {
    history.scrollRestoration = 'manual'
    const onHashChange = () => apply(parse(location.hash))
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [apply])

  useLayoutEffect(() => {
    const y = !route.id && gallery.current.key === filterKey(route) ? gallery.current.y : 0
    window.scrollTo(0, y)
    // A new filter starts at the top of its results.
  }, [route.id, route.category, route.query])

  /** Changes the route without adding a history entry. */
  const replace = useCallback(
    (next: Route) => {
      history.replaceState(null, '', toHash(next))
      apply(next)
    },
    [apply],
  )

  return { route, replace }
}
