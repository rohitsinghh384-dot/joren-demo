import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

export interface OverlayProps {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
}

/** Shared behaviour for Sheet and Modal: Esc to close, scroll lock, initial focus, focus restore. */
export function useOverlay(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    if (!open) return
    const prevFocus = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current()
    }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    ref.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      prevFocus?.focus?.()
    }
  }, [open])
  return ref
}

/** Portals into the customer phone frame when present (keeps sheets inside it on desktop), else the body. */
export const portal = (node: ReactNode) => createPortal(node, document.getElementById('cust-overlays') ?? document.body)
