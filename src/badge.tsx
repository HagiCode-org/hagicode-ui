import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from './utils.js'
import { Slot } from 'radix-ui'

const badgeVariants = cva(
  'group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground [a]:hover:bg-primary/80',
        secondary: 'bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80',
        destructive:
          'border-[var(--validation-error-border)] bg-[var(--validation-error-bg)] text-[var(--validation-error-text)] [a]:hover:bg-[color-mix(in_oklab,var(--validation-error-bg)_88%,var(--validation-error-border)_12%)] focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40',
        neutral: 'border-border/70 bg-muted/50 text-foreground [a]:hover:bg-muted/80',
        info: 'border-[var(--validation-info-border)] bg-[var(--validation-info-bg)] text-[var(--validation-info-text)] [a]:hover:bg-[color-mix(in_oklab,var(--validation-info-bg)_88%,var(--validation-info-border)_12%)]',
        success:
          'border-[var(--validation-success-border)] bg-[var(--validation-success-bg)] text-[var(--validation-success-text)] [a]:hover:bg-[color-mix(in_oklab,var(--validation-success-bg)_88%,var(--validation-success-border)_12%)]',
        warning:
          'border-[var(--validation-warning-border)] bg-[var(--validation-warning-bg)] text-[var(--validation-warning-text)] [a]:hover:bg-[color-mix(in_oklab,var(--validation-warning-bg)_88%,var(--validation-warning-border)_12%)]',
        outline: 'border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground',
        ghost: 'hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50',
        link: 'text-primary-text underline-offset-4 hover:underline',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

function Badge({ className, variant = 'default', asChild = false, ...props }: React.ComponentProps<'span'> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'span'

  return <Comp data-slot="badge" data-variant={variant} className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
