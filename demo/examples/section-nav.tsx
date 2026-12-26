import { useRef } from 'react'
import { SectionNav } from '@hagicode/ui/section-nav'

const SECTIONS = [
  { id: 'nav-demo-overview', label: 'Overview' },
  { id: 'nav-demo-activity', label: 'Activity' },
  { id: 'nav-demo-costs', label: 'Costs' },
]

export default function Example() {
  const scrollRef = useRef<HTMLDivElement>(null)
  return (
    <div ref={scrollRef} className="h-56 w-full max-w-md overflow-y-auto rounded-lg border">
      <SectionNav items={SECTIONS} label="Report sections" scrollRootRef={scrollRef} />
      {SECTIONS.map((section) => (
        <section key={section.id} id={section.id} className="h-48 scroll-mt-14 px-4 py-3 text-sm">
          {section.label}
        </section>
      ))}
    </div>
  )
}
