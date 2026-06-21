const PROGRESS_KEY = "minu-completed-levels"
const ALL_LEVEL_IDS = [1, 2, 3, 4, 5] as const

export function loadCompletedLevels(): number[] {
  if (typeof window === "undefined") return []

  try {
    const raw = localStorage.getItem(PROGRESS_KEY)
    if (!raw) return []

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    return parsed.filter(
      (value): value is number =>
        typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5,
    )
  } catch {
    return []
  }
}

export function saveCompletedLevels(completed: number[]): void {
  if (typeof window === "undefined") return
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(completed))
}

export function clearCompletedLevels(): void {
  if (typeof window === "undefined") return
  localStorage.removeItem(PROGRESS_KEY)
}

/** Level 1 is always open; each planet unlocks after the previous one is completed. */
export function getUnlockedLevel(completed: number[]): number {
  let unlocked = 1

  for (const id of ALL_LEVEL_IDS) {
    if (completed.includes(id)) {
      unlocked = Math.min(id + 1, 5)
    } else {
      break
    }
  }

  return unlocked
}

export function isAllLevelsComplete(completed: number[]): boolean {
  return ALL_LEVEL_IDS.every((id) => completed.includes(id))
}