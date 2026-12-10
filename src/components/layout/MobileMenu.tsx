'use client'

import { Popover } from '@base-ui/react/popover'
import { useState } from 'react'

import { Glyph } from '@/components/ui/Glyph'

import { dropdownPanel, onBrandTrigger } from './LanguageSelector'
import type { NavItem } from './types'

type Props = {
  items: NavItem[]
  labels: { open: string; menu: string; navLabel: string }
}

/** Menu « Menu » des maquettes (écrans < 1024 px) : panneau déroulant, Échap et clic extérieur ferment. */
export function MobileMenu({ items, labels }: Props) {
  const [open, setOpen] = useState(false)
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger className={`${onBrandTrigger} lg:hidden`} aria-label={labels.open}>
        <Glyph name="menu" size={18} />
        <span>{labels.menu}</span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={8} align="end" className="z-50">
          <Popover.Popup className={dropdownPanel}>
            <nav aria-label={labels.navLabel}>
              <ul className="grid">
                {items.map((item) => (
                  <li key={item.key}>
                    <a
                      href={item.href}
                      aria-current={item.current ? 'page' : undefined}
                      onClick={() => setOpen(false)}
                      className="flex min-h-11 items-center rounded-md px-3 py-2 font-medium hover:bg-bg-subtle aria-[current=page]:bg-bg-subtle aria-[current=page]:text-brand-strong"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
