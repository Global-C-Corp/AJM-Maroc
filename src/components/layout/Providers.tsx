'use client'

import { DirectionProvider } from '@base-ui/react/direction-provider'
import type { ReactNode } from 'react'

/** Direction de lecture transmise aux primitives Base UI (positionnement des popups en RTL). */
export function Providers({ dir, children }: { dir: 'ltr' | 'rtl'; children: ReactNode }) {
  return <DirectionProvider direction={dir}>{children}</DirectionProvider>
}
