import { useOverlay, portal, type OverlayProps } from './Overlay'
import './Overlay.css'

/** Centred dialog. */
export function Modal({ open, onClose, title, children }: OverlayProps) {
  const ref = useOverlay(open, onClose)
  if (!open) return null
  return portal(
    <div className="overlay overlay--modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        {title && <h3 className="modal__title">{title}</h3>}
        <div className="modal__body">{children}</div>
      </div>
    </div>,
  )
}
