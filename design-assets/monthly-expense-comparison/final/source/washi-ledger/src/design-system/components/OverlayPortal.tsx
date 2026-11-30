import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

/** Escape page animation/view-transition stacking contexts above persistent navigation. */
export function OverlayPortal({ children }: { children: ReactNode }) {
  return createPortal(children, document.body)
}
