import type { ButtonHTMLAttributes } from 'react'
import './Chip.css'

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean
}

/** Toggleable pill. Uses aria-pressed. */
export function Chip({ selected = false, className = '', type = 'button', ...rest }: ChipProps) {
  return <button type={type} aria-pressed={selected} className={`chip ${selected ? 'chip--on' : ''} ${className}`} {...rest} />
}
