import type { Observation, TokenUsage, UsageSnapshot } from '../../types'

export const RESET_TOLERANCE_MS = 60_000
const PERCENT_DECIMALS = 10 // the quota is reported with one decimal

export type ObservationInput = {
  id: string
  startedAt: number
  completedAt: number
  isInterrupted: boolean
  before: UsageSnapshot | null
  after: UsageSnapshot | null
  hasOverlap: boolean
  tokens?: TokenUsage | null
}

const hasReset = (before: UsageSnapshot, after: UsageSnapshot): boolean =>
  before.weeklyResetAt !== null &&
  after.weeklyResetAt !== null &&
  Math.abs(after.weeklyResetAt - before.weeklyResetAt) > RESET_TOLERANCE_MS

// Ambiguous deltas are included: they exist but may hold other sessions' usage.
export const addToTotal = (total: number, delta: number | null): number =>
  delta === null ? total : Math.round((total + delta) * PERCENT_DECIMALS) / PERCENT_DECIMALS

// Never invents a value: anything unusable is "unavailable" with a reason.
export function buildObservation(input: ObservationInput): Observation {
  const { before, after } = input
  const record = (
    deltaPercent: number | null,
    confidence: Observation['confidence'],
    reason: string,
  ): Observation => ({
    id: input.id,
    startedAt: input.startedAt,
    completedAt: input.completedAt,
    status: input.isInterrupted ? 'interrupted' : 'completed',
    before,
    after,
    deltaPercent,
    tokens: input.tokens ?? null,
    confidence,
    reason,
  })

  const used = before?.weeklyPercentUsed
  const usedAfter = after?.weeklyPercentUsed
  if (!before || !after || used == null || usedAfter == null) {
    return record(null, 'unavailable', 'dato settimanale mancante prima o dopo')
  }
  if (input.completedAt < input.startedAt) {
    return record(null, 'unavailable', 'orari non validi')
  }
  if (hasReset(before, after)) {
    return record(null, 'unavailable', 'quota settimanale azzerata nell\'intervallo')
  }
  if (usedAfter < used) {
    return record(null, 'unavailable', 'consumo sceso senza un azzeramento noto')
  }

  const delta = Math.round((usedAfter - used) * PERCENT_DECIMALS) / PERCENT_DECIMALS
  return input.hasOverlap
    ? record(delta, 'ambiguous', 'un\'altra sessione era attiva nell\'intervallo')
    : record(delta, 'measured', 'nessun\'altra sessione vista nell\'intervallo')
}
