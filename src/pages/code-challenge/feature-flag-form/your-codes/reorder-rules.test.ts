import { describe, expect, it } from 'vitest'
import { createTargetingRule } from './default-values'
import { reorderRulesById } from './reorder-rules'
import type { TargetingRuleFormShape } from './types'

function rule(name: string): TargetingRuleFormShape {
  const created = createTargetingRule()
  created.name = name
  return created as unknown as TargetingRuleFormShape
}

function edited(
  source: TargetingRuleFormShape,
  name: string,
): TargetingRuleFormShape {
  return { ...source, name }
}

describe('reorderRulesById', () => {
  it('applies the new order', () => {
    const a = rule('alpha')
    const b = rule('beta')

    expect(reorderRulesById([b, a], [a, b]).map((r) => r.name)).toEqual([
      'beta',
      'alpha',
    ])
  })

  it('keeps what the user typed after the stale snapshot was taken', () => {
    const staleA = rule('')
    const staleB = rule('')
    const liveA = edited(staleA, 'typed-first')
    const liveB = edited(staleB, 'typed-second')

    const result = reorderRulesById([staleB, staleA], [liveA, liveB])

    expect(result.map((r) => r.name)).toEqual(['typed-second', 'typed-first'])
  })

  it('drops ids that no longer exist in the form', () => {
    const a = rule('alpha')
    const removed = rule('removed')

    expect(reorderRulesById([removed, a], [a]).map((r) => r.name)).toEqual([
      'alpha',
    ])
  })

  it('keeps rules missing from the reordered list instead of losing them', () => {
    const a = rule('alpha')
    const b = rule('beta')

    expect(reorderRulesById([a], [a, b]).map((r) => r.name)).toEqual([
      'alpha',
      'beta',
    ])
  })
})
