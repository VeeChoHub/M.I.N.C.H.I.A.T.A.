export type UsageSnapshot = {
  timestamp: number
  weeklyPercentUsed: number | null
  weeklyResetAt: number | null
  source: string
}

export type TokenUsage = {
  input: number
  output: number
  cacheRead: number
  cacheWrite: number
}

export type Confidence = 'measured' | 'ambiguous' | 'unavailable'

// One main-loop turn. A turn is not a task: the record says "turn" on purpose.
export type Observation = {
  id: string
  startedAt: number
  completedAt: number | null
  status: 'running' | 'completed' | 'interrupted'
  before: UsageSnapshot | null
  after: UsageSnapshot | null
  deltaPercent: number | null
  tokens?: TokenUsage | null // absent in records saved before tokens were tracked
  confidence: Confidence
  reason: string
}

export type QuotaView = {
  latest: UsageSnapshot | null
  observations: Observation[]
  sessionTotal: number // sum of the deltas seen by this session, in percentage points
}

declare module 'claude-code' {
  interface PluginState {
    minchiate: { quotaView: Shaped<QuotaView> }
  }
}
