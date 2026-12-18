import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { QuotaView } from './types'
import { createTurnTracker } from './src/application/track-turns'
import type { TurnTracker } from './src/application/track-turns'
import { createEnginePorts } from './src/infrastructure/engine-ports'
import { toTokenUsage } from './src/domain/usage'
import { QuotaBand } from './src/presentation/quota-band'
import { QuotaPane } from './src/presentation/quota-pane'

const PANE = 'quota-tracker'
const VIEW_ROWS = 50
const EMPTY_VIEW: QuotaView = { latest: null, observations: [], sessionTotal: 0 }

// Change the tag when QuotaView changes: an older stored value reads as EMPTY_VIEW.
const view = atom({ plugin: 'minchiate', key: 'quotaView' } as const, EMPTY_VIEW, {
  shape: 'view-2',
})

let tracker: TurnTracker | null = null // rebuilt after a reload; the store keeps the data

// Composition root: wires the engine to the tracker once the session is known.
async function ensureTracker($: EngineInterface): Promise<TurnTracker> {
  if (tracker) return tracker
  const { transcriptPath } = await $.session.info()
  const sessionId = transcriptPath || `anonymous-${Math.random().toString(36).slice(2)}`
  tracker = createTurnTracker(createEnginePorts($, sessionId))
  return tracker
}

async function refreshView($: EngineInterface): Promise<void> {
  const t = await ensureTracker($)
  const [latest, history] = await Promise.all([t.readUsage(), t.listHistory()])
  const observations = history.slice(-VIEW_ROWS)
  await update($, view, () => ({ latest, observations, sessionTotal: t.getSessionTotal() }))
}

async function startTurn($: EngineInterface, turnId: string): Promise<void> {
  await (await ensureTracker($)).startTurn(turnId)
}

async function completeTurn(
  $: EngineInterface,
  turnId: string,
  isInterrupted: boolean,
  usage: unknown,
): Promise<void> {
  await (await ensureTracker($)).completeTurn(turnId, isInterrupted, toTokenUsage(usage))
  await refreshView($)
}

async function clearHistory($: EngineInterface): Promise<void> {
  await (await ensureTracker($)).clearHistory()
  await refreshView($)
}

async function openPane($: EngineInterface): Promise<void> {
  await $.ui.open({ id: PANE, title: 'Quota' })
}

// A failure here must never disturb the person's turn: log it, move on.
async function registerCommands($: EngineInterface): Promise<void> {
  await $.command.register({ name: 'quota', description: 'Mostra la quota settimanale e il consumo per turno' })
  await $.command.register({ name: 'quota-clear', description: 'Cancella la cronologia della quota salvata in locale' })
}

async function safely($: EngineInterface, work: Promise<void>): Promise<void> {
  try {
    await work
  } catch (error) {
    $.ui.log(`quota-tracker: ${error instanceof Error ? error.message : String(error)}`)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await safely($, registerCommands($))
    $.ui.status(undefined) // clears the status line an earlier version set; the band replaced it
    await safely($, refreshView($))
    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) await safely($, startTurn($, e.turnId))
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) await safely($, completeTurn($, e.turnId, e.isAborted, e.usage))
    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('rateLimits')) await safely($, refreshView($))
    return next(e)
  })

  on('command.run', { command: 'quota' }, async $ => {
    await openPane($)
    return { text: 'Pannello quota aperto.' }
  })

  on('command.run', { command: 'quota-clear' }, async $ => {
    await clearHistory($)
    return { text: 'Cronologia della quota cancellata.' }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    return QuotaBand($, e, await read($, view), () => void openPane($))
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) =>
    QuotaPane($, e, await read($, view), await $.clock.now()),
  )
}
