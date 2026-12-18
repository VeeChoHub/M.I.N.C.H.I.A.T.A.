import { expect, test } from 'claude-code/testing'

import type { UsageSnapshot } from '../../types'
import { isOtherSessionActive } from './activity'
import { addToTotal, buildObservation } from './delta'
import { parseHistory } from './history'
import { toSnapshot, toTokenUsage } from './usage'

const HOUR = 3_600_000
const snap = (percent: number | null, resetAt: number | null = 10 * HOUR): UsageSnapshot => ({
  timestamp: 0,
  weeklyPercentUsed: percent,
  weeklyResetAt: resetAt,
  source: 'test',
})
const observe = (
  before: UsageSnapshot | null,
  after: UsageSnapshot | null,
  hasOverlap = false,
) =>
  buildObservation({ id: 't', startedAt: 1, completedAt: 2, isInterrupted: false, before, after, hasOverlap })

test('delta is measured in percentage points, rounded to one decimal', () => {
  const o = observe(snap(32), snap(34.5))
  expect([o.deltaPercent, o.confidence]).toEqual([2.5, 'measured'])
  expect(observe(snap(0.1), snap(0.3)).deltaPercent).toBe(0.2)
})

test('zero delta is still measured', () => {
  expect(observe(snap(5), snap(5)).confidence).toBe('measured')
})

test('overlap makes it ambiguous but keeps the delta', () => {
  const o = observe(snap(10), snap(12), true)
  expect([o.deltaPercent, o.confidence]).toEqual([2, 'ambiguous'])
})

test('a reset is never negative consumption', () => {
  const o = observe(snap(90, 10 * HOUR), snap(2, 178 * HOUR))
  expect([o.deltaPercent, o.confidence]).toEqual([null, 'unavailable'])
  expect(o.reason).toMatch(/azzerata/)
})

test('a decrease without a reset is unavailable', () => {
  expect(observe(snap(10), snap(9)).confidence).toBe('unavailable')
})

test('missing snapshots are never invented', () => {
  expect(observe(null, snap(5)).deltaPercent).toBeNull()
  expect(observe(snap(null), snap(5)).confidence).toBe('unavailable')
  expect(observe(snap(5), snap(null)).confidence).toBe('unavailable')
})

test('invalid timestamps are unavailable', () => {
  const o = buildObservation({
    id: 't', startedAt: 5, completedAt: 2, isInterrupted: false,
    before: snap(1), after: snap(2), hasOverlap: false,
  })
  expect(o.confidence).toBe('unavailable')
})

test('toSnapshot tolerates malformed responses', () => {
  const good = toSnapshot(
    [{ kind: 'seven_day', percentUsed: 42.5, resetsAt: '2026-12-25T00:00:00Z' }],
    7,
    'x',
  )
  expect([good.weeklyPercentUsed, good.weeklyResetAt]).toEqual([42.5, Date.parse('2026-12-25T00:00:00Z')])
  for (const bad of [undefined, null, 'x', [], [{ kind: 'seven_day', percentUsed: 'a' }], [{ kind: 'seven_day', percentUsed: 120 }]]) {
    expect(toSnapshot(bad, 1, 'x').weeklyPercentUsed).toBeNull()
  }
  expect(toSnapshot([{ kind: 'seven_day', percentUsed: 1, resetsAt: 'nope' }], 1, 'x').weeklyResetAt).toBeNull()
})

test('parseHistory drops corrupted data', () => {
  expect(parseHistory('garbage')).toEqual([])
  expect(parseHistory([{ id: 1 }, null, 5])).toEqual([])
  const ok = observe(snap(1), snap(2))
  expect(parseHistory([ok, { nope: true }])).toEqual([ok])
})

test('other sessions: running or active since the interval start', () => {
  const now = 100 * HOUR
  expect(isOtherSessionActive({ me: { at: now, isRunning: true } }, 'me', 0, now)).toBe(false)
  expect(isOtherSessionActive({ b: { at: now - HOUR, isRunning: true } }, 'me', now - 2 * HOUR, now)).toBe(true)
  expect(isOtherSessionActive({ b: { at: now - 3 * HOUR, isRunning: false } }, 'me', now - 2 * HOUR, now)).toBe(false)
  expect(isOtherSessionActive({ b: { at: now - 7 * HOUR, isRunning: true } }, 'me', now - 2 * HOUR, now)).toBe(false)
})

test('toTokenUsage reads the engine counts and tolerates junk', () => {
  expect(toTokenUsage({ input_tokens: 3, output_tokens: 4, cache_read_input_tokens: 5, cache_creation_input_tokens: 6 }))
    .toEqual({ input: 3, output: 4, cacheRead: 5, cacheWrite: 6 })
  expect(toTokenUsage({ input_tokens: 'x', output_tokens: -1 })).toEqual({ input: 0, output: 0, cacheRead: 0, cacheWrite: 0 })
  expect(toTokenUsage(undefined)).toBeNull()
})

test('the session total skips unavailable deltas and keeps one decimal', () => {
  expect(addToTotal(0.1, 0.2)).toBe(0.3)
  expect(addToTotal(1.5, null)).toBe(1.5)
})
