export type SessionActivity = { at: number; isRunning: boolean }
export type ActivityMap = Record<string, SessionActivity>

export const RUNNING_EXPIRES_MS = 6 * 60 * 60 * 1000 // a crashed session never clears its flag
export const FORGET_AFTER_MS = 24 * 60 * 60 * 1000

export function parseActivity(raw: unknown): ActivityMap {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return {}
  const valid: ActivityMap = {}
  for (const [id, entry] of Object.entries(raw)) {
    const e = entry as Partial<SessionActivity> | null
    if (typeof e?.at === 'number' && typeof e.isRunning === 'boolean') {
      valid[id] = { at: e.at, isRunning: e.isRunning }
    }
  }
  return valid
}

export function markActivity(
  map: ActivityMap,
  sessionId: string,
  entry: SessionActivity,
): ActivityMap {
  const kept: ActivityMap = {}
  for (const [id, other] of Object.entries(map)) {
    if (entry.at - other.at < FORGET_AFTER_MS) kept[id] = other
  }
  return { ...kept, [sessionId]: entry }
}

// True when another session ran, or still runs, at any point since `since`.
export function isOtherSessionActive(
  map: ActivityMap,
  sessionId: string,
  since: number,
  now: number,
): boolean {
  return Object.entries(map).some(([id, a]) => {
    if (id === sessionId) return false
    const isStillRunning = a.isRunning && now - a.at < RUNNING_EXPIRES_MS
    return isStillRunning || a.at > since
  })
}
