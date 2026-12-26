import { LoopGroupCard } from '@hagicode/ui/loop-group-card'

export default function Example() {
  return (
    <div className="w-full max-w-sm">
      <LoopGroupCard
        name="Keep the test suite green"
        attention="pending"
        roundLabel="Round 4"
        decisionsLabel="Decisions to answer: 2"
        facts={['Next round: 09:30']}
        projectName="Orbit Notes"
        time="5m"
        onOpen={() => {}}
        members={[
          { id: 'controller', title: 'Plan the next round', bucket: 'waiting', statusLabel: 'Waiting for reply', isController: true, onOpen: () => {} },
          { id: 'child', title: 'Fix the flaky upload test', bucket: 'completed', statusLabel: 'Completed', onOpen: () => {} },
        ]}
        moreLabel="2 more"
      />
    </div>
  )
}
