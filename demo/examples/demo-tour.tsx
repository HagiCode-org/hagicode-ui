import { useEffect } from 'react'
import '@hagicode/ui/demo-tour.css'
import { DemoTourBrowser, type DemoTour, type DemoTourCatalog, type DemoTourLevel } from '@hagicode/ui/demo-tour'
import { Bot, FileDiff, GitBranch, MessageSquare, Repeat, Send, SquareKanban } from 'lucide-react'

// A demo passes `tours` and `catalogs` to `createDemoTours`, whose `open()` shows this list in a dialog.
const catalogs: DemoTourCatalog[] = [
  { id: 'sessions', title: 'Sessions', icon: MessageSquare },
  { id: 'git', title: 'Git', icon: GitBranch },
  { id: 'automation', title: 'Automation', icon: Repeat },
]

const tour = (id: string, catalog: string, level: DemoTourLevel, tags: string[], title: string, summary: string, icon?: DemoTour['icon']): DemoTour => ({
  id,
  catalog,
  level,
  tags,
  title,
  summary,
  icon,
  steps: [
    { target: 'first', title, body: summary },
    { target: 'second', title, body: summary },
  ],
})

const tours: DemoTour[] = [
  tour('send-message', 'sessions', 'beginner', ['agent'], 'Send a message', 'Ask for a change and watch the reply arrive', Send),
  tour('board', 'sessions', 'beginner', ['board'], 'Read the session board', 'See what every agent is doing', SquareKanban),
  tour('create-agent', 'sessions', 'basic', ['agent'], 'Create an agent', 'Pick a model and give it a role', Bot),
  tour('review-changes', 'git', 'basic', ['diff'], 'Review changes', 'Read the diff before it is committed', FileDiff),
  tour('commit', 'git', 'basic', ['diff', 'agent'], 'Commit with an agent', 'Let it write the message'),
  tour('sync-repos', 'git', 'advanced', ['repositories'], 'Sync several repositories', 'Pull and push them in one go'),
  tour('cadence', 'automation', 'advanced', ['schedule', 'agent'], 'Run a job on a schedule', 'Start an agent every night'),
]

export default function Example() {
  // The example has no tour to run, so its links stay on the page.
  useEffect(() => {
    const stay = (event: Event) => {
      if ((event.target as Element).closest('[data-slot="demo-tour-list"] a')) event.preventDefault()
    }
    window.addEventListener('click', stay, true)
    return () => window.removeEventListener('click', stay, true)
  }, [])

  return <DemoTourBrowser className="h-[28rem] w-full" tours={tours} catalogs={catalogs} labels={{ stepCount: '{{total}} steps' }} />
}
