import { expect, test } from 'claude-code/testing'

import type { Observation, UsageSnapshot } from '../../types'
import { createTurnTracker } from './track-turns'

function fakePorts(readings: (number | null)[], hasOther = false) {
  const saved: Observation[] = []
  let tick = 0
  const queue = [...readings]
  const snapshot = (): UsageSnapshot => ({
    timestamp: tick, weeklyPercentUsed: queue.shift() ?? null, weeklyResetAt: 1_000_000, source: 'fake',
  })
  return {
    saved,
    ports: {
      clock: { now: async () => ++tick },
      usage: { read: async () => snapshot() },
      history: { list: async () => saved, add: async (o: Observation) => void saved.push(o), clear: async () => void (saved.length = 0) },
      activity: { mark: async () => {}, hasOtherActiveSince: async () => hasOther },
    },
  }
}

test('a completed turn records a measured delta', async () => {
  const { ports, saved } = fakePorts([10, 12.5])
  const tracker = createTurnTracker(ports)
  await tracker.startTurn('a')
  const o = await tracker.completeTurn('a', false, null)
  expect([o.deltaPercent, o.confidence, o.status]).toEqual([2.5, 'measured', 'completed'])
  expect(saved).toHaveLength(1)
})

test('an interrupted turn is marked interrupted', async () => {
  const { ports } = fakePorts([1, 2])
  const tracker = createTurnTracker(ports)
  await tracker.startTurn('a')
  expect((await tracker.completeTurn('a', true, null)).status).toBe('interrupted')
})

test('another active session makes the turn ambiguous', async () => {
  const { ports } = fakePorts([1, 2], true)
  const tracker = createTurnTracker(ports)
  await tracker.startTurn('a')
  expect((await tracker.completeTurn('a', false, null)).confidence).toBe('ambiguous')
})

test('a turn that never started is unavailable, not guessed', async () => {
  const { ports } = fakePorts([5])
  const o = await createTurnTracker(ports).completeTurn('lost', false, null)
  expect([o.deltaPercent, o.confidence]).toEqual([null, 'unavailable'])
})

test('the turn tokens are stored with the observation', async () => {
  const { ports, saved } = fakePorts([1, 2])
  const tracker = createTurnTracker(ports)
  const tokens = { input: 10, output: 5, cacheRead: 100, cacheWrite: 2 }
  await tracker.startTurn('a')
  await tracker.completeTurn('a', false, tokens)
  expect(saved[0]?.tokens).toEqual(tokens)
})
