import type { Observation, TokenUsage, UsageSnapshot } from '../../types'

export const STALE_AFTER_MS = 30 * 60 * 1000
const FULL_QUOTA = 100
const QUOTA_DECIMALS = 1 // the engine reports the quota with one decimal at most

export type DataStatus = 'valid' | 'stale' | 'unavailable'

export function dataStatus(latest: UsageSnapshot | null, now: number): DataStatus {
  if (latest === null || latest.weeklyPercentUsed === null) return 'unavailable'
  return now - latest.timestamp > STALE_AFTER_MS ? 'stale' : 'valid'
}

// Stored values stay English (a contract with saved history); only the labels are Italian.
const CONFIDENCE_LABELS = { measured: 'misurato', ambiguous: 'ambiguo', unavailable: 'non disponibile' }
const STATUS_LABELS = { running: 'in corso', completed: 'completato', interrupted: 'interrotto' }
const DATA_LABELS = { valid: 'validi', stale: 'non aggiornati', unavailable: 'non disponibili' }

export const confidenceLabel = (value: Observation['confidence']): string => CONFIDENCE_LABELS[value]
export const statusLabel = (value: Observation['status']): string => STATUS_LABELS[value]
export const dataLabel = (value: DataStatus): string => DATA_LABELS[value]

export const formatRemaining = (value: number | null): string =>
  value === null ? '--' : `${(FULL_QUOTA - value).toFixed(QUOTA_DECIMALS)}%`

const TOKENS_PER_THOUSAND = 1000

// New work only: cache reads are left out because they weigh little on the quota (an assumption).
export function formatTokens(tokens: TokenUsage | null | undefined): string {
  if (!tokens) return 'token n/d'
  const total = tokens.input + tokens.output + tokens.cacheWrite
  const text = total < TOKENS_PER_THOUSAND ? String(total) : `${(total / TOKENS_PER_THOUSAND).toFixed(1)}k`
  return `${text} token`
}

export const formatDelta = (delta: number | null): string =>
  delta === null ? 'n/a' : `${delta >= 0 ? '+' : ''}${delta.toFixed(QUOTA_DECIMALS)}%`

export const formatTime = (timestamp: number | null): string =>
  timestamp === null ? '--' : new Date(timestamp).toTimeString().slice(0, 8)

export const formatReset = (timestamp: number | null): string =>
  timestamp === null ? '--' : new Date(timestamp).toLocaleString()
