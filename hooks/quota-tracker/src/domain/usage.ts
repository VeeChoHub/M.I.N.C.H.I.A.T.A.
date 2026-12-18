import type { TokenUsage, UsageSnapshot } from '../../types'

const WEEKLY_WINDOW_KIND = 'seven_day'
const MAX_PERCENT = 100

type Reading = { kind?: unknown; percentUsed?: unknown; resetsAt?: unknown }

const isPercent = (value: unknown): value is number =>
  typeof value === 'number' &&
  Number.isFinite(value) &&
  value >= 0 &&
  value <= MAX_PERCENT

// Tolerates any shape: a missing or malformed field becomes null, never a throw.
export function toSnapshot(
  readings: unknown,
  timestamp: number,
  source: string,
): UsageSnapshot {
  const weekly = Array.isArray(readings)
    ? (readings as Reading[]).find(r => r?.kind === WEEKLY_WINDOW_KIND)
    : undefined
  const resetMs =
    typeof weekly?.resetsAt === 'string' ? Date.parse(weekly.resetsAt) : NaN

  return {
    timestamp,
    weeklyPercentUsed: isPercent(weekly?.percentUsed) ? weekly.percentUsed : null,
    weeklyResetAt: Number.isFinite(resetMs) ? resetMs : null,
    source,
  }
}

const count = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0

// The engine's per-turn usage, or null when the turn reported none.
export function toTokenUsage(raw: unknown): TokenUsage | null {
  if (typeof raw !== 'object' || raw === null) return null
  const u = raw as Record<string, unknown>
  return {
    input: count(u.input_tokens),
    output: count(u.output_tokens),
    cacheRead: count(u.cache_read_input_tokens),
    cacheWrite: count(u.cache_creation_input_tokens),
  }
}
