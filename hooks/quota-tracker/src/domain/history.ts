import type { Observation } from '../../types'

export const MAX_HISTORY = 200
const CONFIDENCES = ['measured', 'ambiguous', 'unavailable']
const STATUSES = ['running', 'completed', 'interrupted']

const isObservation = (value: unknown): value is Observation => {
  const o = value as Partial<Observation> | null
  return (
    typeof o?.id === 'string' &&
    typeof o.startedAt === 'number' &&
    CONFIDENCES.includes(o.confidence as string) &&
    STATUSES.includes(o.status as string) &&
    (o.deltaPercent === null || typeof o.deltaPercent === 'number')
  )
}

// Corrupted or unknown data degrades to what is valid, never to a crash.
export const parseHistory = (raw: unknown): Observation[] =>
  Array.isArray(raw) ? raw.filter(isObservation) : []

export const appendObservation = (
  list: Observation[],
  observation: Observation,
): Observation[] => [...list, observation].slice(-MAX_HISTORY)
