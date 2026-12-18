import type { ButtonHTMLAttributes } from 'react'
import './Button.css'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost'
  /** md = 44px tap target, lg = 56px (staff tablet) */
  size?: 'md' | 'lg'
  block?: boolean
}

export function Button({ variant = 'primary', size = 'md', block, className = '', type = 'button', ...rest }: ButtonProps) {
  const cls = ['btn', `btn--${variant}`, `btn--${size}`, block ? 'btn--block' : '', className].filter(Boolean).join(' ')
  return <button type={type} className={cls} {...rest} />
}
