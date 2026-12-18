import type { EngineInterface, RenderInput } from 'claude-code'

import type { QuotaView } from '../../types'
import {
  confidenceLabel,
  dataLabel,
  dataStatus,
  formatDelta,
  formatRemaining,
  formatReset,
  formatTokens,
  formatTime,
  statusLabel,
} from './format'

const PANE_CHROME_ROWS = 9 // title, summary lines and spacing around the history

export function QuotaPane(
  $: EngineInterface,
  e: RenderInput,
  view: QuotaView,
  now: number,
) {
  const { Box, Text } = $.ui.resolve(e)
  const { latest, observations } = view
  const status = dataStatus(latest, now)
  const rows = Math.max(1, (e.viewport?.rows ?? 24) - PANE_CHROME_ROWS)
  const last = observations[observations.length - 1]

  return (
    <Box flexDirection="column">
      <Text bold>Quota settimanale</Text>
      <Text>
        Rimasta {formatRemaining(latest?.weeklyPercentUsed ?? null)}
      </Text>
      <Text dimColor>
        Si azzera il {formatReset(latest?.weeklyResetAt ?? null)} · Aggiornata alle{' '}
        {formatTime(latest?.timestamp ?? null)} · Dati: {dataLabel(status)}
      </Text>
      {status === 'unavailable' && (
        <Text dimColor>Nessun dato settimanale: compare dopo la prima risposta.</Text>
      )}
      <Text>
        Ultimo prompt {formatDelta(last?.deltaPercent ?? null)}{last ? ` · ${formatTokens(last.tokens)}` : ''}
        {last ? ` (${confidenceLabel(last.confidence)}: ${last.reason})` : ''}
      </Text>

      <Text>Totale sessione {formatDelta(view.sessionTotal)}</Text>

      <Text bold>Cronologia (una riga per turno, non per attività)</Text>
      {observations.length === 0 && <Text dimColor>Nessun turno registrato.</Text>}
      {observations
        .slice(-rows)
        .reverse()
        .map(o => (
          <Text dimColor={o.confidence !== 'measured'}>
            {formatTime(o.startedAt)}–{formatTime(o.completedAt)} {statusLabel(o.status)}{' '}
            {formatDelta(o.deltaPercent)} {formatTokens(o.tokens)} {confidenceLabel(o.confidence)}
          </Text>
        ))}
    </Box>
  )
}
