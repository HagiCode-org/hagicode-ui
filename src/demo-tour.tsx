// The guided tours of the web demos: a named flow that driver.js narrates while the page is worked for the visitor.
// The flows and their texts are the demo's own.
import { useEffect, useRef } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { driver, type DriveStep } from 'driver.js'
import { Button } from './button.js'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './dialog.js'

/**
 * Done for the visitor when they move on from the step. `shortcut` sends the primary chord (Ctrl, or ⌘ on macOS) with
 * the key `code`, such as `KeyK`, to the page: the way a keyboard shortcut of the app is reached.
 */
export type DemoTourAction = { type: 'press' } | { type: 'fill'; value: string } | { type: 'shortcut'; code: string }

export interface DemoTourStep {
  /** The `data-tour` value of the element the step is about, the control itself when it is pressed. The first visible one is taken. */
  target: string
  title: string
  body: string
  /** Without it the step only explains. */
  act?: DemoTourAction
}

export interface DemoTour {
  /** The name in the link. Once a link is published it keeps naming the same tour. */
  id: string
  title: string
  summary: string
  /** Puts the demo in the state the tour starts from. Called before the app loads. */
  prepare?: () => void
  steps: readonly DemoTourStep[]
}

export interface DemoTourLabels {
  /** Heading of the list of tours. */
  heading: string
  next: string
  done: string
  /** Accessible name of the buttons that leave a tour and close the list. */
  close: string
  /** The size of a tour in the list, with `{{total}}` standing for the number. */
  stepCount: string
}

export interface DemoToursOptions {
  /** Read on every use, so the texts follow the app's language. */
  tours: () => readonly DemoTour[]
  labels: () => DemoTourLabels
  /**
   * For a demo with a boot screen: a selector that matches once the page can be seen. A tour begins when it does, and
   * fails when it never does. Without it the tour begins at once.
   */
  readySelector?: string
  /** The element of a step never showed, or could not be worked: the tour has ended there. */
  onFail?: (tour: DemoTour, step: DemoTourStep) => void
}

export interface DemoTours {
  /** Shows the list of tours. */
  open: () => void
  /** Runs the tour the address names, if any. Call it once the app is mounting. */
  start: () => void
}

const PARAM = 'tour'
// The app may still be loading at the first step; a later one only waits for the action before it.
const FIRST_WAIT_MS = 30_000
const STEP_WAIT_MS = 10_000

/** The link that starts a tour. It loads the demo afresh, so every run begins in the same state. */
export function demoTourHref(id: string): string {
  return `/?${new URLSearchParams({ [PARAM]: id })}`
}

export interface DemoTourListProps {
  tours: readonly DemoTour[]
  stepCount: string
}

/** The tours as links, one row each. */
export function DemoTourList({ tours, stepCount }: DemoTourListProps) {
  const list = useRef<HTMLUListElement>(null)
  // A tour starts from a load. An app that routes its own links would take the click and only change the address, so
  // the click stops at `window`, which hears it before any listener of the app's on `document`.
  useEffect(() => {
    const keep = (event: Event) => {
      if (list.current?.contains(event.target as Node)) event.stopPropagation()
    }
    window.addEventListener('click', keep, true)
    return () => window.removeEventListener('click', keep, true)
  }, [])

  return (
    <ul ref={list} data-slot="demo-tour-list" className="m-0 flex list-none flex-col gap-2 overflow-y-auto p-0">
      {tours.map((tour) => (
        <li key={tour.id}>
          <Button asChild variant="outline" className="h-auto w-full flex-col items-start gap-0.5 px-3 py-2.5 text-left whitespace-normal">
            <a href={demoTourHref(tour.id)}>
              <span className="text-sm font-semibold">{tour.title}</span>
              <span className="text-[0.8125rem] leading-5 font-normal text-muted-foreground">{tour.summary}</span>
              <span className="text-xs font-normal text-muted-foreground">{stepCount.replace('{{total}}', String(tour.steps.length))}</span>
            </a>
          </Button>
        </li>
      ))}
    </ul>
  )
}

const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`)

const findTarget = (name: string) =>
  Array.from(document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`)).find((element) => element.getClientRects().length > 0)

/** Sets the value the way typing does, so a controlled React field takes it. */
function fill(element: HTMLElement, value: string): boolean {
  // A composer keeps a hidden file input beside its text field.
  const selector = 'textarea, input:not([type="file"], [type="hidden"], [type="checkbox"], [type="radio"])'
  const field = element.matches(selector) ? element : element.querySelector(selector)
  if (!field) return false
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value')!.set!.call(field, value)
  field.dispatchEvent(new Event('input', { bubbles: true }))
  return true
}

/** A whole press: Radix opens its menus on `pointerdown` and switches tabs on `mousedown`, which `click()` skips. */
function press(control: HTMLElement): boolean {
  if (control.matches(':disabled, [aria-disabled="true"]')) return false
  const init = { bubbles: true, cancelable: true, button: 0 }
  control.dispatchEvent(new PointerEvent('pointerdown', { ...init, pointerType: 'mouse' }))
  control.dispatchEvent(new MouseEvent('mousedown', init))
  control.dispatchEvent(new PointerEvent('pointerup', { ...init, pointerType: 'mouse' }))
  control.dispatchEvent(new MouseEvent('mouseup', init))
  control.click()
  return true
}

/** Sends the primary chord with a key code to the page, as the visitor's keyboard would. The app listens on `document`. */
function shortcut(code: string): boolean {
  const mac = /Mac|iPhone|iPad|iPod/.test(navigator.platform)
  const key = code.startsWith('Key') ? code.slice(3).toLowerCase() : code
  document.body.dispatchEvent(new KeyboardEvent('keydown', { key, code, ctrlKey: !mac, metaKey: mac, bubbles: true, cancelable: true }))
  return true
}

const stopPropagation = (event: Event) => event.stopPropagation()

/** Calls `ready` once the page has an element the selector matches, or `never` when the time runs out first. */
function whenMatches(selector: string, ready: () => void, never: () => void) {
  if (document.querySelector(selector)) return ready()
  const observer = new MutationObserver(() => {
    if (!document.querySelector(selector)) return
    observer.disconnect()
    clearTimeout(timer)
    ready()
  })
  const timer = setTimeout(() => {
    observer.disconnect()
    never()
  }, FIRST_WAIT_MS)
  observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true })
}

/** Whether a box around the element scrolls, or could be scrolled, sideways and is too narrow to show all of it. */
function isWiderThanView(element: Element): boolean {
  const { width } = element.getBoundingClientRect()
  for (let box = element.parentElement; box; box = box.parentElement) {
    if (box.scrollWidth <= box.clientWidth || width <= box.clientWidth) continue
    if (box === document.documentElement || getComputedStyle(box).overflowX !== 'visible') return true
  }
  return false
}

/** Takes the tour's name out of the address, so a reload does not run it again. */
function forget() {
  const url = new URL(window.location.href)
  if (!url.searchParams.has(PARAM)) return
  url.searchParams.delete(PARAM)
  window.history.replaceState(window.history.state, '', url)
}

function run(tour: DemoTour, labels: DemoTourLabels, onFail: DemoToursOptions['onFail']) {
  let acted = -1

  const fail = (step: DemoTourStep) => {
    tourDriver.destroy()
    onFail?.(tour, step)
  }

  const next = (index: number) => {
    // A second click while the next element is still awaited must not repeat the action.
    if (index <= acted) return
    acted = index
    const step = tour.steps[index]!
    if (step.act) {
      const element = findTarget(step.target)
      const done = step.act.type === 'shortcut' ? shortcut(step.act.code) : element && (step.act.type === 'fill' ? fill(element, step.act.value) : press(element))
      if (!done) return fail(step)
    }
    tourDriver.moveNext()
  }

  const steps: DriveStep[] = tour.steps.map((step, index) => ({
    element: () => findTarget(step.target) as Element,
    waitForElement: index === 0 ? FIRST_WAIT_MS : STEP_WAIT_MS,
    popover: { title: escapeHtml(step.title), description: escapeHtml(step.body), onNextClick: () => next(index) },
    // driver.js centres what it scrolls to, which hides where a too wide element starts: a line of code, a table row.
    // Read by driver.js after this call and before it scrolls.
    onHighlightStarted: (element, driveStep) => {
      if (element) driveStep.scrollIntoView = isWiderThanView(element) ? { inline: 'start' } : undefined
    },
  }))

  const tourDriver = driver({
    steps,
    popoverClass: 'hagi-demo-tour',
    showProgress: true,
    progressText: '{{current}} / {{total}}',
    nextBtnText: escapeHtml(labels.next),
    doneBtnText: escapeHtml(labels.done),
    // No way back: what a step did cannot be undone.
    showButtons: ['next', 'close'],
    closeBtnLabel: labels.close,
    onPrevClick: () => {},
    disableActiveInteraction: true,
    // A stray click beside the popover must not end the tour.
    overlayClickBehavior: () => {},
    onPopoverRender: ({ wrapper }) => {
      // A dialog of the app closes on a press or focus outside itself. The popover is not part of the page.
      wrapper.setAttribute('data-hagicode-floating-layer', '')
      wrapper.addEventListener('pointerdown', stopPropagation)
      wrapper.addEventListener('focusin', stopPropagation)
    },
    onElementMissing: (_, __, { cause, index }) => {
      // A target that goes away later is usually the step's own action at work.
      if (cause === 'timeout') fail(tour.steps[index ?? 0]!)
    },
    onDestroyed: forget,
  })
  tourDriver.drive()
}

/**
 * The guided tours of a demo. A tour starts from a link (`?tour=<id>`), which `open()` also leads to. Call this before
 * the app is imported: it reads the address and runs the named tour's `prepare`.
 */
export function createDemoTours({ tours, labels, readySelector, onFail }: DemoToursOptions): DemoTours {
  // Read now: the app's router may rewrite the address while it loads.
  let requested = new URL(window.location.href).searchParams.get(PARAM)
  const find = () => tours().find((tour) => tour.id === requested)
  find()?.prepare?.()

  let root: Root | undefined
  const render = (open: boolean) => {
    if (!root) {
      const host = document.createElement('div')
      host.style.display = 'contents'
      document.body.append(host)
      root = createRoot(host)
    }
    const text = labels()
    root.render(
      <Dialog open={open} onOpenChange={render}>
        <DialogContent closeLabel={text.close} className="flex flex-col" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>{text.heading}</DialogTitle>
          </DialogHeader>
          <DemoTourList tours={tours()} stepCount={text.stepCount} />
        </DialogContent>
      </Dialog>,
    )
  }

  return {
    open: () => render(true),
    start: () => {
      if (requested === null) return
      const tour = find()
      requested = null
      if (!tour) return forget()
      const begin = () => run(tour, labels(), onFail)
      if (!readySelector) return begin()
      whenMatches(readySelector, begin, () => {
        forget()
        onFail?.(tour, tour.steps[0]!)
      })
    },
  }
}
