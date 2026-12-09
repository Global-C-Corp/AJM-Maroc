import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'

import { cx } from '@/lib/cx'

import { Glyph } from './Glyph'

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'on-brand' | 'ghost'

const base =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-5 py-3 text-button transition-colors duration-150 select-none disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-on-brand hover:bg-brand-hover active:bg-brand-strong',
  secondary:
    'border border-brand bg-surface text-brand hover:bg-bg-subtle active:bg-blue-ribbon-100',
  accent: 'bg-accent text-on-accent hover:bg-accent-hover active:bg-accent-active',
  'on-brand':
    'border border-on-brand-muted/60 bg-transparent text-on-brand hover:bg-white/10 active:bg-white/20',
  ghost: 'text-brand hover:bg-bg-subtle active:bg-blue-ribbon-100',
}

export function buttonClasses(variant: ButtonVariant = 'primary', className?: string) {
  return cx(base, variants[variant], className)
}

type CommonProps = {
  variant?: ButtonVariant
  arrow?: boolean
  children: ReactNode
  className?: string
}

/** AJMButton — action (bouton). */
export function AJMButton({
  variant = 'primary',
  arrow,
  children,
  className,
  ...props
}: CommonProps & ComponentProps<'button'>) {
  return (
    <button className={buttonClasses(variant, className)} {...props}>
      {children}
      {arrow ? <Glyph name="arrow-right" size={18} /> : null}
    </button>
  )
}

/** AJMButton rendu comme lien (navigation). */
export function AJMButtonLink({
  variant = 'primary',
  arrow,
  children,
  className,
  href,
  ...props
}: CommonProps & Omit<ComponentProps<typeof Link>, 'className'>) {
  return (
    <Link href={href} className={buttonClasses(variant, className)} {...props}>
      {children}
      {arrow ? <Glyph name="arrow-right" size={18} /> : null}
    </Link>
  )
}
