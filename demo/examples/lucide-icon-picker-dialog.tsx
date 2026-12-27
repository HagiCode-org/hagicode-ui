import { Button } from '@hagicode/ui/button'
import { LucideIconPickerDialog } from '@hagicode/ui/lucide-icon-picker-dialog'
import { findLucideRepositoryIcon } from '@hagicode/ui/lucide-repository-icons'
import { useState } from 'react'

export default function Example() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('server')
  const Icon = findLucideRepositoryIcon(name)?.component

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        {Icon ? <Icon size={16} aria-hidden="true" /> : null}
        {name}
      </Button>
      <LucideIconPickerDialog open={open} onOpenChange={setOpen} currentName={name} defaultName="folder-git-2" onConfirm={setName} />
    </>
  )
}
