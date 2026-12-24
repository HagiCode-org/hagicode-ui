import { Button } from '@hagicode/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@hagicode/ui/tabs'
import { CheckIcon, CopyIcon, MoonIcon, SunIcon } from 'lucide-react'
import { useEffect, useState, type ComponentType } from 'react'

const modules = import.meta.glob<ComponentType>('./examples/*.tsx', { eager: true, import: 'default' })
// The code shown is the file that renders the preview, so the two cannot drift apart.
const sources = import.meta.glob<string>('./examples/*.tsx', { eager: true, import: 'default', query: '?raw' })

const EXAMPLES = [
  ['button', 'Button', 'Six variants, text and icon sizes, including a 44px touch size.'],
  ['button-press-bloom', 'Press bloom', 'A ring that blooms out from any pressed button. Call installButtonPressBloom once.'],
  ['input', 'Input', 'Single-line field with invalid and disabled states.'],
  ['textarea', 'Textarea', 'Multi-line field that grows with its content.'],
  ['card', 'Card', 'Header, action, content and footer slots in two sizes.'],
  ['badge', 'Badge', 'Status labels, including validation colors.'],
  ['dialog', 'Dialog', 'Modal with header and footer. Pass closeLabel to translate it.'],
  ['sheet', 'Sheet', 'Side panel that opens from any edge.'],
  ['dropdown-menu', 'Dropdown menu', 'Items, checkbox and radio items, submenus and shortcuts.'],
  ['tooltip', 'Tooltip', 'Short hint on hover or focus.'],
  ['tabs', 'Tabs', 'Default and line lists, horizontal or vertical.'],
  ['select', 'Select', 'Listbox with groups and labels.'],
  ['popover', 'Popover', 'Floating panel anchored to a trigger.'],
  ['checkbox', 'Checkbox', 'Checked, indeterminate and disabled states.'],
  ['switch', 'Switch', 'On or off, in two sizes.'],
  ['radio-group', 'Radio group', 'One choice among several.'],
  ['label', 'Label', 'Field name bound to its control.'],
  ['alert', 'Alert', 'Inline message, default or destructive.'],
  ['alert-dialog', 'Alert dialog', 'Confirmation that needs an answer.'],
  ['collapsible', 'Collapsible', 'Content that opens and closes.'],
  ['scroll-area', 'Scroll area', 'Scrolling region with a styled bar.'],
  ['separator', 'Separator', 'Horizontal or vertical rule.'],
  ['progress', 'Progress', 'Determinate progress bar.'],
  ['drawer', 'Drawer', 'Draggable panel from any edge. Needs the optional vaul peer.'],
  ['search-input', 'Search input', 'Search field with a leading icon and an optional trailing control.'],
  ['inline-help-tooltip', 'Inline help', 'A help icon that explains the label next to it.'],
  ['empty', 'Empty', 'Empty state with title, text and action.'],
  ['skeleton', 'Skeleton', 'Placeholder while content loads.'],
  ['spinner', 'Spinner', 'Loading indicator. Pass label to translate it.'],
  ['native-select', 'Native select', 'The browser select, styled.'],
  ['kbd', 'Kbd', 'Keyboard keys.'],
  ['letter-avatar', 'Letter avatar', 'Initials derived from a name.'],
  ['standard-action-button', 'Action button', 'Toned button with icon and loading states.'],
  ['back-to-top-button', 'Back to top', 'Appears after scrolling a container. Pass label to translate it.'],
  ['image-lightbox', 'Image lightbox', 'Full screen viewer with zoom and paging. Pass labels to translate it.'],
  ['accordion', 'Accordion', 'Sections that open one at a time, with a morphing chevron.'],
  ['morph-icon', 'Morph icon', 'A glyph that morphs once when its state changes. Needs the optional morphicons peer.'],
  ['view-standby', 'View standby', 'Loading stage with its own entrance and exit.'],
  ['toaster', 'Toaster', 'Toasts with a tone rail and lifetime line. Needs the optional sonner peer.'],
  ['table', 'Table', 'Rows and columns that scroll sideways when narrow.'],
  ['avatar', 'Avatar', 'Image or fallback, with a badge and a group count.'],
  ['toggle-group', 'Toggle', 'A pressed button, alone or in a group.'],
  ['slider', 'Slider', 'One or more thumbs on a track.'],
  ['hover-card', 'Hover card', 'A preview that opens on hover.'],
  ['button-group', 'Button group', 'Buttons joined into one control.'],
  ['context-menu', 'Context menu', 'Actions on right click.'],
  ['disabled-tooltip-wrapper', 'Disabled reason', 'Keeps the reason a control is disabled reachable by keyboard.'],
  ['text-switch', 'Text switch', 'A switch that names its state in the thumb.'],
  ['combobox', 'Combobox', 'A filtered list behind an input. Needs the optional @base-ui/react peer.'],
  ['choice-rail', 'Choice rail', 'As many chips as fit, the whole list in a dropdown.'],
  ['responsive-overflow-actions', 'Overflow actions', 'Actions that fold into a menu when the row is narrow.'],
  ['hagi-panel', 'Panel', 'A titled section with actions.'],
  ['tab-panel-fixed', 'Tab panel', 'A fixed tab strip over content that fills the rest. Needs the optional framer-motion peer.'],
  ['settings-card', 'Settings card', 'Settings rows with a label, a hint and a control.'],
  ['confirm-dialog', 'Confirm dialog', 'A yes or no question with an optional don\'t-remind-again.'],
  ['rolling-number', 'Rolling number', 'A number that rolls to its new value without moving its neighbours. Needs the optional framer-motion peer.'],
  ['form', 'Form', 'react-hook-form fields with labels and errors. Needs the optional react-hook-form peer.'],
  ['field', 'Field', 'Label, control and description in one layout.'],
  ['input-otp', 'One-time code', 'A code in separate slots. Needs the optional input-otp peer.'],
  ['item', 'Item', 'A row with content and actions.'],
  ['breadcrumb', 'Breadcrumb', 'Where the page sits.'],
  ['pagination', 'Pagination', 'Previous, next and page links.'],
  ['menubar', 'Menubar', 'A row of menus.'],
  ['navigation-menu', 'Navigation menu', 'Site links with a panel.'],
  ['sidebar', 'Sidebar', 'A collapsible side panel. Ctrl or Cmd + B toggles it.'],
  ['resizable', 'Resizable', 'Panels with a drag handle. Needs the optional react-resizable-panels peer.'],
  ['trace', 'Trace', 'Lines of what an agent did, some collapsible.'],
  ['markdown', 'Markdown', 'GFM, CJK emphasis, alerts and highlighted code. Import markdown.css once.'],
  ['mermaid-diagram', 'Mermaid diagram', 'A themed diagram with an enlarged viewer. Needs the optional hagilight-mermaid peer and mermaid.css.'],
  ['agent-avatar', 'Agent avatar', 'The icon of an agent, with a queued or completed mark.'],
  ['thinking-block', 'Thinking block', 'A collapsed line of reasoning that opens to Markdown.'],
  ['tool-calls', 'Tool calls', 'One line per call, with its result and a detail dialog.'],
  ['agent-work-list', 'Agent work', 'The subagents and monitors a run is waiting on.'],
] as const

const BRANDS = ['green', 'blue', 'violet'] as const
const REPOSITORY = 'https://github.com/HagiCode-org/hagicode-ui'

const INSTALL = `@import 'tailwindcss';
@import 'tw-animate-css';
@import 'shadcn/tailwind.css';
@import '@hagicode/ui/theme.css';
@import '@hagicode/ui/tailwind.css';`

function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="relative min-w-0 rounded-lg bg-muted/50">
      <Button variant="ghost" size="icon-sm" className="absolute top-2 right-2" onClick={copy} aria-label={copied ? 'Copied' : 'Copy code'}>
        {copied ? <CheckIcon /> : <CopyIcon />}
      </Button>
      <pre className="overflow-x-auto p-4 pr-12 font-mono text-xs leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  )
}

export function App() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const [brand, setBrand] = useState<(typeof BRANDS)[number]>('green')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])
  useEffect(() => {
    document.documentElement.dataset.brand = brand
  }, [brand])

  const toggleTheme = () => {
    localStorage.setItem('hagicode-ui-theme', dark ? 'light' : 'dark')
    setDark(!dark)
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-1 px-4 py-2 sm:gap-2">
          <a href="#" className="mr-auto font-semibold">
            HagiCode UI
          </a>
          <div className="flex gap-0.5" role="group" aria-label="Brand color">
            {BRANDS.map((name) => (
              <Button key={name} size="xs" variant={brand === name ? 'secondary' : 'ghost'} aria-pressed={brand === name} onClick={() => setBrand(name)}>
                {name}
              </Button>
            ))}
          </div>
          <Button variant="outline" size="icon-sm" onClick={toggleTheme} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}>
            {dark ? <SunIcon /> : <MoonIcon />}
          </Button>
          <Button variant="link" size="sm" asChild>
            <a href={REPOSITORY}>GitHub</a>
          </Button>
        </div>
      </header>

      <div className="mx-auto flex max-w-5xl gap-8 px-4 py-8">
        <nav className="sticky top-20 hidden w-40 shrink-0 self-start md:block" aria-label="Components">
          <ul className="flex flex-col">
            {EXAMPLES.map(([id, name]) => (
              <li key={id}>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <a href={`#${id}`}>{name}</a>
                </Button>
              </li>
            ))}
          </ul>
        </nav>

        <main className="flex min-w-0 flex-1 flex-col gap-10">
          <section className="flex flex-col gap-3">
            <h1 className="text-2xl font-semibold">Design tokens and base React components</h1>
            <p className="max-w-prose text-muted-foreground">
              Live examples of <code className="font-mono text-foreground">@hagicode/ui</code>, built on Tailwind v4 and Radix. Add these imports to your stylesheet:
            </p>
            <CodeBlock code={INSTALL} />
          </section>

          {EXAMPLES.map(([id, name, summary]) => {
            const Example = modules[`./examples/${id}.tsx`]
            return (
              <section key={id} id={id} className="flex scroll-mt-20 flex-col gap-2">
                <h2 className="text-lg font-semibold">{name}</h2>
                <p className="text-sm text-muted-foreground">{summary}</p>
                <Tabs defaultValue="preview">
                  <TabsList variant="line">
                    <TabsTrigger value="preview">Preview</TabsTrigger>
                    <TabsTrigger value="code">Code</TabsTrigger>
                  </TabsList>
                  <TabsContent value="preview">
                    <div className="flex min-h-32 flex-col justify-center rounded-xl bg-card p-4 text-card-foreground ring-1 ring-foreground/10">
                      <Example />
                    </div>
                  </TabsContent>
                  <TabsContent value="code" className="min-w-0">
                    <CodeBlock code={sources[`./examples/${id}.tsx`].trim()} />
                  </TabsContent>
                </Tabs>
              </section>
            )
          })}
        </main>
      </div>
    </>
  )
}
