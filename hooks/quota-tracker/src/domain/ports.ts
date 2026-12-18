import type { Observation, UsageSnapshot } from '../../types'

export interface UsageReader {
  read(): Promise<UsageSnapshot>
}

export interface Clock {
  now(): Promise<number>
}

export interface HistoryRepository {
  list(): Promise<Observation[]>
  add(observation: Observation): Promise<void>
  clear(): Promise<void>
}

export interface ActivityRegistry {
  mark(isRunning: boolean, at: number): Promise<void>
  hasOtherActiveSince(since: number, now: number): Promise<boolean>
}
