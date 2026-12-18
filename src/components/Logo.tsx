import './Logo.css'

export function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  return (
    <span className={`logo logo--${size}`} aria-label="Joren">
      <span className="logo__word">Joren</span>
      <span className="logo__mark" aria-hidden="true">常連</span>
    </span>
  )
}
