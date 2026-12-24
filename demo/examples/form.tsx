import { Button } from '@hagicode/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@hagicode/ui/form'
import { Input } from '@hagicode/ui/input'
import { useForm } from 'react-hook-form'

export default function Example() {
  const form = useForm({ defaultValues: { name: '' } })
  return (
    <Form {...form}>
      <form className="max-w-sm space-y-3" onSubmit={form.handleSubmit(() => {})}>
        <FormField
          control={form.control}
          name="name"
          rules={{ required: 'A name is required.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Save</Button>
      </form>
    </Form>
  )
}
