let ctx: AudioContext | null = null

/** Call from a user gesture (the toggle click) so the browser allows audio. */
export function unlockAudio(): void {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    ctx = ctx ?? new AC()
    if (ctx.state === 'suspended') void ctx.resume()
  } catch {
    /* audio unavailable */
  }
}

/** Short two-tone beep. No-op until unlockAudio() has run. */
export function beep(): void {
  const c = ctx
  if (!c) return
  try {
    const t0 = c.currentTime
    ;[880, 1175].forEach((freq, i) => {
      const osc = c.createOscillator()
      const gain = c.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      const start = t0 + i * 0.16
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.15)
      osc.connect(gain).connect(c.destination)
      osc.start(start)
      osc.stop(start + 0.16)
    })
  } catch {
    /* ignore */
  }
}
