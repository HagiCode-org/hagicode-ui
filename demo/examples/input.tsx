import { Input } from '@hagicode/ui/input'

export default function InputExample() {
  return (
    <div className="flex max-w-sm flex-col gap-3">
      <label className="flex flex-col gap-1.5">
        Project name
        <Input placeholder="my-project" />
      </label>
      <label className="flex flex-col gap-1.5">
        Email
        <Input type="email" defaultValue="not-an-email" aria-invalid />
      </label>
      <Input disabled placeholder="Disabled" aria-label="Disabled field" />
    </div>
  )
}
