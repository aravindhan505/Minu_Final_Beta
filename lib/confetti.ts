type ConfettiListener = () => void

const listeners = new Set<ConfettiListener>()

/** Subscribe to confetti bursts (used by ConfettiLayer). */
export function subscribeConfetti(listener: ConfettiListener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Fire a short confetti burst — safe to call from anywhere (including audio). */
export function fireConfetti(): void {
  if (typeof window === "undefined") return
  listeners.forEach((listener) => listener())
}