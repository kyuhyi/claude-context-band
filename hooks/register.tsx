import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Row, Snap } from '../types'

const snap = atom({ plugin: 'context-band', key: 'snap' } as const, null)

const NAMES: Record<string, string> = {
  system_prompt: '시스템 지침',
  system_tools: '도구',
  mcp_tools: 'MCP 도구',
  mcp_instructions: 'MCP 안내',
  custom_agents: '에이전트',
  memory_files: '메모리 파일',
  skills: '스킬',
  messages: '대화',
  autocompact_buffer: '압축 여유분',
  compact_buffer: '압축 여유분',
  free_space: '남은 공간',
}

const k = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`)

async function refresh($: EngineInterface) {
  try {
    const u = await $.session.usage({ breakdown: 'summary' })
    const b = u.context.breakdown
    if (!b) return
    const rows: Row[] = b.categories
      .filter(c => c.kind !== 'deferred' && c.tokens > 0)
      .map(c => ({ name: (c.id && NAMES[c.id]) || c.name, tokens: c.tokens, color: c.color, kind: c.kind }))
    const free = rows.filter(r => r.kind === 'free').reduce((s, r) => s + r.tokens, 0)
    const used = b.totalTokens
    const max = b.maxTokens
    const next: Snap = { used, max, free, percent: Math.round((used / max) * 100), rows }
    await update($, snap, () => next)
  } catch {
    // 다음 턴에 다시
  }
}


export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const r = await next(e)
    await refresh($)
    return r
  })

  on('turn.complete', async ($, e, next) => {
    const r = await next(e)
    await refresh($)
    return r
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const s = await read($, snap)
    if (e.props.hasSurvey || s === null) return next(e)
    const { Box, Text } = $.ui.resolve(e)
    const W = Math.max(20, Math.min(80, e.props.bodyColumns - 2))
    const cells = s.rows.map(r => ({ r, n: Math.max(r.tokens > 0 ? 1 : 0, Math.round((r.tokens / s.max) * W)) }))
    let total = cells.reduce((a, c) => a + c.n, 0)
    // 칸 수를 막대 폭에 맞춤(가장 큰 항목에서 더하고 뺌)
    while (total !== W && cells.length) {
      const big = cells.reduce((a, c) => (c.n > a.n ? c : a))
      big.n += total < W ? 1 : -1
      total += total < W ? 1 : -1
    }
    return (
      <Box flexDirection="column">
        <Text>
          <Text bold>컨텍스트 </Text>
          <Text>{k(s.used)} / {k(s.max)} ({s.percent}%)</Text>
          <Text dimColor>  남은 공간 {k(s.free)}</Text>
        </Text>
        <Text>
          {cells.map((c, i) => (
            <Text key={`b${i}`} color={c.r.color}>{(c.r.kind === 'free' ? '░' : '█').repeat(c.n)}</Text>
          ))}
        </Text>
        <Text>
          {s.rows.map((r, i) => (
            <Text key={`l${i}`}>
              <Text color={r.color}>■</Text>
              <Text dimColor> {r.name} {k(r.tokens)}  </Text>
            </Text>
          ))}
        </Text>
      </Box>
    )
  })
}
