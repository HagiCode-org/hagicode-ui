import { Tabs, TabsContent, TabsList, TabsTrigger } from '@hagicode/ui/tabs'

const TABS = ['Overview', 'Activity', 'Settings']

export default function TabsExample() {
  return (
    <div className="flex flex-col gap-6">
      {(['default', 'line'] as const).map((variant) => (
        <Tabs key={variant} defaultValue="Overview">
          <TabsList variant={variant}>
            {TABS.map((tab) => (
              <TabsTrigger key={tab} value={tab}>
                {tab}
              </TabsTrigger>
            ))}
          </TabsList>
          {TABS.map((tab) => (
            <TabsContent key={tab} value={tab}>
              {tab} panel
            </TabsContent>
          ))}
        </Tabs>
      ))}
      <Tabs defaultValue="Overview" orientation="vertical">
        <TabsList>
          {TABS.map((tab) => (
            <TabsTrigger key={tab} value={tab}>
              {tab}
            </TabsTrigger>
          ))}
        </TabsList>
        {TABS.map((tab) => (
          <TabsContent key={tab} value={tab}>
            {tab} panel, vertical list
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
