/**
 * Demo restaurants. The active one is picked once, at page load, from the URL: /m/:slug, /staff/:slug,
 * /owner/:slug, or `?r=slug` on the hub and inbox. Unknown slugs fall back to the default.
 * Switching restaurant is always a full page load, so the store never mixes two restaurants.
 */
import type { Profile } from './types'
import { hinata } from './hinata'
import { shizuku } from './shizuku'

export type { Profile } from './types'

export const PROFILES: Record<string, Profile> = { hinata, shizuku }
export const DEFAULT_SLUG = 'hinata'

export function slugFromLocation(): string {
  if (typeof location === 'undefined') return DEFAULT_SLUG
  const fromPath = location.pathname.match(/^\/(?:m|staff|owner)\/([^/]+)/)?.[1]
  const s = fromPath ?? new URLSearchParams(location.search).get('r') ?? DEFAULT_SLUG
  return s in PROFILES ? s : DEFAULT_SLUG
}

export const ACTIVE_SLUG = slugFromLocation()
export const profile: Profile = PROFILES[ACTIVE_SLUG]

/** Storage keys: Hinata keeps the original names so existing demo data survives. */
export const storageKey = (base: string): string => (ACTIVE_SLUG === DEFAULT_SLUG ? base : `${base}-${ACTIVE_SLUG}`)
