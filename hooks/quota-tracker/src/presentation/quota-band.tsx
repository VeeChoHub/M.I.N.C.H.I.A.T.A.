import type { EngineInterface, RenderInput } from 'claude-code'

import type { QuotaView } from '../../types'
import { confidenceLabel, formatDelta, formatRemaining, formatTokens } from './format'

// One row above the prompt: the weekly figure and the last turn's delta.
export function QuotaBand(
  $: EngineInterface,
  e: RenderInput,
  view: QuotaView,
  openPane: () => void,
) {
  const { Box, Button, Text } = $.ui.resolve(e)
  const used = view.latest?.weeklyPercentUsed ?? null
  const last = view.observations[view.observations.length - 1]

  return (
    <Box>
      <Text dimColor>
        {formatRemaining(used)} rimasta
        {last ? ` · ultimo prompt ${formatDelta(last.deltaPercent)} · sessione ${formatDelta(view.sessionTotal)} · ${formatTokens(last.tokens)} (${confidenceLabel(last.confidence)})` : ''}{' '}
      </Text>
      <Button key="details" label="Dettagli" onPress={openPane} />
    </Box>
  )
}
