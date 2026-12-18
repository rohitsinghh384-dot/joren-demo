import { useCallback, useSyncExternalStore } from 'react'
import type { AppState, Customer, Session } from '../data/types'
import { actions, getSessionRaw, getState, setSession, subscribe, subscribeSession, type Actions } from './store'

/** State + all actions. Re-renders on any change, including writes from other tabs. */
export function useStore(): { state: AppState } & Actions {
  const state = useSyncExternalStore(subscribe, getState, getState)
  return { state, ...actions }
}

/** Device session (localStorage `joren-session`) plus the resolved customer, if any. */
export function useSession(): {
  session: Session | null
  customer: Customer | null
  signOut: () => void
  setSession: (s: Session | null) => void
} {
  const raw = useSyncExternalStore(subscribeSession, getSessionRaw, getSessionRaw)
  const state = useSyncExternalStore(subscribe, getState, getState)
  let session: Session | null = null
  try {
    session = raw ? (JSON.parse(raw) as Session) : null
  } catch {
    session = null
  }
  const customer = session?.customerId ? (state.customers.find((c) => c.id === session!.customerId) ?? null) : null
  const signOut = useCallback(() => setSession(null), [])
  return { session, customer, signOut, setSession }
}
