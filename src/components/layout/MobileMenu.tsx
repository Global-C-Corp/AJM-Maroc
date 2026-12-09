'use client'

import { Dialog } from '@base-ui/react/dialog'
import { useState } from 'react'

import { Glyph } from '@/components/ui/Glyph'
import { cx } from '@/lib/cx'

import type { NavItem } from './types'

type Props = {
  items: NavItem[]
  labels: { open: string; close: string; menu: string; navLabel: string }
}

/** Menu mobile : tiroir modal (Base UI Dialog), focus piégé, fermeture Échap, côté « fin » (RTL ok). */
export function MobileMenu({ items, labels }: Props) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        className="inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-label font-semibold text-fg hover:bg-bg-subtle lg:hidden"
        aria-label={labels.open}
      >
        <Glyph name="menu" size={22} />
        <span>{labels.menu}</span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-deep/40 transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Popup className="fixed inset-y-0 end-0 z-50 flex w-[min(22rem,88vw)] flex-col bg-surface shadow-raised transition-transform duration-200 ease-out data-[ending-style]:translate-x-full data-[starting-style]:translate-x-full rtl:data-[ending-style]:-translate-x-full rtl:data-[starting-style]:-translate-x-full">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <Dialog.Title className="font-heading text-h3">{labels.menu}</Dialog.Title>
            <Dialog.Close
              className="inline-flex size-11 items-center justify-center rounded-md hover:bg-bg-subtle"
              aria-label={labels.close}
            >
              <Glyph name="close" size={22} />
            </Dialog.Close>
          </div>
          <nav aria-label={labels.navLabel} className="flex-1 overflow-y-auto px-3 py-4">
            <ul className="flex flex-col gap-1">
              {items.map((item) => (
                <li key={item.key}>
                  <a
                    href={item.href}
                    aria-current={item.current ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                    className={cx(
                      'flex min-h-12 items-center justify-between rounded-md px-3 text-body-l font-medium hover:bg-bg-subtle',
                      item.current && 'bg-bg-subtle text-brand-strong',
                    )}
                  >
                    {item.label}
                    <Glyph name="chevron-right" size={18} className="text-fg-muted" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
