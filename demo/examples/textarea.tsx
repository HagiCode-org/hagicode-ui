import { Textarea } from '@hagicode/ui/textarea'

export default function TextareaExample() {
  return (
    <label className="flex max-w-md flex-col gap-1.5">
      Description
      <Textarea placeholder="Type several lines and the field grows." />
    </label>
  )
}
