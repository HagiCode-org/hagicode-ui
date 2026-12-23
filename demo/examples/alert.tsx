import { Alert, AlertDescription, AlertTitle } from '@hagicode/ui/alert'
import { InfoIcon, TriangleAlertIcon } from 'lucide-react'

export default function Example() {
  return (
    <div className="flex flex-col gap-3">
      <Alert>
        <InfoIcon />
        <AlertTitle>Update available</AlertTitle>
        <AlertDescription>Restart to use the new version.</AlertDescription>
      </Alert>
      <Alert variant="destructive">
        <TriangleAlertIcon />
        <AlertTitle>Connection lost</AlertTitle>
        <AlertDescription>Check the server address.</AlertDescription>
      </Alert>
    </div>
  )
}
