/** Small deterministic PRNG (mulberry32) used by the seed. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Unique-ish id, e.g. newId('ord') -> "ord_k3j9x2ab". */
export function newId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`
}

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

/** Reward code "JR-XXXX". Pass `existing` to guarantee uniqueness. */
export function rewardCode(rand: () => number = Math.random, existing?: Set<string>): string {
  for (let i = 0; i < 200; i++) {
    let s = ''
    for (let j = 0; j < 4; j++) s += CODE_CHARS[Math.floor(rand() * CODE_CHARS.length)]
    const code = `JR-${s}`
    if (!existing || !existing.has(code)) {
      existing?.add(code)
      return code
    }
  }
  throw new Error('could not generate unique reward code')
}
