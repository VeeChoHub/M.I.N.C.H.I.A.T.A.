import type { EngineInterface } from 'claude-code'

import {
  isOtherSessionActive,
  markActivity,
  parseActivity,
} from '../domain/activity'
import { appendObservation, parseHistory } from '../domain/history'
import type { TrackerPorts } from '../application/track-turns'
import { toSnapshot } from '../domain/usage'

// The schema version is in the key: a new schema reads a new key, old data is ignored.
const HISTORY_KEY = 'history-1'
const ACTIVITY_KEY = 'activity-1'
const USAGE_SOURCE = 'session.usage'
const MAX_WRITE_ATTEMPTS = 5

// Sessions share the store: read-modify-write only while the version still matches.
async function updateKey(
  $: EngineInterface,
  key: string,
  change: (current: unknown) => unknown,
): Promise<void> {
  for (let attempt = 0; attempt < MAX_WRITE_ATTEMPTS; attempt++) {
    const { value, version } = await $.store.get(key, { isVersioned: true })
    const { isSet } = await $.store.set(key, change(value), { ifVersion: version })
    if (isSet) return
  }
  throw new Error(`quota tracker: could not write "${key}" after ${MAX_WRITE_ATTEMPTS} attempts`)
}

export function createEnginePorts($: EngineInterface, sessionId: string): TrackerPorts {
  return {
    clock: { now: () => $.clock.now() },

    usage: {
      async read() {
        const { rateLimits } = await $.session.usage()
        return toSnapshot(rateLimits, await $.clock.now(), USAGE_SOURCE)
      },
    },

    history: {
      async list() {
        return parseHistory(await $.store.get(HISTORY_KEY))
      },
      add: observation =>
        updateKey($, HISTORY_KEY, raw => appendObservation(parseHistory(raw), observation)),
      clear: () => $.store.delete(HISTORY_KEY).then(() => undefined),
    },

    activity: {
      mark: (isRunning, at) =>
        updateKey($, ACTIVITY_KEY, raw =>
          markActivity(parseActivity(raw), sessionId, { at, isRunning }),
        ),
      async hasOtherActiveSince(since, now) {
        const map = parseActivity(await $.store.get(ACTIVITY_KEY))
        return isOtherSessionActive(map, sessionId, since, now)
      },
    },
  }
}
