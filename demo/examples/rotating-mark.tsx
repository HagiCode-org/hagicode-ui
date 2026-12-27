import { RotatingMark, useRotatingKey } from '@hagicode/ui/rotating-mark'

const marks = ['A', 'B', 'C']

export default function Example() {
  const markKey = useRotatingKey({ initial: () => marks[0], next: (current) => marks[(marks.indexOf(current) + 1) % marks.length], intervalMs: 2000 })
  return (
    <RotatingMark
      markKey={markKey}
      renderMark={(key, className) => <span className={`flex size-6.5 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground ${className}`}>{key}</span>}
    />
  )
}
