import { Button } from '@hagicode/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@hagicode/ui/card'

export default function CardExample() {
  return (
    <div className="grid items-start gap-4 sm:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Repository</CardTitle>
          <CardDescription>Last synced 5 minutes ago</CardDescription>
          <CardAction>
            <Button variant="ghost" size="sm">
              Edit
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>Two branches are ahead of the remote.</CardContent>
        <CardFooter className="justify-end">
          <Button size="sm">Push</Button>
        </CardFooter>
      </Card>
      <Card size="sm">
        <CardHeader>
          <CardTitle>Small card</CardTitle>
          <CardDescription>Tighter spacing</CardDescription>
        </CardHeader>
        <CardContent>Use it in dense lists.</CardContent>
      </Card>
    </div>
  )
}
