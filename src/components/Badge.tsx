import type { HTMLAttributes } from 'react'
import './Badge.css'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'line'
}

export function Badge({ tone = 'neutral', className = '', ...rest }: BadgeProps) {
  return <span className={`badge badge--${tone} ${className}`} {...rest} />
}
