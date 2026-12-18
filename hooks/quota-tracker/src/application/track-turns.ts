import type { Observation, TokenUsage, UsageSnapshot } from '../../types'
import { addToTotal, buildObservation } from '../domain/delta'
import type {
  ActivityRegistry,
  Clock,
  HistoryRepository,
  UsageReader,
} from '../domain/ports'

export type TrackerPorts = {
  usage: UsageReader
  clock: Clock
  history: HistoryRepository
  activity: ActivityRegistry
}

type OpenTurn = {
  turnId: string
  startedAt: number
  since: number
  before: UsageSnapshot
}

export function createTurnTracker(ports: TrackerPorts) {
  let open: OpenTurn | null = null
  let sessionTotal = 0 // ponytail: in memory, restarts from 0 when the mod reloads
  let lastEndAt: number | null = null // ponytail: lost on reload, then the next interval is "unavailable"

  return {
    async startTurn(turnId: string): Promise<UsageSnapshot> {
      const now = await ports.clock.now()
      const before = await ports.usage.read()
      // The interval starts when this session last finished: quota moved by
      // other sessions during the idle gap would otherwise look like ours.
      open = { turnId, startedAt: now, since: lastEndAt ?? now, before }
      await ports.activity.mark(true, now)
      return before
    },

    async completeTurn(
      turnId: string,
      isInterrupted: boolean,
      tokens: TokenUsage | null,
    ): Promise<Observation> {
      const now = await ports.clock.now()
      const after = await ports.usage.read()
      const started = open?.turnId === turnId ? open : null
      const hasOverlap = await ports.activity.hasOtherActiveSince(
        started?.since ?? now,
        now,
      )
      const observation = buildObservation({
        id: turnId,
        startedAt: started?.startedAt ?? now,
        completedAt: now,
        isInterrupted,
        before: started?.before ?? null,
        after,
        hasOverlap,
        tokens,
      })
      await ports.history.add(observation)
      sessionTotal = addToTotal(sessionTotal, observation.deltaPercent)
      await ports.activity.mark(false, now)
      open = null
      lastEndAt = now
      return observation
    },

    getSessionTotal: () => sessionTotal,
    readUsage: () => ports.usage.read(),
    listHistory: () => ports.history.list(),
    clearHistory: () => ports.history.clear(),
  }
}

export type TurnTracker = ReturnType<typeof createTurnTracker>
