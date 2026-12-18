import { useOverlay, portal, type OverlayProps } from './Overlay'
import './Overlay.css'

/** Bottom sheet, max 480px wide and centred (matches the customer phone shell). */
export function Sheet({ open, onClose, title, children }: OverlayProps) {
  const ref = useOverlay(open, onClose)
  if (!open) return null
  return portal(
    <div className="overlay overlay--sheet" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <div className="sheet__grab" aria-hidden="true" />
        {title && <h3 className="sheet__title">{title}</h3>}
        <div className="sheet__body">{children}</div>
      </div>
    </div>,
  )
}
